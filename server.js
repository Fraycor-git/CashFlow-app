// Cashflow doprovodná aplikace: server bez závislostí (Node 22+, vestavěné SQLite).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import Anthropic from '@anthropic-ai/sdk';
import { computeState, profession, PROFESSIONS, GameError } from './public/game.js';

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.DB_PATH || './data/cashflow.db';
const SECURE_COOKIE = process.env.COOKIE_SECURE === '1';
const PUBLIC = path.resolve('public');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pass TEXT NOT NULL,
  first_name TEXT NOT NULL, last_name TEXT NOT NULL, nickname TEXT, avatar TEXT, experience TEXT,
  dream TEXT, about TEXT, lang TEXT DEFAULT 'cs', created INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, created INTEGER);
CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY, name TEXT NOT NULL, code TEXT UNIQUE NOT NULL, owner_id INTEGER REFERENCES users, created INTEGER);
CREATE TABLE IF NOT EXISTS members(room_id INTEGER REFERENCES rooms ON DELETE CASCADE, user_id INTEGER REFERENCES users ON DELETE CASCADE, PRIMARY KEY(room_id, user_id));
CREATE TABLE IF NOT EXISTS games(id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms ON DELETE CASCADE, name TEXT,
  banker_id INTEGER REFERENCES users, status TEXT NOT NULL DEFAULT 'running', active_seconds INTEGER DEFAULT 0,
  resumed_at INTEGER, winner_id INTEGER, win_type TEXT, created INTEGER, finished INTEGER);
CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY, game_id INTEGER NOT NULL REFERENCES games ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users, profession TEXT NOT NULL, dream TEXT, UNIQUE(game_id, user_id));
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, player_id INTEGER NOT NULL REFERENCES players ON DELETE CASCADE,
  data TEXT NOT NULL, game_seconds INTEGER, author_id INTEGER, created INTEGER);
