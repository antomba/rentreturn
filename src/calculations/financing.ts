export interface LoanYear {
  paid: number;
  balance: number;
}

/** Annuity payment. Returns null when the term cannot produce one. */
export function monthlyPayment(principal: number, annualRatePercent: number, termYears: number): number | null {
  if (principal === 0) return 0;
  const months = termYears * 12;
  if (!(months > 0)) return null;
  const rate = annualRatePercent / 100 / 12;
  if (rate === 0) return principal / months;
  // expm1/log1p keep precision when the monthly rate is very small.
  return (principal * rate) / -Math.expm1(-months * Math.log1p(rate));
}

/** Pays the loan month by month until it is cleared. The last payment covers only what is owed. */
export function amortize(principal: number, annualRatePercent: number, payment: number, years: number): LoanYear[] {
  const rate = annualRatePercent / 100 / 12;
  // Below a millionth of a euro the remainder is floating-point residue.
  const residue = 1e-6;
  let balance = principal;
  const result: LoanYear[] = [];
  for (let year = 0; year < years; year += 1) {
    let paid = 0;
    for (let month = 0; month < 12 && balance > 0; month += 1) {
      const owed = balance * (1 + rate);
      const instalment = Math.min(payment, owed);
      paid += instalment;
      balance = owed - instalment;
      if (balance < residue) balance = 0;
    }
    result.push({ paid, balance });
  }
  return result;
}

/** True when a payment does not cover the first month's interest, so the debt never shrinks. */
export function paymentBelowInterest(principal: number, annualRatePercent: number, payment: number): boolean {
  return principal > 0 && annualRatePercent > 0 && payment <= principal * annualRatePercent / 100 / 12;
}
