// Herní logika Cashflow: stav hráče se vždy přepočítá z povolání + seznamu událostí.
// Sdíleno serverem (validace) i prohlížečem (zobrazení).

export const PROFESSIONS = [
  // id, cs, en, mzda, daně, hypotéka, studium, auto, karta, ostatní, na dítě, úspory, dluhy [hypotéka, studium, auto, karty]
  ['doctor', 'Lékařka', 'Doctor', 13200, 3420, 1900, 750, 380, 320, 2880, 640, 400, [202000, 150000, 19000, 10000]],
  ['pilot', 'Pilot letecké společnosti', 'Airline pilot', 9500, 2350, 1330, 0, 300, 710, 2210, 480, 400, [143000, 0, 15000, 23000]],
  ['lawyer', 'Právnička', 'Lawyer', 7500, 1830, 1100, 390, 220, 230, 1650, 380, 400, [115000, 78000, 11000, 7000]],
  ['engineer', 'Technik', 'Engineer', 4900, 1050, 700, 60, 140, 170, 1090, 250, 400, [75000, 12000, 7000, 5000]],
  ['manager', 'Manažerka', 'Manager', 4600, 910, 700, 60, 120, 140, 1000, 240, 400, [75000, 12000, 6000, 4000]],
  ['teacher', 'Učitelka', 'Teacher', 3300, 630, 500, 60, 100, 140, 760, 180, 400, [50000, 12000, 5000, 4000]],
  ['nurse', 'Zdravotní sestra', 'Nurse', 3100, 600, 400, 30, 100, 140, 710, 170, 480, [47000, 6000, 5000, 4000]],
  ['police', 'Policista', 'Police officer', 3000, 580, 400, 0, 100, 110, 690, 160, 520, [46000, 0, 5000, 3000]],
  ['secretary', 'Sekretářka', 'Secretary', 2500, 460, 400, 0, 80, 110, 570, 140, 710, [38000, 0, 4000, 3000]],
  ['trucker', 'Řidič kamionu', 'Truck driver', 2500, 460, 400, 0, 80, 110, 570, 140, 750, [38000, 0, 4000, 3000]],
  ['mechanic', 'Mechanik', 'Mechanic', 2000, 360, 300, 0, 60, 110, 450, 110, 670, [31000, 0, 3000, 3000]],
  ['janitor', 'Údržbář', 'Janitor', 1600, 280, 200, 0, 60, 110, 300, 70, 560, [20000, 0, 4000, 3000]],
].map(([id, cs, en, salary, taxes, mortgage, school, car, card, other, child, savings, d]) => ({
  id, cs, en, salary, taxes, child, savings,
  payments: { mortgage, school, car, card }, other,
  debts: { mortgage: d[0], school: d[1], car: d[2], card: d[3] },
}));

export const profession = (id) => PROFESSIONS.find((p) => p.id === id);

const num = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error('bad_number');
  return Math.round(n);
};

export class GameError extends Error {}