`);

try { db.exec('ALTER TABLE members ADD COLUMN archived INTEGER DEFAULT 0'); } catch { /* sloupec už existuje */ }
try { db.exec('ALTER TABLE users ADD COLUMN photo BLOB'); db.exec('ALTER TABLE users ADD COLUMN photo_v INTEGER'); } catch { /* sloupce už existují */ }
try { db.exec('ALTER TABLE players ADD COLUMN dream_cost INTEGER DEFAULT 0'); } catch { /* sloupec už existuje */ }

const q = (sql) => db.prepare(sql);
const now = () => Date.now();

// ---------- hesla a relace ----------
const hashPass = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
};
const checkPass = (pw, stored) => {
  const [salt, hash] = stored.split(':');
  const a = Buffer.from(hash, 'hex'), b = crypto.scryptSync(pw, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const cookie = (token, maxAge) =>
  `sid=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${SECURE_COOKIE ? '; Secure' : ''}`;

// ---------- pomocníci ----------
// Jednoduchý limit v paměti: max `n` pokusů za `ms` pro daný klíč (ponytail: po restartu se nuluje, pro hru stačí).
const hits = new Map();
const limit = (key, n, ms) => {
  const t = now(), arr = (hits.get(key) || []).filter((x) => t - x < ms);
  if (arr.length >= n) fail(429, 'too_many');
  arr.push(t); hits.set(key, arr);
};
setInterval(() => { const t = now(); for (const [k, a] of hits) if (!a.some((x) => t - x < 3600_000)) hits.delete(k); }, 600_000).unref();
class HttpError extends Error { constructor(status, code) { super(code); this.status = status; } }
const fail = (status, code) => { throw new HttpError(status, code); };
const str = (v, max = 200) => (v == null ? '' : String(v).trim().slice(0, max));
const displayName = (u) => u.nickname || `${u.first_name} ${u.last_name}`;
const PROFILE_FIELDS = ['first_name', 'last_name', 'nickname', 'avatar', 'experience', 'dream', 'about', 'lang'];
// profilová fotka: URL s verzí, aby se po změně nenačítala stará z mezipaměti
const photoUrl = (u) => (u.photo_v ? `/api/photo/${u.id}?v=${u.photo_v}` : null);
const publicUser = (u) => ({ id: u.id, email: u.email, ...Object.fromEntries(PROFILE_FIELDS.map((f) => [f, u[f]])), name: displayName(u), photo: photoUrl(u) });

const isMember = (roomId, userId) => !!q('SELECT 1 FROM members WHERE room_id=? AND user_id=?').get(roomId, userId);
const requireMember = (roomId, user) => { if (!isMember(roomId, user.id)) fail(403, 'not_member'); };
const gameSeconds = (g) => g.active_seconds + (g.resumed_at ? Math.floor((now() - g.resumed_at) / 1000) : 0);
const playerEvents = (pid) => q('SELECT * FROM events WHERE player_id=? ORDER BY id').all(pid);

// ---------- živé změny (Server-Sent Events) ----------
const streams = new Map(); // roomId -> Set(res)
const notify = (roomId) => {
  for (const res of streams.get(roomId) || []) res.write(`data: changed\n\n`);
};

// ---------- statistiky ----------
function statsFor(where, args) {
  // where filtruje dokončené hry (např. room_id=?)
  const games = q(`SELECT * FROM games WHERE status='finished' AND ${where}`).all(...args);
  const per = new Map();
  for (const g of games) {
    for (const p of q('SELECT p.*, u.nickname, u.first_name, u.last_name FROM players p JOIN users u ON u.id=p.user_id WHERE game_id=?').all(g.id)) {
      const r = per.get(p.user_id) || { userId: p.user_id, name: displayName(p), played: 0, wins: 0, winMinutes: [], fastestExit: null, professions: {} };
      r.played++;
      r.professions[p.profession] = (r.professions[p.profession] || 0) + 1;
      if (g.winner_id === p.user_id) { r.wins++; r.winMinutes.push(g.active_seconds / 60); }
      const exit = q(`SELECT game_seconds FROM events WHERE player_id=? AND json_extract(data,'$.type')='exit'`).get(p.id);
      if (exit && (r.fastestExit == null || exit.game_seconds < r.fastestExit)) r.fastestExit = exit.game_seconds;
      per.set(p.user_id, r);
    }
  }
  const players = [...per.values()].map((r) => ({
    userId: r.userId, name: r.name, played: r.played, wins: r.wins,
    avgWinMinutes: r.winMinutes.length ? Math.round(r.winMinutes.reduce((a, b) => a + b, 0) / r.winMinutes.length) : null,
    fastestExitMinutes: r.fastestExit == null ? null : Math.round(r.fastestExit / 60),
    topProfession: Object.entries(r.professions).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
  })).sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name));
  const avgGameMinutes = games.length ? Math.round(games.reduce((a, g) => a + g.active_seconds, 0) / games.length / 60) : null;
  return { games: games.length, avgGameMinutes, players };
}

// ---------- pohled na hru podle role ----------
function gameView(gameId, user) {
  const g = q('SELECT * FROM games WHERE id=?').get(gameId) || fail(404, 'not_found');
  requireMember(g.room_id, user);
  const isBanker = g.banker_id === user.id;
  const banker = q('SELECT * FROM users WHERE id=?').get(g.banker_id);
  const players = q('SELECT p.*, u.nickname, u.first_name, u.last_name, u.avatar, u.photo_v FROM players p JOIN users u ON u.id=p.user_id WHERE game_id=? ORDER BY p.id').all(g.id)
    .map((p) => {
      const events = playerEvents(p.id);
      const state = computeState(p.profession, events.map((e) => JSON.parse(e.data)));
      const base = {
        id: p.id, userId: p.user_id, name: displayName(p), avatar: p.avatar, photo: photoUrl({ id: p.user_id, photo_v: p.photo_v }), profession: p.profession,
        dream: p.dream, dreamCost: p.dream_cost || 0, phase: state.phase, progress: state.progress, won: state.won,
      };
      if (!isBanker && p.user_id !== user.id) return base; // spoluhráč: jen jméno, povolání, postup
      return { ...base, state, events: events.map((e) => ({ id: e.id, ...JSON.parse(e.data), gameSeconds: e.game_seconds })) };
    });
  return {
    id: g.id, roomId: g.room_id, name: g.name, status: g.status, seconds: gameSeconds(g),
    banker: { id: banker.id, name: displayName(banker) }, isBanker,
    winnerId: g.winner_id, winType: g.win_type, players,
  };
}

const tryState = (profId, events) => {
  try { return computeState(profId, events); }
  catch (e) { if (e instanceof GameError || e.message === 'bad_number') fail(400, e.message); throw e; }
};
const checkEvent = (player, data) => tryState(player.profession, [...playerEvents(player.id).map((e) => JSON.parse(e.data)), data]);

// items: [{player, data}] – všechny se nejdřív ověří, pak zapíší najednou
function addEvents(g, items, user) {
  if (g.status === 'finished') fail(409, 'finished');
  const states = items.map(({ player, data }) => checkEvent(player, data));
  const secs = gameSeconds(g);
  db.exec('BEGIN');
  try {
    for (const { player, data } of items)
      q('INSERT INTO events(player_id,data,game_seconds,author_id,created) VALUES(?,?,?,?,?)').run(player.id, JSON.stringify(data), secs, user.id, now());
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  const winner = items.find((_, i) => states[i].won);
  if (winner) finishGame(g, winner.player.user_id, states[items.indexOf(winner)].won);
}
const addEvent = (g, player, data, user) => addEvents(g, [{ player, data }], user);

function finishGame(g, winnerId, winType) {
  q(`UPDATE games SET status='finished', active_seconds=?, resumed_at=NULL, winner_id=?, win_type=?, finished=? WHERE id=?`)
    .run(gameSeconds(g), winnerId, winType, now(), g.id);
}

// Povolené typy a pole událostí od klienta (nic jiného se neuloží).
const EVENT_FIELDS = {
  payday: [], baby: [], downsized: [], charity: [], doodad: ['amount', 'note'], cash: ['amount', 'note'],
  buy: ['kind', 'name', 'qty', 'price', 'dividend', 'cost', 'down', 'mortgage', 'units', 'cashflow'], sell: ['assetId', 'qty', 'price', 'unitPrice'],
  split: ['name', 'ratio'], loan: ['amount'], repay: ['debt', 'amount'], exit: [],
  fast_buy: ['name', 'down', 'cashflow'], bankrupt_sell: ['assetId'], dream: ['cost'], audit: [], lawsuit: [], divorce: [],
};
const cleanEvent = (body) => {
  const fields = EVENT_FIELDS[body.type] || fail(400, 'bad_type');
  const e = { type: body.type };
  for (const f of fields) if (body[f] !== undefined && body[f] !== '') e[f] = typeof body[f] === 'string' ? str(body[f], 80) : body[f];
  return e;
};

// ---------- API ----------
const routes = [];
const route = (method, pattern, auth, fn) =>
  routes.push({ method, re: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>\\d+)')}$`), auth, fn });

