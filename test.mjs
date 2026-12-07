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
