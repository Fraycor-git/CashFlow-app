import assert from 'node:assert/strict';
import { computeState, PROFESSIONS } from './public/game.js';
// Součty na kartách sedí
const cards = { doctor: [9650, 3550], pilot: [6900, 2600], lawyer: [5420, 2080], engineer: [3210, 1690], manager: [2930, 1670], teacher: [2190, 1110], nurse: [1980, 1120], police: [1880, 1120], secretary: [1620, 880], trucker: [1620, 880], mechanic: [1280, 720], janitor: [950, 650] };
for (const p of PROFESSIONS) { const s = computeState(p.id); assert.deepEqual([s.totalExpenses, s.cashflow], cards[p.id], p.id); assert.equal(s.cash, s.cashflow + p.savings); }
// Průběh: údržbář
let ev = [];
const st = () => computeState('janitor', ev);
assert.equal(st().cash, 1210);
ev.push({ type: 'payday' }); assert.equal(st().cash, 1860);
ev.push({ type: 'baby' }); assert.equal(st().cashflow, 580);
assert.throws(() => computeState('janitor', [...ev, { type: 'doodad', amount: 5000 }]), /no_cash/);
ev.push({ type: 'loan', amount: 3000 }); assert.equal(st().cashflow, 280); assert.equal(st().cash, 4860);
ev.push({ type: 'buy', kind: 'realestate', name: 'Dům 3/2', cost: 50000, down: 4000, cashflow: 600 });
assert.equal(st().passive, 600); assert.equal(st().cash, 860);
ev.push({ type: 'buy', kind: 'stock', name: 'OK4U', qty: 100, price: 5 }); assert.equal(st().cash, 360);
ev.push({ type: 'split', name: 'OK4U', ratio: 2 }); assert.equal(st().assets[1].qty, 200);
ev.push({ type: 'sell', assetId: 4, price: 30 }); assert.equal(st().cash, 6360);
ev.push({ type: 'repay', debt: 'bank', amount: 3000 }); assert.equal(st().bankLoan, 0);
ev.push({ type: 'repay', debt: 'card' }); assert.equal(st().payments.card, 0); assert.equal(st().cash, 360);
// passive 600, expenses 950-110+70=910 -> nelze vystoupit
assert.throws(() => computeState('janitor', [...ev, { type: 'exit' }]), /cannot_exit/);
ev.push({ type: 'cash', amount: 5000 });
ev.push({ type: 'buy', kind: 'business', name: 'Myčka', cost: 5000, down: 5000, cashflow: 400 });
assert.ok(st().canExit);
ev.push({ type: 'exit' }); assert.equal(st().cfDayIncome, 100000); assert.equal(st().goal, 150000);
ev.push({ type: 'payday' }); assert.equal(st().cash, 100360);
ev.push({ type: 'fast_buy', name: 'Franšíza', down: 100000, cashflow: 50000 }); assert.equal(st().won, 'cashflow');
assert.throws(() => computeState('janitor', [...ev, { type: 'baby' }]), /not_rat/);
console.log('OK');
// Hypotéka, jednotky, společný nákup
{
  const ev = [{ type: 'cash', amount: 100000 },
    { type: 'buy', kind: 'realestate', name: '64 bytů', cost: 1500000, down: 100000, mortgage: 1400000, units: 64, cashflow: 8000, share: 0.25, jointId: 'j1' }];
  const s1 = computeState('doctor', ev);
  assert.equal(s1.cash, 3950 + 100000 - 25000); assert.equal(s1.passive, 2000); assert.equal(s1.assets[0].mortgage, 350000);
  ev.push({ type: 'sell', assetId: 1, unitPrice: 23000 });
  assert.equal(computeState('doctor', ev).cash, 78950 + Math.round(64 * 23000 * 0.25) - 350000);
  const s2 = computeState('doctor', [{ type: 'cash', amount: 5000 }, { type: 'buy', kind: 'realestate', name: 'Byt', cost: 50000, down: 5000, mortgage: 40000, cashflow: 100 }]);
  assert.equal(s2.assets[0].mortgage, 40000);
}
console.log('OK 2');
// Příklady z české příručky + bankrot + rychlodráha
{
  const ev = [{ type: 'cash', amount: 20000 }, { type: 'buy', kind: 'realestate', name: 'Dům 3/2', cost: 70000, down: 9000, mortgage: 61000, cashflow: 300 }];
  assert.equal(computeState('manager', ev).cashflow, 1970);
  ev.push({ type: 'buy', kind: 'stock', name: '2BIG', qty: 2, price: 1200, dividend: 10 });
  assert.equal(computeState('manager', ev).passive, 320);
  const before = computeState('manager', ev).cash;
  ev.push({ type: 'sell', assetId: 1, price: 135000 });
  assert.equal(computeState('manager', ev).cash, before + 74000);
  // bankrot: záporné cash flow a prázdná kasa
  const b = [{ type: 'cash', amount: -1210 }, { type: 'cash', amount: 3000 },
    { type: 'buy', kind: 'realestate', name: 'Špatný byt', cost: 40000, down: 3000, cashflow: -1000 }];
  assert.equal(computeState('janitor', b).cash, 0);
  b.push({ type: 'payday' });
  let s = computeState('janitor', b); assert.ok(s.bankrupt); assert.equal(s.cash, -350);
  assert.throws(() => computeState('janitor', [...b, { type: 'loan', amount: 1000 }]), /bankrupt/);
  b.push({ type: 'bankrupt_sell', assetId: 2 });
  s = computeState('janitor', b); assert.equal(s.cash, 1150); assert.ok(!s.bankrupt);
  // rychlodráha: charita $100k, mentoring
  const f = [{ type: 'cash', amount: 5000 }, { type: 'buy', kind: 'business', name: 'Myčka', cost: 5000, down: 5000, cashflow: 1000 }, { type: 'exit' }, { type: 'payday' }];
  assert.equal(computeState('janitor', f).cash, 1210 + 100000);
  assert.equal(computeState('janitor', [...f, { type: 'charity' }]).cash, 1210);
  assert.equal(computeState('janitor', [...f, { type: 'fast_buy', name: 'Kavárna', down: 50000, cashflow: 10000, fee: 50000 }]).cash, 1210);
}
console.log('OK 3');