route('POST', '/api/register', false, ({ body, res }) => {
  limit('register', 30, 3600_000);
  const email = str(body.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail(400, 'bad_email');
  if (String(body.password || '').length < 8) fail(400, 'short_password');
  if (!str(body.first_name) || !str(body.last_name)) fail(400, 'name_required');
  if (q('SELECT 1 FROM users WHERE email=?').get(email)) fail(409, 'email_taken');
  const { lastInsertRowid } = q(`INSERT INTO users(email,pass,first_name,last_name,nickname,avatar,experience,dream,about,lang,created)
    VALUES(?,?,?,?,?,?,?,?,?,?,?)`).run(email, hashPass(String(body.password)), str(body.first_name, 60), str(body.last_name, 60),
    str(body.nickname, 40), str(body.avatar, 8) || '🙂', str(body.experience, 20) || 'beginner', str(body.dream, 80),
    str(body.about, 500), body.lang === 'en' ? 'en' : 'cs', now());
  return login(Number(lastInsertRowid), res);
});

function login(userId, res) {
  const token = crypto.randomBytes(32).toString('hex');
  q('INSERT INTO sessions VALUES(?,?,?)').run(token, userId, now());
  res.setHeader('Set-Cookie', cookie(token, 60 * 60 * 24 * 365));
  return publicUser(q('SELECT * FROM users WHERE id=?').get(userId));
}

route('POST', '/api/login', false, ({ body, res }) => {
  const email = str(body.email, 120).toLowerCase();
  limit(`login:${email}`, 10, 15 * 60_000); // proti hádání hesla
  limit('login', 300, 15 * 60_000);
  const u = q('SELECT * FROM users WHERE email=?').get(email);
  if (!u || !checkPass(String(body.password || ''), u.pass)) fail(401, 'bad_login');
  return login(u.id, res);
});

route('POST', '/api/logout', true, ({ req, res }) => {
  q('DELETE FROM sessions WHERE token=?').run(req.sid);
  res.setHeader('Set-Cookie', cookie('', 0));
  return { ok: true };
});

route('GET', '/api/me', true, ({ user }) => ({
  ...publicUser(user),
  stats: statsFor('id IN (SELECT game_id FROM players WHERE user_id=?)', [user.id]).players.find((p) => p.userId === user.id) || null,
}));

route('PUT', '/api/me/photo', true, ({ user, body }) => {
  if (body.image == null) { q('UPDATE users SET photo=NULL, photo_v=NULL WHERE id=?').run(user.id); }
  else {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image)) || fail(400, 'bad_image');
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 300_000 || buf[0] !== 0xff || buf[1] !== 0xd8) fail(400, 'bad_image');
    q('UPDATE users SET photo=?, photo_v=? WHERE id=?').run(buf, now(), user.id);
  }
  return publicUser(q('SELECT * FROM users WHERE id=?').get(user.id));
});