// Stav po přehrání událostí. Vyhodí GameError, když událost porušuje pravidla.
export function computeState(professionId, events = []) {
  const p = profession(professionId);
  if (!p) throw new GameError('no_profession');
  const s = {
    cash: 0, children: 0, assets: [], bankLoan: 0, charityTurns: 0,
    payments: { ...p.payments }, debts: { ...p.debts },
    phase: 'rat', cfDayIncome: 0, goal: 0, fastAssets: [], won: null, bankrupt: false,
  };
  const summarize = () => {
    const passive = s.assets.reduce((a, x) => a + x.cashflow, 0);
    const childExp = s.children * p.child;
    const bankPay = s.bankLoan / 10;
    const totalExpenses = p.taxes + Object.values(s.payments).reduce((a, x) => a + x, 0) + p.other + childExp + bankPay;
    const totalIncome = p.salary + passive;
    const fastIncome = s.cfDayIncome + s.fastAssets.reduce((a, x) => a + x.cashflow, 0);
    return { passive, childExp, bankPay, totalExpenses, totalIncome, cashflow: totalIncome - totalExpenses, fastIncome };
  };
  s.cash = summarize().cashflow + p.savings; // startovní hotovost

  // Pravidla podle české příručky (2023). Bankrot: výplata se záporným cash flow, na kterou nejsou peníze.
  const BANKRUPT_OK = ['payday', 'bankrupt_sell', 'repay', 'cash', 'sell', 'baby', 'doodad', 'downsized'];
  events.forEach((e, i) => {
    const sum = summarize();
    const cashBefore = s.cash;
    if (s.bankrupt && !BANKRUPT_OK.includes(e.type)) throw new GameError('bankrupt');
    const needFast = ['fast_buy', 'dream', 'audit', 'lawsuit', 'divorce'].includes(e.type);
    if (needFast && s.phase !== 'fast') throw new GameError('not_fast');
    if (['baby', 'downsized', 'doodad', 'buy', 'sell', 'split', 'loan', 'repay', 'exit', 'bankrupt_sell'].includes(e.type) && s.phase !== 'rat') throw new GameError('not_rat');
    switch (e.type) {
      case 'payday': s.cash += s.phase === 'fast' ? sum.fastIncome : sum.cashflow; break;
      case 'baby': if (s.children >= 3) throw new GameError('max_children'); s.children++; break;
      case 'downsized': s.cash -= sum.totalExpenses; s.charityTurns = 0; break;
      case 'charity': s.cash -= s.phase === 'fast' ? 100000 : Math.round(sum.totalIncome / 10); s.charityTurns = s.phase === 'fast' ? -1 : 3; break;
      case 'doodad': s.cash -= num(e.amount); break;
      case 'cash': s.cash += num(e.amount); break;
      case 'buy': {
        const kind = e.kind;
        if (kind === 'stock') {
          const qty = num(e.qty), price = num(e.price);
          if (qty <= 0) throw new GameError('bad_qty');
          // dividenda / úrok je na akcii za měsíc (karta: „Dividendy: $10/měsíc“)
          const dividend = e.dividend == null ? null : num(e.dividend);
          s.cash -= qty * price;
          s.assets.push({ id: i, kind, name: String(e.name || '?'), qty, price, dividend,
            cashflow: dividend != null ? qty * dividend : num(e.cashflow || 0) });
        } else if (kind === 'realestate' || kind === 'business') {
          // share < 1 = společný nákup: hráč platí a vlastní jen svůj podíl
          const share = e.share == null ? 1 : Number(e.share);
          if (!(share > 0 && share <= 1)) throw new GameError('bad_share');
          const cost = num(e.cost), down = num(e.down);
          const mortgage = e.mortgage == null ? cost - down : num(e.mortgage);
          s.cash -= Math.round(down * share);
          s.assets.push({
            id: i, kind, name: String(e.name || '?'), cost, down, units: num(e.units || 0), share, jointId: e.jointId || null,
            mortgage: Math.round(mortgage * share), cashflow: Math.round(num(e.cashflow || 0) * share),
          });
        } else throw new GameError('bad_kind');
        break;
      }
      case 'sell': {
        const a = s.assets.find((x) => x.id === e.assetId);
        if (!a) throw new GameError('no_asset');
        if (a.kind === 'stock') {
          const qty = e.qty == null ? a.qty : num(e.qty);
          if (qty <= 0 || qty > a.qty) throw new GameError('bad_qty');
          s.cash += qty * num(e.price);
          a.cashflow = Math.round(a.cashflow * (a.qty - qty) / a.qty);
          a.qty -= qty;
          if (a.qty === 0) s.assets.splice(s.assets.indexOf(a), 1);
        } else {
          // cena za celou nemovitost, nebo za jednotku × počet jednotek (bytové domy)
          const total = e.unitPrice != null ? num(e.unitPrice) * (a.units || 1) : num(e.price);
          s.cash += Math.round(total * (a.share ?? 1)) - a.mortgage;
          s.assets.splice(s.assets.indexOf(a), 1);
        }
        break;
      }
      case 'split': {
        const ratio = Number(e.ratio);
        if (!(ratio > 0)) throw new GameError('bad_ratio');
        s.assets.filter((a) => a.kind === 'stock' && a.name === e.name)
          .forEach((a) => { a.qty = Math.floor(a.qty * ratio); a.price = Math.round(a.price / ratio); });
        break;
      }
      case 'bankrupt_sell': {
        // bankrot: aktivum se prodá bance za polovinu zaplacené hotovosti, hypotéka zaniká s ním
        if (!s.bankrupt) throw new GameError('not_bankrupt');
        const a = s.assets.find((x) => x.id === e.assetId);
        if (!a) throw new GameError('no_asset');
        s.cash += Math.floor((a.kind === 'stock' ? a.qty * a.price : a.down * (a.share ?? 1)) / 2);
        s.assets.splice(s.assets.indexOf(a), 1);
        break;
      }
      case 'loan': {
        const amt = num(e.amount);
        if (amt <= 0 || amt % 1000) throw new GameError('loan_1000');
        s.bankLoan += amt; s.cash += amt; break;
      }
      case 'repay': {
        if (e.debt === 'bank') {
          const amt = num(e.amount);
          if (amt <= 0 || amt % 1000 || amt > s.bankLoan) throw new GameError('loan_1000');
          s.bankLoan -= amt; s.cash -= amt;
        } else if (e.debt in s.debts) {
          if (!s.debts[e.debt]) throw new GameError('no_debt');
          s.cash -= s.debts[e.debt]; s.debts[e.debt] = 0; s.payments[e.debt] = 0;
        } else throw new GameError('no_debt');
        break;
      }
      case 'exit':
        if (!(sum.passive > sum.totalExpenses)) throw new GameError('cannot_exit');
        s.phase = 'fast'; s.cfDayIncome = sum.passive * 100; s.goal = s.cfDayIncome + 50000;
        break;
      case 'fast_buy':
        // fee = $50,000 za mentoring hráči, který podnik už vlastní
        s.cash -= num(e.down) + num(e.fee || 0);
        s.fastAssets.push({ id: i, name: String(e.name || '?'), down: num(e.down), cashflow: num(e.cashflow || 0) });
        break;
      case 'dream': s.cash -= num(e.cost); s.won = 'dream'; break;
      case 'audit': case 'lawsuit': s.cash -= Math.floor(s.cash / 2); break;
      case 'divorce': s.cash = 0; break;
      default: throw new GameError('bad_type');
    }
    if (e.type === 'payday' && s.phase === 'rat' && s.cash < 0) s.bankrupt = true;
    else if (s.cash < 0 && s.cash < cashBefore) throw new GameError('no_cash');
    if (s.bankrupt && s.cash >= 0 && summarize().cashflow > 0) s.bankrupt = false;
    if (s.phase === 'fast' && !s.won && summarize().fastIncome >= s.goal) s.won = 'cashflow';
  });

  const sum = summarize();
  return {
    ...s, ...sum,
    salary: p.salary, taxes: p.taxes, other: p.other, perChild: p.child,
    progress: sum.totalExpenses ? Math.min(1, sum.passive / sum.totalExpenses) : 0,
    canExit: s.phase === 'rat' && !s.bankrupt && sum.passive > sum.totalExpenses,
    out: s.bankrupt && !s.assets.length && sum.cashflow <= 0,
  };
}
