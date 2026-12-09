import { PROFESSIONS, profession } from './game.js';

// ---------- texty CZ / EN ----------
const T = {
  cs: {
    appName: 'Cashflow parťák', login: 'Přihlásit', register: 'Registrovat', logout: 'Odhlásit', email: 'E-mail', password: 'Heslo',
    noAccount: 'Nemáš účet? Zaregistruj se', haveAccount: 'Máš účet? Přihlas se', firstName: 'Jméno', lastName: 'Příjmení',
    nickname: 'Přezdívka (zobrazí se u stolu)', avatar: 'Avatar (když nemáš fotku)', photo: 'Profilová fotka', photoUpload: '📷 Vyfotit nebo vybrat z galerie', photoRemove: 'Odebrat fotku', photoSaved: 'Fotka uložena.', experience: 'Zkušenost s Cashflow', dream: 'Oblíbený sen', about: 'O mně',
    lang: 'Jazyk', newPassword: 'Nové heslo (nepovinné)', save: 'Uložit', saved: 'Uloženo', profile: 'Profil', rooms: 'Moje místnosti',
    beginner: 'Začátečník', intermediate: 'Pokročilý', expert: 'Expert', createRoom: 'Založit místnost', roomName: 'Název místnosti',
    joinRoom: 'Připojit se kódem', code: 'Kód', join: 'Připojit', back: '← Zpět', members: 'Členové', invite: 'Pozvi ostatní kódem',
    copyLink: 'Kopírovat odkaz', copied: 'Zkopírováno', games: 'Hry', newGame: 'Nová hra', gameName: 'Název hry (nepovinné)', banker: 'Bankéř',
    players: 'Hráči', random: 'Náhodně', start: 'Začít hru', running: 'Probíhá', paused: 'Pozastaveno', finished: 'Dokončeno',
    stats: 'Statistiky místnosti', played: 'Her', wins: 'Výher', avgWin: 'Ø délka výhry', fastestExit: 'Nejrychlejší výstup', topProf: 'Nejčastěji',
    gamesTotal: 'Dokončených her', avgGame: 'Ø délka hry', min: 'min', noGames: 'Zatím žádné hry.', open: 'Otevřít',
    pause: 'Pozastavit', resume: 'Pokračovat', finish: 'Ukončit hru', winner: 'Vítěz', noWinner: 'bez vítěze', youAreBanker: 'Jsi bankéř této hry',
    cash: 'Hotovost', cashflow: 'Měsíční cash flow', passive: 'Pasivní příjem', expenses: 'Celkové výdaje', progress: 'Postup z krysího závodu',
    ratRace: 'Krysí závod', fastTrack: 'Rychlá dráha', payday: 'Výplata', baby: 'Dítě', downsized: 'Propuštění', charity: 'Charita',
    doodad: 'Doodad', buy: 'Koupit', sell: 'Prodat', split: 'Split akcií', loan: 'Půjčka', repay: 'Splatit', cashAdj: 'Úprava hotovosti',
    exit: 'Vystoupit z krysího závodu!', undo: 'Vrátit poslední krok', cfDay: 'CASHFLOW den', fastBuy: 'Koupit podnik', buyDream: 'Koupit sen', myDream: 'Sen', dreamName: 'Sen (např. dům u moře)', dreamCost: 'Cena snu ($)', editDream: 'Upravit sen', noDream: 'Zadej svůj sen', dreamHint: 'Sen z modrého oblaku na rychlodráze. Koupí ho vyhraješ.',
    audit: 'Daňová kontrola', lawsuit: 'Soudní spor', divorce: 'Rozvod', goal: 'Cíl', cfDayIncome: 'Příjem v CASHFLOW den',
    statement: 'Finanční výkaz', income: 'Příjmy', salary: 'Mzda', taxes: 'Daně', mortgage: 'Hypotéka', school: 'Úvěr na studium', car: 'Auto',
    card: 'Kreditní karty', other: 'Ostatní výdaje', childExp: 'Výdaje na děti', children: 'Děti', bankLoan: 'Bankovní půjčka', assets: 'Aktiva',
    liabilities: 'Pasiva', history: 'Historie', stock: 'Akcie / fond', realestate: 'Nemovitost', business: 'Podnik', kind: 'Druh', name: 'Název',
    qty: 'Počet kusů', price: 'Cena za kus', cost: 'Cena', down: 'Akontace', monthlyCf: 'Měsíční cash flow', firedTitle: 'Byl jsi propuštěn!', firedPay: 'Bance jsi zaplatil své celkové výdaje', firedTurns: 'Dvě kola stojíš a nehážeš kostkou.', firedCharity: 'Pokud jsi měl výhodu z charity (dvě kostky), propadá.', firedLeft: 'Zbývá ti hotovost', gotIt: 'Rozumím', dividend: 'Dividenda / úrok na akcii za měsíc', mentor: 'Podnik už vlastní jiný hráč (+ $50,000 za mentoring)', mentorNone: 'Nikdo', bankrupt: 'Bankrot', bankruptNote: 'Na výplatu nebyly peníze. Prodej bance aktiva za polovinu zálohy a splácej dluhy, dokud nebude cash flow kladné. Dvě kola stojíš.', out: 'Ani po prodeji všech aktiv není cash flow kladné: podle pravidel musíš ze hry odejít.', sellBank: 'Bance za ½', fastCharity: 'Charita $100k', amount: 'Částka', note: 'Poznámka',
    ratio: 'Poměr (2 = split 2:1, 0.5 = reverzní)', debt: 'Dluh', confirm: 'Potvrdit', cancel: 'Zrušit', sellPrice: 'Prodejní cena',
    others: 'Spoluhráči', time: 'Čas', you: 'ty', choose: 'Vyber', won: 'Vyhrál(a)!', profession: 'Povolání', mortgageLeft: 'Hypotéka',
    perChild: 'na dítě', wonDream: 'koupil(a) sen', wonCashflow: 'dosáhl(a) cíle +50 000 $', myStats: 'Moje statistiky', installHint: 'Tip: v prohlížeči zvol „Přidat na plochu“ a aplikace se nainstaluje.',
    scan: 'Vyfotit kartu', scanning: 'Čtu kartu…', scanned: 'Karta načtena, zkontroluj údaje.', units: 'Počet jednotek (bytové domy)',
    unitPrice: 'Cena za jednotku', joint: 'Společný nákup s dalšími hráči', percent: 'Podíl %', share: 'podíl', sellJoint: 'Prodá se celá nemovitost, každý dostane svůj podíl.',
    archive: 'Archivovat', unarchive: 'Obnovit z archivu', archived: 'Archiv', deleteRoom: 'Smazat místnost', deleteConfirm: 'Opravdu smazat místnost včetně všech her a statistik? Nejde to vrátit.',
    deleted: 'Místnost smazána', paydayBanker: 'Výplatu posílá bankéř.', track: 'Krysí závod',
    errors: {
      too_many: 'Příliš mnoho pokusů, zkus to za chvíli.', bad_origin: 'Neplatný původ požadavku.', bad_login: 'Špatný e-mail nebo heslo.', email_taken: 'Tento e-mail už je registrovaný.', short_password: 'Heslo musí mít aspoň 8 znaků.',
      bad_email: 'Neplatný e-mail.', name_required: 'Vyplň jméno.', bad_code: 'Místnost s tímto kódem neexistuje.', no_cash: 'Nemáš dost hotovosti. Vezmi si půjčku.', bankrupt: 'Jsi v bankrotu: nejdřív prodej aktiva bance a splať dluhy.', not_bankrupt: 'Bance se prodává jen při bankrotu.',
      max_children: 'Maximálně 3 děti.', cannot_exit: 'Pasivní příjem zatím nepřevyšuje výdaje.', loan_1000: 'Půjčky a splátky jen po 1 000 $.',
      no_debt: 'Tento dluh nemáš.', bad_qty: 'Neplatný počet.', not_rat: 'Tohle jde jen v krysím závodě.', not_fast: 'Tohle jde jen na rychlé dráze.',
      finished: 'Hra je dokončená.', no_players: 'Vyber aspoň jednoho hráče.', nothing_to_undo: 'Není co vrátit.', bad_number: 'Zadej číslo.',
      already_started: 'Hráč už začal hrát.', server_error: 'Chyba serveru.', network: 'Spojení se serverem selhalo.',
      banker_only: 'Tohle smí jen bankéř.', joint_two: 'Společný nákup potřebuje aspoň 2 hráče.', joint_100: 'Podíly musí dát dohromady 100 %.',
      undo_blocked: 'Krok nejde vrátit, navazují na něj další transakce.', scan_disabled: 'Focení karet není na serveru zapnuté.',
      scan_failed: 'Kartu se nepodařilo přečíst. Zkus ostřejší fotku.', scan_key: 'Server má neplatný klíč pro čtení karet.', bad_image: 'Nepodporovaný obrázek.',
      owner_only: 'Tohle smí jen zakladatel místnosti.', bad_share: 'Neplatný podíl.',
    },
  },
  en: {
    appName: 'Cashflow buddy', login: 'Log in', register: 'Sign up', logout: 'Log out', email: 'Email', password: 'Password',
    noAccount: 'No account? Sign up', haveAccount: 'Have an account? Log in', firstName: 'First name', lastName: 'Last name',
    nickname: 'Nickname (shown at the table)', avatar: 'Avatar (if no photo)', photo: 'Profile photo', photoUpload: '📷 Take or choose a photo', photoRemove: 'Remove photo', photoSaved: 'Photo saved.', experience: 'Cashflow experience', dream: 'Favourite dream', about: 'About me',
    lang: 'Language', newPassword: 'New password (optional)', save: 'Save', saved: 'Saved', profile: 'Profile', rooms: 'My rooms',
    beginner: 'Beginner', intermediate: 'Intermediate', expert: 'Expert', createRoom: 'Create room', roomName: 'Room name',
    joinRoom: 'Join with code', code: 'Code', join: 'Join', back: '← Back', members: 'Members', invite: 'Invite others with the code',
    copyLink: 'Copy link', copied: 'Copied', games: 'Games', newGame: 'New game', gameName: 'Game name (optional)', banker: 'Banker',
    players: 'Players', random: 'Random', start: 'Start game', running: 'Running', paused: 'Paused', finished: 'Finished',
    stats: 'Room statistics', played: 'Games', wins: 'Wins', avgWin: 'Avg winning game', fastestExit: 'Fastest exit', topProf: 'Most often',
    gamesTotal: 'Finished games', avgGame: 'Avg game length', min: 'min', noGames: 'No games yet.', open: 'Open',
    pause: 'Pause', resume: 'Resume', finish: 'End game', winner: 'Winner', noWinner: 'no winner', youAreBanker: 'You are the banker',
    cash: 'Cash', cashflow: 'Monthly cash flow', passive: 'Passive income', expenses: 'Total expenses', progress: 'Progress out of the Rat Race',
    ratRace: 'Rat Race', fastTrack: 'Fast Track', payday: 'Payday', baby: 'Baby', downsized: 'Downsized', charity: 'Charity',
    doodad: 'Doodad', buy: 'Buy', sell: 'Sell', split: 'Stock split', loan: 'Loan', repay: 'Repay', cashAdj: 'Cash adjustment',
    exit: 'Exit the Rat Race!', undo: 'Undo last step', cfDay: 'CASHFLOW Day', fastBuy: 'Buy business', buyDream: 'Buy dream', myDream: 'Dream', dreamName: 'Dream (e.g. house by the sea)', dreamCost: 'Dream cost ($)', editDream: 'Edit dream', noDream: 'Set your dream', dreamHint: 'The dream from the blue cloud on the Fast Track. Buy it to win.',
    audit: 'Tax audit', lawsuit: 'Lawsuit', divorce: 'Divorce', goal: 'Goal', cfDayIncome: 'CASHFLOW Day income',
    statement: 'Financial statement', income: 'Income', salary: 'Salary', taxes: 'Taxes', mortgage: 'Mortgage', school: 'School loan', car: 'Car',
    card: 'Credit cards', other: 'Other expenses', childExp: 'Child expenses', children: 'Children', bankLoan: 'Bank loan', assets: 'Assets',
    liabilities: 'Liabilities', history: 'History', stock: 'Stock / fund', realestate: 'Real estate', business: 'Business', kind: 'Kind', name: 'Name',
    qty: 'Shares', price: 'Price per share', cost: 'Cost', down: 'Down payment', monthlyCf: 'Monthly cash flow', firedTitle: 'You have been downsized!', firedPay: 'You paid the bank your total expenses', firedTurns: 'You lose two turns and do not roll.', firedCharity: 'If you had the charity bonus (two dice), it is cancelled.', firedLeft: 'Cash left', gotIt: 'Got it', dividend: 'Dividend / interest per share per month', mentor: 'Another player already owns it (+ $50,000 mentoring fee)', mentorNone: 'Nobody', bankrupt: 'Bankrupt', bankruptNote: 'You could not pay your payday. Sell assets to the bank for half the down payment and pay off debts until your cash flow is positive. You lose two turns.', out: 'Even after selling all assets your cash flow is negative: by the rules you are out of the game.', sellBank: 'To bank for ½', fastCharity: 'Charity $100k', amount: 'Amount', note: 'Note',
    ratio: 'Ratio (2 = 2:1 split, 0.5 = reverse)', debt: 'Debt', confirm: 'Confirm', cancel: 'Cancel', sellPrice: 'Sale price',
    others: 'Other players', time: 'Time', you: 'you', choose: 'Choose', won: 'Won!', profession: 'Profession', mortgageLeft: 'Mortgage',
    perChild: 'per child', wonDream: 'bought the dream', wonCashflow: 'reached the +$50,000 goal', myStats: 'My statistics', installHint: 'Tip: choose “Add to Home Screen” in your browser to install the app.',
    scan: 'Photograph card', scanning: 'Reading card…', scanned: 'Card read, check the values.', units: 'Units (apartment buildings)',
    unitPrice: 'Price per unit', joint: 'Joint purchase with other players', percent: 'Share %', share: 'share', sellJoint: 'The whole property is sold; everyone gets their share.',
    archive: 'Archive', unarchive: 'Restore from archive', archived: 'Archive', deleteRoom: 'Delete room', deleteConfirm: 'Really delete the room with all its games and statistics? This cannot be undone.',
    deleted: 'Room deleted', paydayBanker: 'The banker sends paydays.', track: 'Rat Race',
    errors: {
      too_many: 'Too many attempts, try again in a bit.', bad_origin: 'Invalid request origin.', bad_login: 'Wrong email or password.', email_taken: 'This email is already registered.', short_password: 'Password needs at least 8 characters.',
      bad_email: 'Invalid email.', name_required: 'Fill in your name.', bad_code: 'No room with this code.', no_cash: 'Not enough cash. Take a loan.', bankrupt: 'You are bankrupt: sell assets to the bank and pay off debts first.', not_bankrupt: 'Selling to the bank is only for bankruptcy.',
      max_children: 'Maximum 3 children.', cannot_exit: 'Passive income does not exceed expenses yet.', loan_1000: 'Loans and repayments only in $1,000 steps.',
      no_debt: 'You do not have this debt.', bad_qty: 'Invalid quantity.', not_rat: 'Only in the Rat Race.', not_fast: 'Only on the Fast Track.',
      finished: 'The game is finished.', no_players: 'Pick at least one player.', nothing_to_undo: 'Nothing to undo.', bad_number: 'Enter a number.',
      already_started: 'The player already started.', server_error: 'Server error.', network: 'Could not reach the server.',
      banker_only: 'Only the banker can do this.', joint_two: 'A joint purchase needs at least 2 players.', joint_100: 'Shares must add up to 100%.',
      undo_blocked: 'This step cannot be undone, later transactions depend on it.', scan_disabled: 'Card scanning is not enabled on the server.',
      scan_failed: 'Could not read the card. Try a sharper photo.', scan_key: 'The server has an invalid key for card reading.', bad_image: 'Unsupported image.',
      owner_only: 'Only the room owner can do this.', bad_share: 'Invalid share.',
    },
  },
};
let lang = localStorage.lang || (navigator.language.startsWith('cs') ? 'cs' : 'en');
const t = (k) => T[lang][k] ?? k;
const err = (code) => T[lang].errors[code] || code;
const profName = (id) => profession(id)?.[lang] || id;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
const mins = (sec) => `${Math.floor(sec / 60)} ${t('min')}`;
const AVATARS = ['🙂', '😎', '🤠', '🦊', '🐀', '🦁', '🐼', '🐯', '🦄', '🚀', '💼', '🏆'];