// fotku vidí jen hráči, kteří s tebou sdílí místnost
route('GET', '/api/photo/:id', true, ({ user, params, res }) => {
  const id = Number(params.id);
  if (id !== user.id && !q('SELECT 1 FROM members a JOIN members b ON a.room_id=b.room_id WHERE a.user_id=? AND b.user_id=?').get(user.id, id)) fail(404, 'not_found');
  const row = q('SELECT photo FROM users WHERE id=?').get(id);
  if (!row?.photo) fail(404, 'not_found');
  res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=31536000, immutable' });
  res.end(Buffer.from(row.photo));
});

route('PUT', '/api/me', true, ({ user, body, req }) => {
  const v = { ...user };
  for (const f of PROFILE_FIELDS) if (body[f] !== undefined) v[f] = str(body[f], f === 'about' ? 500 : 80);
  if (!v.first_name || !v.last_name) fail(400, 'name_required');
  v.lang = v.lang === 'en' ? 'en' : 'cs';
  q(`UPDATE users SET ${PROFILE_FIELDS.map((f) => `${f}=?`).join(',')} WHERE id=?`).run(...PROFILE_FIELDS.map((f) => v[f]), user.id);
  if (body.password) {
    if (String(body.password).length < 8) fail(400, 'short_password');
    q('UPDATE users SET pass=? WHERE id=?').run(hashPass(String(body.password)), user.id);
    q('DELETE FROM sessions WHERE user_id=? AND token<>?').run(user.id, req.sid); // ostatní přihlášení skončí
  }
  return publicUser(q('SELECT * FROM users WHERE id=?').get(user.id));
});

route('GET', '/api/professions', false, () => PROFESSIONS);

route('GET', '/api/rooms', true, ({ user }) =>
  q('SELECT r.id, r.name, r.code, m.archived, r.owner_id=? AS isOwner FROM rooms r JOIN members m ON m.room_id=r.id WHERE m.user_id=? ORDER BY r.name').all(user.id, user.id));

route('POST', '/api/rooms', true, ({ user, body }) => {
  const name = str(body.name, 60) || fail(400, 'name_required');
  let code;
  do code = crypto.randomBytes(3).toString('hex').toUpperCase(); while (q('SELECT 1 FROM rooms WHERE code=?').get(code));
  const { lastInsertRowid: id } = q('INSERT INTO rooms(name,code,owner_id,created) VALUES(?,?,?,?)').run(name, code, user.id, now());
  q('INSERT INTO members(room_id,user_id) VALUES(?,?)').run(id, user.id);
  return { id: Number(id), name, code };
});

route('POST', '/api/rooms/join', true, ({ user, body }) => {
  limit(`join:${user.id}`, 20, 15 * 60_000); // kód má jen 16 M variant
  const r = q('SELECT * FROM rooms WHERE code=?').get(str(body.code, 10).toUpperCase()) || fail(404, 'bad_code');
  q('INSERT OR IGNORE INTO members(room_id,user_id) VALUES(?,?)').run(r.id, user.id);
  notify(r.id);
  return { id: r.id };
});

