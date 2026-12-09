// 勞保老年年金與勞退個人專戶試算（純函式），公式對齊勞保局現行試算。
// 勞保老年年金：A 式 = 平均月投保薪資 × 年資 × 0.775% + 3,000；B 式 = 平均月投保薪資 × 年資 × 1.55%；取較高者。
// 請領年齡：法定 65 歲，每提前 1 年減 4%（最多提前 5 年、−20%），每延後 1 年增 4%（最多延後 5 年、+20%）。
// 勞退個人專戶：每月提繳 = 提繳工資 × (雇主 + 自提比率)，以月複利累積，期末投入。

export const INSURED_SALARY_CAP = 45_800; // 勞保投保薪資上限
export const PENSION_SALARY_CAP = 150_000; // 勞退月提繳工資上限
export const LEGAL_CLAIM_AGE = 65;
export const MIN_ANNUITY_YEARS = 15;

const round = (value) => Math.round(value + 1e-9);

// 請領年齡調整比例（−0.2 ～ +0.2）。未滿 60 歲不能請領勞保老年年金。
export function claimAdjustment(claimAge) {
  const years = Math.min(5, Math.max(-5, claimAge - LEGAL_CLAIM_AGE));
  return Math.round(years * 4) / 100;
}

export function laborInsurance({ avgSalary, years, claimAge }) {
  const salary = Math.min(Math.max(avgSalary, 0), INSURED_SALARY_CAP);
  const a = round(salary * years * 0.00775 + 3000);
  const b = round(salary * years * 0.0155);
  const adjustment = claimAdjustment(claimAge);
  const claimable = years >= MIN_ANNUITY_YEARS && claimAge >= 60;
  const base = Math.max(a, b);
  return {
    salary, a, b, base, adjustment, claimable,
    better: b > a ? 'B' : 'A',
    monthly: claimable ? round(base * (1 + adjustment)) : 0,
  };
}

// 勞退個人專戶：回傳每月提繳、提繳本金與退休時累積。
// accumulated 是名目累積（與勞退試算一致，年報酬為名目、月複利）；
// accumulatedReal 再扣掉通膨，換算成今天的錢（薪資與提繳額視為隨物價調整），月領用它計算。
export function laborPension({ salary, years, employerRate = 0.06, selfRate = 0, annualReturn = 0.03, inflation = 0, payoutMonths }) {
  const wage = Math.min(Math.max(salary, 0), PENSION_SALARY_CAP);
  const contribution = round(wage * (employerRate + selfRate));
  const months = years * 12;
  const rate = annualReturn / 12;
  const accumulated = Math.abs(rate) < 1e-12 ? contribution * months : contribution * ((1 + rate) ** months - 1) / rate;
  const realRate = (1 + rate) / (1 + inflation) ** (1 / 12) - 1;
  const accumulatedReal = Math.abs(realRate) < 1e-12 ? contribution * months : contribution * ((1 + realRate) ** months - 1) / realRate;
  return {
    wage, contribution, principal: contribution * months, accumulated: round(accumulated), accumulatedReal: round(accumulatedReal),
    // 以領取月數平均分攤今天的錢（不計領取期間的收益，偏保守）。
    monthly: payoutMonths > 0 ? round(accumulatedReal / payoutMonths) : 0,
  };
}

// 勞保 + 勞退每月合計，payoutMonths 為「開始月領到規劃用到年齡」的月數。
export function pensionEstimate(input, payoutMonths) {
  const insurance = laborInsurance({ avgSalary: input.insuredSalary, years: input.insuredYears, claimAge: input.claimAge });
  const fund = laborPension({
    salary: input.fundSalary, years: input.fundYears, employerRate: input.employerRate, selfRate: input.selfRate,
    annualReturn: input.fundReturn, inflation: input.inflation ?? 0, payoutMonths,
  });
  return { insurance, fund, total: insurance.monthly + fund.monthly };
}