// ---------- API ----------
async function api(method, url, body) {
  let res;
  try {
    res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error('network'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.error === 'login_required' && url !== '/api/me') { me = null; location.hash = '#/login'; }
  if (!res.ok) throw new Error(data.error || 'server_error');
  return data;
}

// ---------- stav aplikace ----------
let me = null;
let stream = null;
const app = document.getElementById('app');
const form = (el) => Object.fromEntries(new FormData(el));
function toast(msg) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  document.body.append(d); setTimeout(() => d.remove(), 3000);
}
const showError = (e) => toast(err(e.message));

function listen(roomId, onChange) {
  if (stream?.roomId === roomId) { stream.onChange = onChange; return; }
  stream?.es.close();
  const es = new EventSource(`/api/rooms/${roomId}/stream`);
  stream = { roomId, es, onChange };
  es.onmessage = () => stream.onChange();
}
const stopListening = () => { stream?.es.close(); stream = null; };

// ---------- směrování ----------
async function router() {
  const [, view, id] = location.hash.split('/');
  if (!me) { try { me = await api('GET', '/api/me'); lang = me.lang; } catch { me = null; } }
  if (!me) return renderAuth(view === 'register');
  if (view !== 'room' && view !== 'game') stopListening();
  try {
    if (view === 'register' || view === 'login') location.hash = '#/';
    else if (view === 'profile') await renderProfile();
    else if (view === 'join') { const r = await api('POST', '/api/rooms/join', { code: id }); location.hash = `#/room/${r.id}`; }
    else if (view === 'room') await renderRoom(Number(id));
    else if (view === 'game') await renderGame(Number(id));
    else await renderHome();
  } catch (e) { showError(e); if (e.message === 'not_member' || e.message === 'not_found') location.hash = '#/'; }
}
window.addEventListener('hashchange', router);