route('GET', '/api/rooms/:id', true, ({ user, params }) => {
  const r = q('SELECT * FROM rooms WHERE id=?').get(params.id) || fail(404, 'not_found');
  requireMember(r.id, user);
  const members = q('SELECT u.* FROM users u JOIN members m ON m.user_id=u.id WHERE m.room_id=? ORDER BY u.first_name').all(r.id)
    .map((u) => ({ id: u.id, name: displayName(u), avatar: u.avatar, photo: photoUrl(u), experience: u.experience, dream: u.dream }));
  const games = q('SELECT * FROM games WHERE room_id=? ORDER BY id DESC').all(r.id).map((g) => ({
    id: g.id, name: g.name, status: g.status, seconds: gameSeconds(g), winnerId: g.winner_id, created: g.created,
    players: q('SELECT p.user_id FROM players p WHERE game_id=?').all(g.id).map((p) => p.user_id), bankerId: g.banker_id,
  }));
  const archived = !!q('SELECT archived FROM members WHERE room_id=? AND user_id=?').get(r.id, user.id).archived;
  return { id: r.id, name: r.name, code: r.code, isOwner: r.owner_id === user.id, archived, members, games, stats: statsFor('room_id=?', [r.id]) };
});

route('POST', '/api/rooms/:id/games', true, ({ user, params, body }) => {
  const roomId = Number(params.id);
  requireMember(roomId, user);
  const bankerId = Number(body.bankerId);
  if (!isMember(roomId, bankerId)) fail(400, 'bad_banker');
  const list = Array.isArray(body.players) ? body.players : [];
  if (!list.length) fail(400, 'no_players');
  const ids = list.map((p) => Number(p.userId));
  if (new Set(ids).size !== ids.length || !ids.every((id) => isMember(roomId, id))) fail(400, 'bad_players');
  const taken = [];
  db.exec('BEGIN');
  try {
    const { lastInsertRowid: gid } = q(`INSERT INTO games(room_id,name,banker_id,status,resumed_at,created) VALUES(?,?,?,'running',?,?)`)
      .run(roomId, str(body.name, 60), bankerId, now(), now());
    for (const p of list) {
      let prof = profession(p.profession) ? p.profession : null;
      if (!prof) { // náhodné povolání, pokud možno bez opakování
        const free = PROFESSIONS.filter((x) => !taken.includes(x.id));
        prof = (free.length ? free : PROFESSIONS)[crypto.randomInt(free.length || PROFESSIONS.length)].id;
      }
      taken.push(prof);
      const dream = str(p.dream, 80) || q('SELECT dream FROM users WHERE id=?').get(Number(p.userId))?.dream || '';
      q('INSERT INTO players(game_id,user_id,profession,dream,dream_cost) VALUES(?,?,?,?,?)').run(gid, Number(p.userId), prof, dream, Math.max(0, Math.round(Number(p.dreamCost) || 0)));
    }
    db.exec('COMMIT');
    notify(roomId);
    return { id: Number(gid) };
  } catch (e) { db.exec('ROLLBACK'); throw e; }
});

route('GET', '/api/games/:id', true, ({ user, params }) => gameView(Number(params.id), user));

const loadGame = (id, user) => {
  const g = q('SELECT * FROM games WHERE id=?').get(id) || fail(404, 'not_found');
  requireMember(g.room_id, user);
  return g;
};
const loadPlayer = (g, playerId, user) => {
  const p = q('SELECT * FROM players WHERE id=? AND game_id=?').get(playerId, g.id) || fail(404, 'no_player');
  if (p.user_id !== user.id && g.banker_id !== user.id) fail(403, 'not_yours');
  return p;
};

