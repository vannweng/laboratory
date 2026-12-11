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

import { estimatePension, projectionAt } from '../assets/fire/microretire.mjs';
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

test('pension calculator replaces the manual monthly amount and follows the start month', () => {
  const plan = validateMicroPlan(defaultMicroPlan());
  const claim = (plan.pensionAge - plan.currentAge) * 12;
  // 一路工作到 65 歲：目前 10 年 + 再 30 年 = 40 年
  const late = estimatePension(plan, claim);
  assert.equal(late.insuredYears, 40);
  assert.equal(late.total, late.insurance.monthly + late.fund.monthly);
  assert.equal(monthlyGaps(plan, claim).later, plan.monthlyExpense - late.total);
  // 45 歲開始微退休：年資只累積到 20 年，月領較少
  const early = estimatePension(plan, 120);
  assert.equal(early.insuredYears, 20);
  assert.ok(early.total < late.total);
  assert.equal(monthlyGaps(validateMicroPlan(legacyPlan()), 120).later, 20_000);
});

test('years below 15 at the start month give no monthly labor insurance', () => {
  const plan = validateMicroPlan({ ...defaultMicroPlan(), currentAge: 25, currentYears: 0 });
  assert.equal(estimatePension(plan, 12 * 5).insurance.monthly, 0); // 只工作 5 年就微退休
  assert.ok(estimatePension(plan, 12 * 20).insurance.monthly > 0);
});

test('labor pension fund is converted to today money by deflating the nominal return', () => {
  const nominal = laborPension({ salary: 45_800, years: 30, annualReturn: 0.03, inflation: 0, payoutMonths: 300 });
  const real = laborPension({ salary: 45_800, years: 30, annualReturn: 0.03, inflation: 0.02, payoutMonths: 300 });
  assert.equal(real.accumulated, nominal.accumulated);
  assert.ok(real.accumulatedReal < real.accumulated);
  assert.ok(real.monthly < nominal.monthly);
  assert.equal(nominal.accumulatedReal, nominal.accumulated);
});

test('blank overrides follow salary and current years; filled ones take priority', () => {
  const base = validateMicroPlan({ ...defaultMicroPlan(), monthlySalary: 30_000, currentYears: 20 });
  assert.equal(base.insuredSalary, null);
  const claim = (base.pensionAge - base.currentAge) * 12;
  assert.equal(estimatePension(base, claim).insurance.monthly, laborInsurance({ avgSalary: 30_000, years: 50, claimAge: 65 }).monthly);
  const custom = validateMicroPlan({ ...defaultMicroPlan(), monthlySalary: 30_000, currentYears: 20, insuredYears: '5', insuredSalary: '' });
  assert.equal(estimatePension(custom, claim).insuredYears, 35);
});

test('at the same start age a higher return never needs more money', () => {
  for (const mode of ['spend', 'preserve']) for (const age of [40, 45, 55, 65]) {
    const month = (age - 35) * 12;
    const needs = [0.03, 0.05, 0.07].map((annualReturn) => needAt(validateMicroPlan({ ...defaultMicroPlan(), mode, annualReturn }), month));
    assert.ok(needs[0] > needs[1] && needs[1] > needs[2], `${mode} ${age}`);
  }
});

test('scenario cards report the need at the same reference age as well', () => {
  const result = analyzeMicroPlan(defaultMicroPlan());
  const [low, base, high] = result.scenarios;
  assert.ok(low.sameAgeNeed > base.sameAgeNeed && base.sameAgeNeed > high.sameAgeNeed);
  assert.equal(base.sameAgeNeed, needAt(result.plan, result.start));
  assert.deepEqual(result.scenarios.map((row) => row.label), ['保守', '穩健', '積極']);
});

test('earlier start with a higher return can show a bigger headline need, so the same-age number is the fair comparison', () => {
  const plan = { ...defaultMicroPlan(), currentAge: 30, monthlyExpense: 60_000, sideIncome: 0, currentAssets: 1_000_000, monthlySaving: 10_000, includePension: false };
  const [low, , high] = analyzeMicroPlan(plan).scenarios;
  assert.ok(high.start < low.start);
  assert.ok(high.need > low.need);
  assert.ok(high.sameAgeNeed < low.sameAgeNeed);
});

test('projection splits the assets at the start into grown savings and accumulated contributions', () => {
  const result = analyzeMicroPlan(defaultMicroPlan());
  const { projection: p, plan } = result;
  assert.equal(p.month, result.start);
  near(p.real.total, assetsAt(plan, result.start));
  near(p.real.fromAssets + p.real.fromSaving, p.real.total);
  assert.ok(p.real.total >= result.need);
  near(p.nominal.total, p.real.total * (1 + plan.inflation) ** (result.start / 12));
  const flatProjection = projectionAt(flat({ monthlySaving: 10_000, currentAssets: 100_000 }), 24);
  assert.equal(flatProjection.real.fromSaving, 240_000);
  assert.equal(flatProjection.real.fromAssets, 100_000);
});