// fotka hráče, nebo jeho emoji, když fotku nemá
const av = (x) => (x?.photo ? `<img class="av" src="${esc(x.photo)}" alt="">` : esc(x?.avatar || '🙂'));

const header = (title, backHref) => `
  <header>${backHref ? `<a href="${backHref}" class="back">${t('back')}</a>` : '<span class="logo" aria-hidden="true">$</span>'}
  <h1>${esc(title)}</h1>
  <a href="#/profile" class="avatar" title="${t('profile')}">${av(me)}</a></header>`;

// ---------- přihlášení / registrace ----------
function renderAuth(isRegister) {
  app.innerHTML = `${header(t('appName'))}
  <main class="narrow"><form id="auth" class="sheet">
    <h2 class="bar">${isRegister ? t('register') : t('login')}</h2>
    ${isRegister ? `<label>${t('firstName')}<input name="first_name" required></label>
      <label>${t('lastName')}<input name="last_name" required></label>` : ''}
    <label>${t('email')}<input name="email" type="email" required autocomplete="email"></label>
    <label>${t('password')}<input name="password" type="password" required minlength="${isRegister ? 8 : 1}" autocomplete="${isRegister ? 'new-password' : 'current-password'}"></label>
    <button>${isRegister ? t('register') : t('login')}</button>
    <a href="${isRegister ? '#/login' : '#/register'}">${isRegister ? t('haveAccount') : t('noAccount')}</a>
    <div class="lang-switch">${langSwitch()}</div>
  </form></main>`;
  document.getElementById('auth').onsubmit = async (ev) => {
    ev.preventDefault();
    try {
      me = await api('POST', isRegister ? '/api/register' : '/api/login', { ...form(ev.target), lang });
      lang = me.lang; location.hash = isRegister ? '#/profile' : '#/'; router();
    } catch (e) { showError(e); }
  };
  bindLang();
}
const langSwitch = () => ['cs', 'en'].map((l) => `<button type="button" data-lang="${l}" class="${l === lang ? 'active' : 'ghost'}">${l.toUpperCase()}</button>`).join('');
function bindLang() {
  app.querySelectorAll('[data-lang]').forEach((b) => b.onclick = async () => {
    lang = localStorage.lang = b.dataset.lang;
    if (me) me = await api('PUT', '/api/me', { lang });
    router();
  });
}

// ---------- domů: místnosti ----------
async function renderHome() {
  const rooms = (await api('GET', '/api/rooms')).filter((r) => !r.archived);
  app.innerHTML = `${header(t('appName'))}<main class="narrow">
    <section class="sheet"><h2 class="bar">${t('rooms')}</h2>
      ${rooms.length ? `<ul class="list">${rooms.map((r) => `<li><a href="#/room/${r.id}">${esc(r.name)}</a><span class="muted">${esc(r.code)}</span></li>`).join('')}</ul>` : `<p class="muted">—</p>`}
    </section>
    <form id="create" class="sheet row"><input name="name" placeholder="${t('roomName')}" required><button>${t('createRoom')}</button></form>
    <form id="join" class="sheet row"><input name="code" placeholder="${t('code')}" required maxlength="6" style="text-transform:uppercase"><button>${t('joinRoom')}</button></form>
    <p class="muted small">${t('installHint')}</p>
  </main>`;
  document.getElementById('create').onsubmit = async (ev) => {
    ev.preventDefault();
    try { const r = await api('POST', '/api/rooms', form(ev.target)); location.hash = `#/room/${r.id}`; } catch (e) { showError(e); }
  };
  document.getElementById('join').onsubmit = (ev) => { ev.preventDefault(); location.hash = `#/join/${form(ev.target).code.trim().toUpperCase()}`; };
}