route('POST', '/api/games/:id/events', true, ({ user, params, body }) => {
  const g = loadGame(Number(params.id), user);
  const p = loadPlayer(g, Number(body.playerId), user);
  if (body.type === 'payday' && g.banker_id !== user.id) fail(403, 'banker_only');
  const data = cleanEvent(body);
  if (data.type === 'fast_buy' && body.mentorPlayerId) {
    // mentoring: $50,000 navíc jde hráči, jehož žeton na políčku už je
    const mentor = q('SELECT * FROM players WHERE id=? AND game_id=?').get(Number(body.mentorPlayerId), g.id) || fail(400, 'no_player');
    if (mentor.id === p.id) fail(400, 'no_player');
    const linkId = crypto.randomBytes(6).toString('hex');
    addEvents(g, [{ player: p, data: { ...data, fee: 50000, linkId } },
      { player: mentor, data: { type: 'cash', amount: 50000, note: 'mentoring', linkId } }], user);
  } else addEvent(g, p, data, user);
  notify(g.room_id);
  return gameView(g.id, user);
});

route('POST', '/api/games/:id/undo', true, ({ user, params, body }) => {
  const g = loadGame(Number(params.id), user);
  const p = loadPlayer(g, Number(body.playerId), user);
  if (g.status === 'finished' && g.banker_id !== user.id) fail(409, 'finished');
  const last = q('SELECT id, data FROM events WHERE player_id=? ORDER BY id DESC LIMIT 1').get(p.id) || fail(400, 'nothing_to_undo');
  const { jointId, linkId } = JSON.parse(last.data);
  // společný nákup/prodej (a mentoring) se vrací u všech dotčených hráčů najednou
  const rows = linkId
    ? q(`SELECT e.id, e.player_id FROM events e JOIN players p ON p.id=e.player_id WHERE p.game_id=? AND json_extract(e.data,'$.linkId')=?`).all(g.id, linkId)
    : jointId
    ? q(`SELECT e.id, e.player_id FROM events e JOIN players p ON p.id=e.player_id WHERE p.game_id=? AND json_extract(e.data,'$.jointId')=? AND json_extract(e.data,'$.type')=?`)
      .all(g.id, jointId, JSON.parse(last.data).type)
    : [{ id: last.id, player_id: p.id }];
  for (const r of rows) {
    const pl = q('SELECT * FROM players WHERE id=?').get(r.player_id);
    try { computeState(pl.profession, playerEvents(pl.id).filter((e) => e.id !== r.id).map((e) => JSON.parse(e.data))); }
    catch { fail(409, 'undo_blocked'); }
  }
  for (const r of rows) q('DELETE FROM events WHERE id=?').run(r.id);
  if (g.status === 'finished' && g.winner_id === p.user_id) // vrácená výhra: hra pokračuje (pozastavená)
    q(`UPDATE games SET status='paused', winner_id=NULL, win_type=NULL, finished=NULL WHERE id=?`).run(g.id);
  notify(g.room_id);
  return gameView(g.id, user);
});

route('POST', '/api/games/:id/players/:pid', true, ({ user, params, body }) => {
  // povolání jde změnit jen před první událostí, sen (název a cena) kdykoli
  const g = loadGame(Number(params.id), user);
  const p = loadPlayer(g, Number(params.pid), user);
  if (body.profession) {
    if (playerEvents(p.id).length) fail(409, 'already_started');
    if (!profession(body.profession)) fail(400, 'no_profession');
  }
  q('UPDATE players SET profession=COALESCE(?,profession), dream=COALESCE(?,dream), dream_cost=COALESCE(?,dream_cost) WHERE id=?')
    .run(body.profession || null, body.dream != null ? str(body.dream, 80) : null,
      body.dreamCost != null ? Math.max(0, Math.round(Number(body.dreamCost) || 0)) : null, p.id);
  notify(g.room_id);
  return gameView(g.id, user);
});

route('POST', '/api/games/:id/status', true, ({ user, params, body }) => {
  const g = loadGame(Number(params.id), user);
  if (g.banker_id !== user.id) fail(403, 'banker_only');
  if (g.status === 'finished') fail(409, 'finished');
  if (body.action === 'pause' && g.status === 'running')
    q(`UPDATE games SET status='paused', active_seconds=?, resumed_at=NULL WHERE id=?`).run(gameSeconds(g), g.id);
  else if (body.action === 'resume' && g.status === 'paused')
    q(`UPDATE games SET status='running', resumed_at=? WHERE id=?`).run(now(), g.id);
  else if (body.action === 'finish') {
    const winner = body.winnerId ? Number(body.winnerId) : null;
    if (winner && !q('SELECT 1 FROM players WHERE game_id=? AND user_id=?').get(g.id, winner)) fail(400, 'bad_winner');
    finishGame(g, winner, winner ? 'manual' : null);
  } else fail(400, 'bad_action');
  notify(g.room_id);
  return gameView(g.id, user);
});

