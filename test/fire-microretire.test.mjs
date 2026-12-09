import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMicroPlan, assetsAt, defaultMicroPlan, earliestStart, monthlyGaps, needAt, needBreakdown, savingRequired, simulate, validateMicroPlan } from '../assets/fire/microretire.mjs';

const legacyPlan = () => ({ ...defaultMicroPlan(), pensionCalc: false });
const near = (actual, expected, tolerance = 1) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≉ ${expected}`);
const flat = (changes = {}) => validateMicroPlan({ ...legacyPlan(), annualReturn: 0, inflation: 0, ...changes });

test('monthly gaps subtract side income before pension and pension afterwards', () => {
  assert.deepEqual(monthlyGaps(validateMicroPlan(legacyPlan())), { bridge: 25_000, later: 20_000 });
  assert.deepEqual(monthlyGaps(validateMicroPlan({ ...legacyPlan(), includePension: false })), { bridge: 25_000, later: 40_000 });
  assert.deepEqual(monthlyGaps(validateMicroPlan({ ...legacyPlan(), sideIncome: 60_000 })), { bridge: 0, later: 20_000 });
});

test('with zero real return the need is simply the sum of monthly gaps', () => {
  const plan = flat();
  // 45 歲開始：過渡期 20 年 × 25,000，月領後 25 年 × 20,000
  const breakdown = needBreakdown(plan, 120);
  assert.equal(breakdown.bridge, 25_000 * 240);
  assert.equal(breakdown.later, 20_000 * 300);
  assert.equal(breakdown.total, 25_000 * 240 + 20_000 * 300);
});

test('starting after the pension age has no bridge phase', () => {
  const plan = flat({ currentAge: 66, lifeAge: 90 });
  const breakdown = needBreakdown(plan, 0);
  assert.equal(breakdown.bridge, 0);
  assert.equal(breakdown.later, 20_000 * 24 * 12);
});

test('one-off spending is added to the need and paid at the start', () => {
  const plan = flat({ lumpSum: 500_000 });
  assert.equal(needAt(plan, 120) - needAt(flat(), 120), 500_000);
});

test('a plan funded with exactly the need runs to zero at the planned age', () => {
  const plan = validateMicroPlan(legacyPlan());
  const start = earliestStart(plan);
  assert.ok(start > 0);
  const curve = simulate({ ...plan, currentAssets: needAt(plan, 0), monthlySaving: 0 }, 0);
  near(curve.at(-1).assets, 0, 5);
  assert.ok(curve.at(-2).assets > 0);
});

test('preserve mode keeps the principal and needs more than spend mode', () => {
  const plan = validateMicroPlan({ ...legacyPlan(), currentAge: 70, mode: 'preserve' });
  const need = needAt(plan, 0);
  const curve = simulate({ ...plan, currentAssets: need, monthlySaving: 0 }, 0);
  near(curve.at(-1).assets, need, 5);
  assert.ok(need > needAt({ ...plan, mode: 'spend' }, 0));
  assert.throws(() => validateMicroPlan({ ...legacyPlan(), mode: 'preserve', annualReturn: 0.02, inflation: 0.02 }), /高於通膨率/);
});

test('earliest start is the first month where projected assets cover the need', () => {
  const plan = validateMicroPlan(legacyPlan());
  const start = earliestStart(plan);
  assert.ok(assetsAt(plan, start) >= needAt(plan, start));
  assert.ok(assetsAt(plan, start - 1) < needAt(plan, start - 1));
});

test('already having enough means you can start now', () => {
  assert.equal(earliestStart(flat({ currentAssets: 100_000_000 })), 0);
});

test('unreachable plans report null instead of a fake age', () => {
  const result = analyzeMicroPlan({ ...legacyPlan(), monthlyExpense: 200_000, sideIncome: 0, monthlySaving: 0, currentAssets: 0 });
  assert.equal(result.start, null);
  assert.equal(result.startAge, null);
  assert.ok(result.need > 0);
});

test('saving required for a target age reaches the need exactly', () => {
  const plan = validateMicroPlan(legacyPlan());
  const saving = savingRequired(plan, 120);
  near(assetsAt(plan, 120, saving), needAt(plan, 120), 2);
  assert.equal(savingRequired(flat({ currentAssets: 100_000_000 }), 120), 0);
});

test('levers move the start earlier and scenarios order by return', () => {
  const result = analyzeMicroPlan(legacyPlan());
  for (const lever of result.levers) assert.ok(lever.start < result.start, lever.key);
  const [low, base, high] = result.scenarios;
  assert.ok(low.start > base.start && base.start > high.start);
  assert.equal(base.start, result.start);
});

test('age table rounds to the next multiple of five and shows projected assets', () => {
  const result = analyzeMicroPlan(legacyPlan());
  assert.deepEqual(result.ages.map((row) => row.age), [40, 45, 50, 55, 60, 65]);
  const row = result.ages[1];
  near(row.projected, assetsAt(result.plan, 120));
});

test('validation rejects impossible ages', () => {
  assert.throws(() => validateMicroPlan({ ...legacyPlan(), currentAge: 60, lifeAge: 61 }), /至少大 2 歲/);
  assert.throws(() => validateMicroPlan({ ...legacyPlan(), currentAge: 35.5 }), /整數/);
});

import { estimatePension } from '../assets/fire/microretire.mjs';
import { claimAdjustment, laborInsurance, laborPension } from '../assets/fire/pension.mjs';

test('labor insurance matches the official calculator (A/B formula, cap 45,800, 30 years)', () => {
  const result = laborInsurance({ avgSalary: 45_800, years: 30, claimAge: 65 });
  assert.equal(result.a, 13_649);
  assert.equal(result.b, 21_297);
  assert.equal(result.monthly, 21_297);
  assert.equal(laborInsurance({ avgSalary: 99_999, years: 30, claimAge: 65 }).monthly, 21_297);
});

test('claim age adjusts 4% per year within ±20% and under 15 years is not a monthly annuity', () => {
  assert.equal(claimAdjustment(60), -0.2);
  assert.equal(claimAdjustment(62), -0.12);
  assert.equal(claimAdjustment(70), 0.2);
  assert.equal(claimAdjustment(75), 0.2);
  assert.equal(laborInsurance({ avgSalary: 45_800, years: 30, claimAge: 60 }).monthly, Math.round(21_297 * 0.8));
  assert.equal(laborInsurance({ avgSalary: 45_800, years: 14, claimAge: 65 }).monthly, 0);
  assert.equal(laborInsurance({ avgSalary: 45_800, years: 30, claimAge: 55 }).monthly, 0);
});

test('labor pension matches the official example: 5,496 a month for 10 years at 3% gives 768,019', () => {
  const fund = laborPension({ salary: 45_800, years: 10, employerRate: 0.06, selfRate: 0.06, annualReturn: 0.03, payoutMonths: 300 });
  assert.equal(fund.contribution, 5_496);
  assert.equal(fund.principal, 659_520);
  assert.equal(fund.accumulated, 768_019);
});

test('pension calculator replaces the manual monthly amount when enabled', () => {
  const plan = validateMicroPlan(defaultMicroPlan());
  const insurance = laborInsurance({ avgSalary: 45_800, years: 30, claimAge: 65 }).monthly;
  const fund = laborPension({ salary: 45_800, years: 30, annualReturn: 0.03, payoutMonths: 25 * 12 }).monthly;
  assert.equal(plan.pensionMonthly, insurance + fund);
  assert.equal(validateMicroPlan(legacyPlan()).pensionMonthly, 20_000);
});

test('blank overrides follow salary and work years; filled ones take priority', () => {
  const base = validateMicroPlan({ ...defaultMicroPlan(), monthlySalary: 30_000, workYears: 20 });
  assert.equal(base.insuredSalary, null);
  assert.equal(estimatePension(base).insurance.monthly, laborInsurance({ avgSalary: 30_000, years: 20, claimAge: 65 }).monthly);
  const custom = validateMicroPlan({ ...defaultMicroPlan(), monthlySalary: 30_000, workYears: 20, insuredYears: '25', insuredSalary: '' });
  assert.equal(estimatePension(custom).insurance.monthly, laborInsurance({ avgSalary: 30_000, years: 25, claimAge: 65 }).monthly);
});