// ---------- profil ----------
async function renderProfile() {
  me = await api('GET', '/api/me');
  const archivedRooms = (await api('GET', '/api/rooms')).filter((r) => r.archived);
  const s = me.stats;
  const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  app.innerHTML = `${header(t('profile'), '#/')}<main class="narrow">
  <form id="profile" class="sheet"><h2 class="bar">${t('profile')}</h2>
    <div class="photo-pick"><span class="big-avatar">${av(me)}</span><div>
      <b>${t('photo')}</b>
      <label class="button small">${t('photoUpload')}<input type="file" accept="image/*" hidden id="photofile"></label>
      ${me.photo ? `<button type="button" class="small ghost" id="photoremove">${t('photoRemove')}</button>` : ''}</div></div>
    <label>${t('avatar')}<div class="avatars">${AVATARS.map((a) => `<label><input type="radio" name="avatar" value="${a}" ${a === me.avatar ? 'checked' : ''}><span>${a}</span></label>`).join('')}</div></label>
    <label>${t('firstName')}<input name="first_name" value="${esc(me.first_name)}" required></label>
    <label>${t('lastName')}<input name="last_name" value="${esc(me.last_name)}" required></label>
    <label>${t('nickname')}<input name="nickname" value="${esc(me.nickname)}"></label>
    <label>${t('experience')}<select name="experience">${['beginner', 'intermediate', 'expert'].map((x) => opt(x, me.experience, t(x))).join('')}</select></label>
    <label>${t('dream')}<input name="dream" value="${esc(me.dream)}"></label>
    <label>${t('about')}<textarea name="about" rows="3">${esc(me.about)}</textarea></label>
    <label>${t('lang')}<select name="lang">${opt('cs', me.lang, 'Čeština')}${opt('en', me.lang, 'English')}</select></label>
    <label>${t('newPassword')}<input name="password" type="password" minlength="8" autocomplete="new-password"></label>
    <button>${t('save')}</button>
  </form>
  <section class="sheet"><h2 class="bar">${t('myStats')}</h2>
    <div class="kpis">
      <div><b>${s?.played ?? 0}</b><span>${t('played')}</span></div>
      <div><b>${s?.wins ?? 0}</b><span>${t('wins')}</span></div>
      <div><b>${s?.fastestExitMinutes != null ? `${s.fastestExitMinutes} ${t('min')}` : '—'}</b><span>${t('fastestExit')}</span></div>
      <div><b>${s?.topProfession ? esc(profName(s.topProfession)) : '—'}</b><span>${t('topProf')}</span></div>
    </div></section>
  ${archivedRooms.length ? `<section class="sheet"><h2 class="bar">${t('archived')}</h2><ul class="list">${archivedRooms.map((r) => `<li><a href="#/room/${r.id}">${esc(r.name)}</a><span class="muted">${esc(r.code)}</span></li>`).join('')}</ul></section>` : ''}
  <button id="logout" class="ghost wide">${t('logout')}</button></main>`;
  document.getElementById('profile').onsubmit = async (ev) => {
    ev.preventDefault();
    try { me = await api('PUT', '/api/me', form(ev.target)); lang = localStorage.lang = me.lang; toast(t('saved')); router(); } catch (e) { showError(e); }
  };
  const pf = document.getElementById('photofile');
  pf.onchange = async () => {
    if (!pf.files[0]) return;
    try { me = await api('PUT', '/api/me/photo', { image: await squarePhoto(pf.files[0]) }); toast(t('photoSaved')); renderProfile(); } catch (e) { showError(e); }
  };
  const pr = document.getElementById('photoremove');
  if (pr) pr.onclick = async () => { try { me = await api('PUT', '/api/me/photo', { image: null }); renderProfile(); } catch (e) { showError(e); } };
  document.getElementById('logout').onclick = async () => { await api('POST', '/api/logout'); me = null; location.hash = '#/login'; router(); };
}