// Společný nákup: podíly v procentech, každý zaplatí a vlastní svůj podíl.
route('POST', '/api/games/:id/joint', true, ({ user, params, body }) => {
  const g = loadGame(Number(params.id), user);
  const parts = Array.isArray(body.participants) ? body.participants : [];
  if (parts.length < 2) fail(400, 'joint_two');
  const total = parts.reduce((a, x) => a + Number(x.percent), 0);
  if (Math.abs(total - 100) > 0.01 || parts.some((x) => !(Number(x.percent) > 0))) fail(400, 'joint_100');
  const players = parts.map((x) => q('SELECT * FROM players WHERE id=? AND game_id=?').get(Number(x.playerId), g.id) || fail(400, 'no_player'));
  if (new Set(players.map((p) => p.id)).size !== players.length) fail(400, 'no_player');
  if (g.banker_id !== user.id && !players.some((p) => p.user_id === user.id)) fail(403, 'not_yours');
  const base = cleanEvent({ ...body, type: 'buy' });
  if (base.kind !== 'realestate' && base.kind !== 'business') fail(400, 'bad_kind');
  const jointId = crypto.randomBytes(6).toString('hex');
  addEvents(g, players.map((player, i) => ({ player, data: { ...base, share: Number(parts[i].percent) / 100, jointId } })), user);
  notify(g.room_id);
  return gameView(g.id, user);
});

route('POST', '/api/games/:id/joint-sell', true, ({ user, params, body }) => {
  const g = loadGame(Number(params.id), user);
  const jointId = str(body.jointId, 20) || fail(400, 'no_asset');
  const items = [];
  for (const player of q('SELECT * FROM players WHERE game_id=?').all(g.id)) {
    const asset = tryState(player.profession, playerEvents(player.id).map((e) => JSON.parse(e.data))).assets.find((a) => a.jointId === jointId);
    if (asset) items.push({ player, data: { type: 'sell', assetId: asset.id, ...(body.unitPrice != null ? { unitPrice: body.unitPrice } : { price: body.price }), jointId } });
  }
  if (!items.length) fail(400, 'no_asset');
  if (g.banker_id !== user.id && !items.some((x) => x.player.user_id === user.id)) fail(403, 'not_yours');
  addEvents(g, items, user);
  notify(g.room_id);
  return gameView(g.id, user);
});

// ---------- vyfocení karty (Claude) ----------
const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;
const CARD_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['kind', 'name', 'qty', 'price', 'cost', 'down', 'mortgage', 'units', 'cashflow', 'note'],
  properties: {
    kind: { type: 'string', enum: ['stock', 'realestate', 'business', 'other'] },
    name: { type: 'string' },
    qty: { type: ['number', 'null'] }, price: { type: ['number', 'null'] },
    cost: { type: ['number', 'null'] }, down: { type: ['number', 'null'] }, mortgage: { type: ['number', 'null'] },
    units: { type: ['number', 'null'] }, cashflow: { type: ['number', 'null'] },
    note: { type: 'string' },
  },
};
const CARD_PROMPT = `Toto je fotka karty z deskové hry Cashflow (Malá nebo Velká příležitost, česká nebo anglická edice).
Vyčti údaje z karty:
- kind: "stock" pro akcie/fondy/CD, "realestate" pro nemovitosti (byt, dům, pozemek, bytový dům), "business" pro podniky, "other" pro cokoli jiného.
- name: krátký název (u akcií symbol, např. OK4U; u nemovitostí třeba "Dům 3/2" nebo "Bytový dům 64 jednotek").
- price: u akcií cena za kus, jinak null. qty: null (počet kusů volí hráč).
- cost: celková cena, down: akontace (záloha), mortgage: hypotéka/úvěr, cashflow: měsíční cash flow (záporné, pokud je na kartě minus). U akcií cashflow = dividenda za kus, jinak null.
- units: počet jednotek u bytových domů (duplex 2, 4-plex 4, ...), jinak null.
- note: jedna věta s tím podstatným z textu karty (např. cenové rozpětí nebo podmínka prodeje), v jazyce karty.
Čísla piš bez měny a oddělovačů. Co na kartě není, dej null.`;

route('GET', '/api/config', false, () => ({ scan: !!anthropic }));

route('POST', '/api/scan', true, async ({ body, user }) => {
  if (!anthropic) fail(501, 'scan_disabled');
  limit(`scan:${user.id}`, 30, 3600_000); // každé čtení stojí peníze
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image || ''));
  if (!m) fail(400, 'bad_image');
  let res;
  try {
    res = await anthropic.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: CARD_SCHEMA } },
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } },
        { type: 'text', text: CARD_PROMPT },
      ] }],
    });
  } catch (e) {
    console.error('scan:', e.status, e.message);
    fail(502, e instanceof Anthropic.AuthenticationError ? 'scan_key' : 'scan_failed');
  }
  if (res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') fail(502, 'scan_failed');
  const text = res.content.find((b) => b.type === 'text')?.text;
  try { return JSON.parse(text); } catch { fail(502, 'scan_failed'); }
});

// ---------- archivace a mazání místností ----------
route('POST', '/api/rooms/:id/archive', true, ({ user, params, body }) => {
  requireMember(Number(params.id), user);
  q('UPDATE members SET archived=? WHERE room_id=? AND user_id=?').run(body.archived ? 1 : 0, Number(params.id), user.id);
  return { ok: true };
});

route('DELETE', '/api/rooms/:id', true, ({ user, params }) => {
  const r = q('SELECT * FROM rooms WHERE id=?').get(Number(params.id)) || fail(404, 'not_found');
  if (r.owner_id !== user.id) fail(403, 'owner_only');
  q('DELETE FROM rooms WHERE id=?').run(r.id);
  notify(r.id);
  return { ok: true };
});

route('GET', '/api/rooms/:id/stream', true, ({ user, params, req, res }) => {
  const roomId = Number(params.id);
  requireMember(roomId, user);
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write(': ok\n\n');
  if (!streams.has(roomId)) streams.set(roomId, new Set());
  streams.get(roomId).add(res);
  const ping = setInterval(() => res.write(': ping\n\n'), 25000);
  req.on('close', () => { clearInterval(ping); streams.get(roomId).delete(res); });
  return undefined; // odpověď zůstává otevřená
});

// ---------- HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };

function serveStatic(req, res) {
  let file;
  try { file = path.join(PUBLIC, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { file = ''; } // špatné %-kódování nesmí shodit server
  if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(PUBLIC, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

const readBody = (req, limit) => new Promise((resolve, reject) => {
  let data = '';
  req.on('data', (c) => { data += c; if (data.length > limit) { reject(new HttpError(413, 'too_large')); req.destroy(); } });
  req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new HttpError(400, 'bad_json')); } });
});

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  if (SECURE_COOKIE) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400); return res.end(); }
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res);
  try {
    let match, r;
    for (r of routes) if (r.method === req.method && (match = r.re.exec(url.pathname))) break; else match = null;
    if (!match) fail(404, 'not_found');
    // CSRF: změny dat jen ze stejného originu (cookie je navíc SameSite=Lax)
    const origin = req.headers.origin;
    if (req.method !== 'GET' && origin && origin.replace(/^https?:\/\//, '') !== req.headers.host) fail(403, 'bad_origin');
    const sid = /(?:^|;\s*)sid=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
    req.sid = sid;
    const user = sid && q('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?').get(sid);
    if (r.auth && !user) fail(401, 'login_required');
    const body = req.method === 'GET' ? {} : await readBody(req, url.pathname === '/api/scan' ? 8_000_000 : url.pathname === '/api/me/photo' ? 500_000 : 100_000);
    const out = await r.fn({ req, res, user, body, params: match.groups || {} });
    if (out !== undefined) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out)); }
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: status === 500 ? 'server_error' : e.message }));
  }
});

server.listen(PORT, () => console.log(`Cashflow běží na http://localhost:${PORT}`));