// ---------- místnost ----------
async function renderRoom(id) {
  const r = await api('GET', `/api/rooms/${id}`);
  listen(id, () => renderRoom(id).catch(showError));
  const name = (uid) => r.members.find((m) => m.id === uid)?.name || '?';
  const link = `${location.origin}/#/join/${r.code}`;
  const st = r.stats;
  app.innerHTML = `${header(r.name, '#/')}<main>
  <section class="sheet">
    <h2 class="bar">${t('invite')}</h2>
    <div class="row"><span class="code">${esc(r.code)}</span><button id="copy" class="ghost">${t('copyLink')}</button></div>
    <h3>${t('members')}</h3><div class="chips">${r.members.map((m) => `<span class="chip">${av(m)} ${esc(m.name)}</span>`).join('')}</div>
  </section>
  <section class="sheet">
    <h2 class="bar">${t('games')}</h2>
    ${r.games.length ? `<ul class="list">${r.games.map((g) => `<li><a href="#/game/${g.id}">${esc(g.name || `#${g.id}`)}</a>
      <span class="badge ${g.status}">${t(g.status)}</span><span class="muted">${mins(g.seconds)}${g.winnerId ? ` · 🏆 ${esc(name(g.winnerId))}` : ''}</span></li>`).join('')}</ul>` : `<p class="muted">${t('noGames')}</p>`}
    <details class="new-game"><summary class="button">${t('newGame')}</summary>
      <form id="newgame">
        <label>${t('gameName')}<input name="name"></label>
        <label>${t('banker')}<select name="bankerId">${r.members.map((m) => `<option value="${m.id}" ${m.id === me.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
        <fieldset><legend>${t('players')}</legend>
          ${r.members.map((m) => `<div class="player-pick"><label><input type="checkbox" name="p_${m.id}" checked> ${av(m)} ${esc(m.name)}</label>
            <select name="prof_${m.id}" aria-label="${t('profession')}"><option value="">${t('random')}</option>${PROFESSIONS.map((p) => `<option value="${p.id}">${esc(p[lang])}</option>`).join('')}</select></div>
            <div class="dream-pick"><input name="dream_${m.id}" value="${esc(m.dream || '')}" placeholder="⭐ ${t('dreamName')}" aria-label="${t('dreamName')}"><input name="dcost_${m.id}" type="number" inputmode="numeric" min="0" placeholder="${t('dreamCost')}" aria-label="${t('dreamCost')}"></div>`).join('')}
        </fieldset>
        <button>${t('start')}</button>
      </form></details>
  </section>
  <section class="sheet">
    <h2 class="bar">${t('stats')}</h2>
    <div class="kpis"><div><b>${st.games}</b><span>${t('gamesTotal')}</span></div><div><b>${st.avgGameMinutes != null ? `${st.avgGameMinutes} ${t('min')}` : '—'}</b><span>${t('avgGame')}</span></div></div>
    ${st.players.length ? `<div class="table-wrap"><table><thead><tr><th></th><th>${t('played')}</th><th>${t('wins')}</th><th>${t('avgWin')} (${t('min')})</th><th>${t('fastestExit')} (${t('min')})</th><th>${t('topProf')}</th></tr></thead><tbody>
      ${st.players.map((p) => `<tr><td>${esc(p.name)}</td><td>${p.played}</td><td>${p.wins}</td><td>${p.avgWinMinutes ?? '—'}</td><td>${p.fastestExitMinutes ?? '—'}</td><td>${p.topProfession ? esc(profName(p.topProfession)) : '—'}</td></tr>`).join('')}
    </tbody></table></div>` : ''}
  </section>
  <div class="room-tools">
    <button id="archive" class="ghost">${r.archived ? t('unarchive') : t('archive')}</button>
    ${r.isOwner ? `<button id="delete" class="danger">${t('deleteRoom')}</button>` : ''}
  </div></main>`;
  document.getElementById('copy').onclick = () => navigator.clipboard.writeText(link).then(() => toast(t('copied')), () => prompt('', link));
  document.getElementById('archive').onclick = async () => {
    try { await api('POST', `/api/rooms/${id}/archive`, { archived: !r.archived }); location.hash = r.archived ? `#/room/${id}` : '#/'; router(); } catch (e) { showError(e); }
  };
  const del = document.getElementById('delete');
  if (del) del.onclick = async () => {
    if (!confirm(t('deleteConfirm'))) return;
    try { stopListening(); await api('DELETE', `/api/rooms/${id}`); toast(t('deleted')); location.hash = '#/'; } catch (e) { showError(e); }
  };
  const ng = document.getElementById('newgame');
  ng.onsubmit = async (ev) => {
    ev.preventDefault();
    const f = form(ng);
    const players = r.members.filter((m) => f[`p_${m.id}`]).map((m) => ({ userId: m.id, profession: f[`prof_${m.id}`], dream: f[`dream_${m.id}`], dreamCost: f[`dcost_${m.id}`] }));
    try { const g = await api('POST', `/api/rooms/${id}/games`, { name: f.name, bankerId: Number(f.bankerId), players }); location.hash = `#/game/${g.id}`; }
    catch (e) { showError(e); }
  };
}

// ---------- hra ----------
let selectedPlayer = null;
let clock = null;
let config = null;
async function renderGame(id) {
  const g = await api('GET', `/api/games/${id}`);
  config ??= await api('GET', '/api/config').catch(() => ({ scan: false }));
  listen(g.roomId, () => renderGame(id).catch(showError));
  const mine = g.players.find((p) => p.userId === me.id);
  const full = g.players.filter((p) => p.state);
  if (!full.some((p) => p.id === selectedPlayer)) selectedPlayer = (mine || full[0])?.id;
  const current = full.find((p) => p.id === selectedPlayer);
  const winner = g.players.find((p) => p.userId === g.winnerId);
  const openDetails = [...app.querySelectorAll('details[data-key][open]')].map((d) => d.dataset.key);

  app.innerHTML = `${header(g.name || `#${g.id}`, `#/room/${g.roomId}`)}<main class="wide">
  <section class="game-bar">
    <span class="badge ${g.status}">${t(g.status)}</span>
    <span>⏱ <b id="clock">${mins(g.seconds)}</b></span>
    <span>${t('banker')}: <b>${esc(g.banker.name)}</b></span>
    ${g.isBanker && g.status !== 'finished' ? `<span class="spacer"></span>
      ${g.status === 'running' ? `<button data-status="pause" class="ghost small">${t('pause')}</button>` : `<button data-status="resume" class="small">${t('resume')}</button>`}
      <button data-status="finish" class="ghost small">${t('finish')}</button>` : ''}
  </section>
  ${winner ? `<section class="win">🏆 ${esc(winner.name)} ${g.winType === 'dream' ? t('wonDream') : g.winType === 'cashflow' ? t('wonCashflow') : t('won')}</section>` : ''}
  ${g.isBanker ? `<p class="muted">${t('youAreBanker')}</p><div class="tabs" role="tablist">${full.map((p) => `<button role="tab" aria-selected="${p.id === selectedPlayer}" data-pick="${p.id}" class="${p.id === selectedPlayer ? 'active' : 'ghost'}">${av(p)} ${esc(p.name)}</button>`).join('')}</div>` : ''}
  ${current ? playerCard(current, g) : ''}
  <section class="sheet">
    <h2 class="bar">${g.isBanker ? t('players') : t('others')}</h2>
    ${g.players.filter((p) => g.isBanker || p.id !== mine?.id).map((p) => `<div class="other">
      <span>${av(p)} <b>${esc(p.name)}</b> <span class="muted">${esc(profName(p.profession))}</span></span>
      <span class="pct">${p.phase === 'fast' ? '🚀' : `${Math.round(p.progress * 100)} %`}</span>
      ${track(p.phase === 'fast' ? 1 : p.progress)}</div>`).join('')}
  </section></main>
  <dialog id="dlg"><form method="dialog" id="dlgform"></form></dialog>`;

  openDetails.forEach((k) => app.querySelector(`details[data-key="${k}"]`)?.setAttribute('open', ''));
  clearInterval(clock);
  if (g.status === 'running') { const t0 = Date.now() - g.seconds * 1000; clock = setInterval(() => { const c = document.getElementById('clock'); if (c) c.textContent = mins((Date.now() - t0) / 1000); else clearInterval(clock); }, 10000); }

  app.querySelectorAll('[data-pick]').forEach((b) => b.onclick = () => { selectedPlayer = Number(b.dataset.pick); renderGame(id); });
  app.querySelectorAll('[data-status]').forEach((b) => b.onclick = async () => {
    const action = b.dataset.status;
    if (action === 'finish') return askFinish(g);
    try { await api('POST', `/api/games/${id}/status`, { action }); renderGame(id); } catch (e) { showError(e); }
  });
  app.querySelectorAll('[data-act]').forEach((b) => b.onclick = () => act(g, current, b.dataset.act, b.dataset));
}

// Postup: malý pruh u ostatních hráčů, velký kruh krysího závodu (jako herní plán) u karty hráče.
const TRACK = 24;
function track(progress) {
  const pos = Math.min(TRACK, Math.round(progress * TRACK));
  const cells = Array.from({ length: TRACK }, (_, i) => `<i class="${i < pos ? 'on' : ''} c${i % 6}"></i>`).join('');
  return `<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress * 100)}">${cells}</div>`;
}
function ring(progress, center) {
  const pos = Math.min(TRACK, Math.round(progress * TRACK)), R = 86, step = 360 / TRACK;
  const pt = (deg, r = R) => { const a = (deg - 90) * Math.PI / 180; return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`; };
  const segs = Array.from({ length: TRACK }, (_, i) => `<path class="${i < pos ? 'on' : ''} c${i % 6}" d="M ${pt(i * step + 1.6)} A ${R} ${R} 0 0 1 ${pt((i + 1) * step - 1.6)}"/>`).join('');
  const [rx, ry] = pt(Math.max(0, pos - .5) * step).split(' ');
  return `<div class="ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress * 100)}">
    <svg viewBox="0 0 200 200" aria-hidden="true">${segs}<circle class="rat-dot" cx="${rx}" cy="${ry}" r="13"/><text x="${rx}" y="${ry}" dy=".35em" text-anchor="middle">🐀</text></svg>
    <div class="ring-c">${center}</div></div>`;
}

const row = (label, value, cls = '', e = '') => `<div class="line ${cls}"><span>${e ? `<i class="e" aria-hidden="true">${e}</i>` : ''}${esc(label)}</span><b>${typeof value === 'number' ? money(value) : esc(value)}</b></div>`;

function playerCard(p, g) {
  const s = p.state;
  const done = g.status === 'finished';
  const tile = (act, icon, label, color) => `<button class="tile ${color}" data-act="${act}" ${done ? 'disabled' : ''}><span class="ico">${icon}</span>${label}</button>`;
  const rat = s.phase === 'rat';
  const pct = rat ? s.progress : Math.min(1, (s.fastIncome - s.cfDayIncome) / 50000);
  const paydayTile = g.isBanker ? tile('payday', '💰', rat ? t('payday') : t('cfDay'), 'gold') : '';
  return `<div class="split"><section class="sheet player">
    <div class="player-head"><span class="big-avatar">${av(p)}</span><div><h2>${esc(p.name)}${p.userId === me.id ? ` (${t('you')})` : ''}</h2>
      <span class="muted">${esc(profName(p.profession))}</span></div>
      <span class="phase ${rat ? 'rat' : 'fast'}">${rat ? t('ratRace') : t('fastTrack')}</span></div>
    <div class="dream ${rat ? '' : 'big'}"><span>⭐ ${t('myDream')}: <b>${p.dream ? esc(p.dream) : t('noDream')}</b>${p.dreamCost ? ` · ${money(p.dreamCost)}` : ''}${!rat && p.dreamCost ? ` · ${Math.min(100, Math.max(0, Math.round(s.cash / p.dreamCost * 100)))} %` : ''}</span>
      <button class="small ghost" data-act="editdream">✏️ ${t('editDream')}</button></div>
    <div class="hero">
      ${ring(pct, `<span>${t('cash')}</span><strong>${money(s.cash)}</strong><em>${rat ? t('progress') : t('goal')} ${Math.round(pct * 100)} %</em>`)}
      <div class="kpis">
      ${rat ? `<div class="k-cf"><b>${money(s.cashflow)}</b><span>${t('cashflow')}</span></div>
        <div class="k-pas"><b>${money(s.passive)}</b><span>${t('passive')}</span></div><div class="k-exp"><b>${money(s.totalExpenses)}</b><span>${t('expenses')}</span></div>`
      : `<div class="k-cf"><b>${money(s.fastIncome)}</b><span>${t('cfDayIncome')}</span></div><div class="k-pas"><b>${money(s.goal)}</b><span>${t('goal')}</span></div>`}
      </div>
    </div>
    ${s.bankrupt ? `<div class="bankrupt"><b>💥 ${t('bankrupt')}</b><p>${s.out ? t('out') : t('bankruptNote')}</p></div>` : ''}
    ${s.canExit && !done ? `<button data-act="exit" class="exit">${t('exit')}</button>` : ''}
    <div class="tiles">
      ${rat ? [paydayTile, tile('buy', '📈', t('buy'), 'green'), tile('doodad', '🛍', t('doodad'), 'pink'), tile('baby', '👶', t('baby'), 'purple'),
        tile('charity', '🤝', t('charity'), 'orange'), tile('downsized', '📉', t('downsized'), 'slate'), tile('loan', '🏦', t('loan'), 'blue'),
        tile('repay', '✅', t('repay'), 'blue'), tile('split', '✂️', t('split'), 'green'), tile('cash', '±', t('cashAdj'), 'slate')].join('')
      : [paydayTile, tile('fast_buy', '🏢', t('fastBuy'), 'green'), tile('dream', '⭐', t('buyDream'), 'gold'), tile('charity', '🤝', t('fastCharity'), 'orange'), tile('audit', '🧾', t('audit'), 'slate'),
        tile('lawsuit', '⚖️', t('lawsuit'), 'slate'), tile('divorce', '💔', t('divorce'), 'pink')].join('')}
    </div>
    ${!g.isBanker ? `<p class="muted small">${t('paydayBanker')}</p>` : ''}
    ${p.events.length && (!done || g.isBanker) ? `<button data-act="undo" class="ghost wide">↩ ${t('undo')}</button>` : ''}
    <details data-key="history"><summary>${t('history')} (${p.events.length})</summary><ol class="history">
      ${p.events.slice().reverse().map((e) => `<li><span class="muted">${mins(e.gameSeconds)}</span> ${esc(eventLabel(e))}</li>`).join('')}</ol></details>
  </section>
  <section class="sheet fin">
    <h2 class="bar big">📒 ${t('statement')}</h2><div class="statement">
      <div><h3 class="bar"><span class="n">1</span>${t('income')}</h3>${row(t('salary'), s.salary, '', '💼')}${s.assets.map((a) => row(a.name, a.cashflow, '', assetEmoji(a))).join('')}${row(t('passive'), s.passive, 'sum', '🌱')}${row(t('income'), s.totalIncome, 'sum', '💵')}</div>
      <div><h3 class="bar"><span class="n">2</span>${t('expenses')}</h3>${row(t('taxes'), s.taxes, '', '🧾')}${['mortgage', 'school', 'car', 'card'].map((k) => row(t(k), s.payments[k], '', DEBT_EMOJI[k])).join('')}
        ${row(t('other'), s.other, '', '🛒')}${row(`${t('childExp')} (${s.children} × ${money(s.perChild)})`, s.childExp, '', '👶')}${row(t('bankLoan'), s.bankPay, '', '🏦')}${row(t('expenses'), s.totalExpenses, 'sum', '📤')}</div>
      <div><h3 class="bar"><span class="n">3</span>${t('assets')}</h3>${s.assets.map((a) => `<div class="line"><span><i class="e" aria-hidden="true">${assetEmoji(a)}</i>${esc(a.name)} <small class="muted">${assetInfo(a)}</small></span>
        ${!done && rat ? `<span class="row">${s.bankrupt ? `<button class="small ghost" data-act="bankrupt_sell" data-asset="${a.id}">${t('sellBank')}</button>` : ''}<button class="small" data-act="sell" data-asset="${a.id}">${t('sell')}</button></span>` : ''}</div>`).join('') || '<p class="muted">—</p>'}
        ${s.fastAssets.map((a) => row(a.name, a.cashflow, '', '🚀')).join('')}</div>
      <div><h3 class="bar"><span class="n">4</span>${t('liabilities')}</h3>${['mortgage', 'school', 'car', 'card'].map((k) => row(t(k), s.debts[k], '', DEBT_EMOJI[k])).join('')}${row(t('bankLoan'), s.bankLoan, '', '🏦')}
        ${s.assets.filter((a) => a.mortgage).map((a) => row(`${t('mortgageLeft')}: ${a.name}`, a.mortgage, '', assetEmoji(a))).join('')}</div>
    </div>
  </section></div>`;
}

const assetEmoji = (a) => a.kind === 'stock' ? '📈' : a.kind === 'business' ? '🏪' : a.units > 4 ? '🏢' : '🏠';
const DEBT_EMOJI = { mortgage: '🏠', school: '🎓', car: '🚗', card: '💳' };

function assetInfo(a) {
  if (a.kind === 'stock') return `${a.qty} × ${money(a.price)}${a.dividend ? `, ${money(a.dividend)}/${lang === 'cs' ? 'akcie' : 'share'}` : ''}`;
  const parts = [`${t('cost')} ${money(a.cost)}`];
  if (a.units) parts.push(`${a.units} ${lang === 'cs' ? 'jed.' : 'units'}`);
  if (a.share && a.share < 1) parts.push(`${t('share')} ${Math.round(a.share * 1000) / 10} %`);
  return parts.join(', ');
}

const EV_LABEL = { payday: 'payday', baby: 'baby', downsized: 'downsized', charity: 'charity', doodad: 'doodad', cash: 'cashAdj', buy: 'buy', sell: 'sell',
  split: 'split', loan: 'loan', repay: 'repay', exit: 'exit', bankrupt_sell: 'sellBank', fast_buy: 'fastBuy', dream: 'buyDream', audit: 'audit', lawsuit: 'lawsuit', divorce: 'divorce' };
function eventLabel(e) {
  const parts = [t(EV_LABEL[e.type])];
  if (e.name) parts.push(e.name);
  if (e.qty) parts.push(`${e.qty} ×`);
  for (const k of ['amount', 'price', 'cost', 'down']) if (e[k] != null) parts.push(money(Number(e[k])));
  if (e.unitPrice != null) parts.push(`${money(Number(e.unitPrice))} / ${lang === 'cs' ? 'jed.' : 'unit'}`);
  if (e.share && e.share < 1) parts.push(`(${Math.round(e.share * 1000) / 10} %)`);
  if (e.debt) parts.push(t(e.debt === 'bank' ? 'bankLoan' : e.debt));
  if (e.note) parts.push(`(${e.note})`);
  return parts.join(' ');
}

// ---------- akce a dialogy ----------
const field = (name, label, type = 'number', extra = '') => `<label>${label}<input name="${name}" type="${type}" ${type === 'number' ? 'inputmode="numeric" step="any"' : ''} ${extra}></label>`;

function dialog(title, body, onConfirm) {
  const dlg = document.getElementById('dlg');
  const f = document.getElementById('dlgform');
  f.innerHTML = `<h2 class="bar">${esc(title)}</h2>${body}<div class="row end"><button value="cancel" class="ghost" formnovalidate>${t('cancel')}</button><button value="ok">${t('confirm')}</button></div>`;
  f.onsubmit = async (ev) => {
    if (ev.submitter?.value !== 'ok') return;
    ev.preventDefault();
    try { await onConfirm(form(f), f); dlg.close(); } catch (e) { showError(e); }
  };
  dlg.showModal();
  return f;
}

async function send(g, p, data) {
  await api('POST', `/api/games/${g.id}/events`, { playerId: p.id, ...data });
  await renderGame(g.id);
}

// Fotka se zmenší v prohlížeči (max 1600 px), aby šla rychle na server.
// profilovka: čtverec ze středu fotky, 320 px, JPEG
function squarePhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 320;
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('bad_image'));
    img.src = URL.createObjectURL(file);
  });
}

function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('bad_image'));
    img.src = URL.createObjectURL(file);
  });
}

function buyDialog(g, p) {
  const others = g.players.filter((x) => x.id !== p.id);
  const f = dialog(t('buy'), `
    ${config?.scan ? `<label class="scan button">📷 ${t('scan')}<input type="file" accept="image/*" capture="environment" hidden id="scanfile"></label><p class="muted small" id="scanmsg" aria-live="polite"></p>` : ''}
    <label>${t('kind')}<select name="kind">${['stock', 'realestate', 'business'].map((k) => `<option value="${k}">${t(k)}</option>`).join('')}</select></label>
    ${field('name', t('name'), 'text', 'required')}
    <div class="stock"><div class="grid2">${field('qty', t('qty'))}${field('price', t('price'))}</div>${field('dividend', t('dividend'), 'number', 'value="0"')}</div>
    <div class="property" hidden>
      <div class="grid2">${field('cost', t('cost'))}${field('down', t('down'))}</div>
      <div class="grid2">${field('mortgage', t('mortgage'))}${field('units', t('units'))}</div>
      ${others.length ? `<label class="check"><input type="checkbox" name="joint"> ${t('joint')}</label>
      <div class="joint" hidden>${[p, ...others].map((x) => `<label class="share-row"><span>${av(x)} ${esc(x.name)}</span><input name="pct_${x.id}" type="number" inputmode="decimal" min="0" max="100" step="any" placeholder="0" aria-label="${t('percent')}"><span>%</span></label>`).join('')}</div>` : ''}
    </div>
    <div class="property-cf" hidden>${field('cashflow', t('monthlyCf'), 'number', 'value="0"')}</div>`,
  async (v) => {
    if (v.joint && v.kind !== 'stock') {
      const participants = [p, ...others].map((x) => ({ playerId: x.id, percent: Number(v[`pct_${x.id}`] || 0) })).filter((x) => x.percent > 0);
      const { joint, ...rest } = v;
      Object.keys(rest).filter((k) => k.startsWith('pct_')).forEach((k) => delete rest[k]);
      await api('POST', `/api/games/${g.id}/joint`, { ...rest, participants });
      return renderGame(g.id);
    }
    if (v.kind === 'stock') return send(g, p, { type: 'buy', kind: v.kind, name: v.name, qty: v.qty, price: v.price, dividend: v.dividend || 0 });
    return send(g, p, { type: 'buy', kind: v.kind, name: v.name, cost: v.cost, down: v.down, mortgage: v.mortgage, units: v.units, cashflow: v.cashflow });
  });
  const toggle = () => { const st = f.kind.value === 'stock'; f.querySelector('.stock').hidden = !st; f.querySelector('.property').hidden = st; f.querySelector('.property-cf').hidden = st; };
  f.kind.onchange = toggle;
  // hypotéka se předvyplní jako cena − akontace, dokud ji hráč nezmění
  let mortgageTouched = false;
  f.mortgage.oninput = () => { mortgageTouched = true; };
  const autoMortgage = () => { if (!mortgageTouched && f.cost.value && f.down.value) f.mortgage.value = Number(f.cost.value) - Number(f.down.value); };
  f.cost.oninput = autoMortgage; f.down.oninput = autoMortgage;
  if (f.joint) f.joint.onchange = () => { f.querySelector('.joint').hidden = !f.joint.checked; };
  const file = f.querySelector('#scanfile');
  if (file) file.onchange = async () => {
    const msg = f.querySelector('#scanmsg');
    if (!file.files[0]) return;
    msg.textContent = t('scanning');
    try {
      const card = await api('POST', '/api/scan', { image: await shrinkImage(file.files[0]) });
      if (card.kind !== 'other') f.kind.value = card.kind;
      toggle();
      for (const k of ['name', 'qty', 'price', 'cost', 'down', 'mortgage', 'units', 'cashflow']) if (card[k] != null && f[k]) f[k].value = card[k];
      if (card.kind === 'stock' && card.cashflow != null) f.dividend.value = card.cashflow;
      if (card.mortgage != null) mortgageTouched = true;
      msg.textContent = `${t('scanned')}${card.note ? ` ${card.note}` : ''}`;
    } catch (e) { msg.textContent = err(e.message); }
    file.value = '';
  };
}

function sellDialog(g, p, a) {
  const perUnit = a.kind !== 'stock' && a.units > 1;
  const body = a.kind === 'stock'
    ? `${field('qty', `${t('qty')} (max ${a.qty})`, 'number', `required min="1" max="${a.qty}" value="${a.qty}"`)}${field('price', t('price'), 'number', 'required')}`
    : `${perUnit ? `${field('unitPrice', `${t('unitPrice')} × ${a.units}`, 'number', 'required')}` : field('price', t('sellPrice'), 'number', 'required')}
      <p class="muted small" id="sellcalc"></p>${a.jointId ? `<p class="muted small">${t('sellJoint')}</p>` : ''}`;
  const f = dialog(`${t('sell')}: ${a.name}`, body, async (v) => {
    if (a.jointId) { await api('POST', `/api/games/${g.id}/joint-sell`, { jointId: a.jointId, ...v }); return renderGame(g.id); }
    return send(g, p, { type: 'sell', assetId: a.id, ...v });
  });
  const calc = f.querySelector('#sellcalc');
  if (calc) {
    const inp = f.unitPrice || f.price;
    const upd = () => {
      const total = Number(inp.value || 0) * (perUnit ? a.units : 1);
      const mine = Math.round(total * (a.share ?? 1)) - a.mortgage;
      calc.textContent = `${perUnit ? `${money(total)} · ` : ''}− ${t('mortgageLeft')} ${money(a.mortgage)} = ${money(mine)}`;
    };
    inp.oninput = upd; upd();
  }
}

function act(g, p, type, data) {
  const s = p.state;
  const simple = () => send(g, p, { type }).catch(showError);
  switch (type) {
    case 'downsized': return send(g, p, { type }).then(() => firedOverlay(s.totalExpenses, s.cash - s.totalExpenses), showError);
    case 'payday': case 'baby': case 'charity': case 'exit': case 'audit': case 'lawsuit': case 'divorce': return simple();
    case 'undo': return api('POST', `/api/games/${g.id}/undo`, { playerId: p.id }).then(() => renderGame(g.id), showError);
    case 'doodad': return dialog(t('doodad'), field('amount', t('amount'), 'number', 'required min="0"') + field('note', t('note'), 'text'), (v) => send(g, p, { type, ...v }));
    case 'cash': return dialog(t('cashAdj'), field('amount', `${t('amount')} (+/−)`, 'number', 'required') + field('note', t('note'), 'text'), (v) => send(g, p, { type, ...v }));
    case 'loan': return dialog(t('loan'), field('amount', t('amount'), 'number', 'required min="1000" step="1000" value="1000"'), (v) => send(g, p, { type, ...v }));
    case 'split': {
      const names = [...new Set(s.assets.filter((a) => a.kind === 'stock').map((a) => a.name))];
      return dialog(t('split'), `<label>${t('name')}<select name="name">${names.map((n) => `<option>${esc(n)}</option>`).join('')}</select></label>${field('ratio', t('ratio'), 'number', 'required value="2"')}`, (v) => send(g, p, { type, ...v }));
    }
    case 'repay': {
      const opts = [s.bankLoan ? `<option value="bank">${t('bankLoan')} (${money(s.bankLoan)})</option>` : '',
        ...['mortgage', 'school', 'car', 'card'].filter((k) => s.debts[k]).map((k) => `<option value="${k}">${t(k)} (${money(s.debts[k])})</option>`)].join('');
      const f = dialog(t('repay'), `<label>${t('debt')}<select name="debt">${opts}</select></label><div class="bank-amount">${field('amount', t('amount'), 'number', 'min="1000" step="1000" value="1000"')}</div>`,
        (v) => send(g, p, { type, debt: v.debt, amount: v.debt === 'bank' ? v.amount : undefined }));
      const toggle = () => { f.querySelector('.bank-amount').hidden = f.debt.value !== 'bank'; };
      f.debt.onchange = toggle; toggle();
      return;
    }
    case 'buy': return buyDialog(g, p);
    case 'sell': return sellDialog(g, p, s.assets.find((x) => x.id === Number(data.asset)));
    case 'fast_buy': {
      const mentors = g.players.filter((x) => x.id !== p.id && x.phase === 'fast');
      return dialog(t('fastBuy'), field('name', t('name'), 'text', 'required') + field('down', t('down'), 'number', 'required') + field('cashflow', t('monthlyCf'), 'number', 'required')
        + (mentors.length ? `<label>${t('mentor')}<select name="mentorPlayerId"><option value="">${t('mentorNone')}</option>${mentors.map((x) => `<option value="${x.id}">${esc(x.avatar)} ${esc(x.name)}</option>`).join('')}</select></label>` : ''),
      (v) => send(g, p, { type, name: v.name, down: v.down, cashflow: v.cashflow, mentorPlayerId: v.mentorPlayerId || undefined }));
    }
    case 'bankrupt_sell': return send(g, p, { type, assetId: Number(data.asset) }).catch(showError);
    case 'editdream': return dialog(t('editDream'), field('dream', t('dreamName'), 'text', `value="${esc(p.dream || '')}"`) + `<p class="muted small">${t('dreamHint')}</p>` + field('dreamCost', t('dreamCost'), 'number', `min="0" value="${p.dreamCost || ''}"`),
      async (v) => { await api('POST', `/api/games/${g.id}/players/${p.id}`, { dream: v.dream, dreamCost: v.dreamCost || 0 }); await renderGame(g.id); });
    case 'dream': return dialog(`${t('buyDream')}${p.dream ? `: ${p.dream}` : ''}`, field('cost', t('cost'), 'number', `required value="${p.dreamCost || ''}"`), (v) => send(g, p, { type, ...v }));
  }
}

// Propuštění: co z toho plyne podle pravidel, přes celou obrazovku
function firedOverlay(paid, left) {
  const o = document.createElement('div');
  o.className = 'overlay fired'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-labelledby', 'fired-h');
  o.innerHTML = `<div class="overlay-in"><span class="big-ico" aria-hidden="true">📉</span><h2 id="fired-h">${t('firedTitle')}</h2>
    <ul><li>💸 ${t('firedPay')}: <b>${money(paid)}</b></li><li>⏸ ${t('firedTurns')}</li><li>🎲 ${t('firedCharity')}</li><li>💰 ${t('firedLeft')}: <b>${money(left)}</b></li></ul>
    <button class="wide">${t('gotIt')}</button></div>`;
  const close = () => o.remove();
  o.querySelector('button').onclick = close;
  o.onkeydown = (e) => { if (e.key === 'Escape') close(); };
  document.body.append(o); o.querySelector('button').focus();
}

function askFinish(g) {
  dialog(t('finish'), `<label>${t('winner')}<select name="winnerId"><option value="">${t('noWinner')}</option>${g.players.map((p) => `<option value="${p.userId}">${esc(p.name)}</option>`).join('')}</select></label>`,
    async (v) => { await api('POST', `/api/games/${g.id}/status`, { action: 'finish', winnerId: v.winnerId || null }); renderGame(g.id); });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
router();
