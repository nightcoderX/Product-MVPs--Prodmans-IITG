/**
 * Display formatting helpers obeying GoalEngine approved rounding rules:
 * - Rupee amounts: Indian number grouping, rounded to nearest rupee.
 * - Funded ratio: one decimal place.
 * - Internal calculations retain full floating-point precision.
 */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const inrPlainFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = Math.round(value);
  // Avoid displaying "-₹0"
  return inrFormatter.format(Object.is(rounded, -0) ? 0 : rounded);
}

export function formatINRNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = Math.round(value);
  return inrPlainFormatter.format(Object.is(rounded, -0) ? 0 : rounded);
}

export function formatSignedINR(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = Math.round(value);
  if (rounded === 0) return '₹0';
  return `${rounded > 0 ? '+' : '−'}${inrFormatter.format(Math.abs(rounded))}`;
}

export function formatFundedRatio(pct: number | null | undefined): string {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return '—';
  return `${pct.toFixed(1)}%`;
}

export function formatRatePct(decimal: number | null | undefined, decimals = 2): string {
  if (decimal === null || decimal === undefined || !Number.isFinite(decimal)) return '—';
  return `${(decimal * 100).toFixed(decimals)}%`;
}

export function formatTargetDate(monthsFromNow: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + monthsFromNow);
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function parseNonNegativeNumber(raw: string): number | null {
  const cleaned = raw.replace(/[,₹\s]/g, '').trim();
  if (cleaned === '') return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  return num;
}

export function stabilityLabel(
  stability: 'very_predictable' | 'mostly_predictable' | 'varies_significantly' | null,
): string {
  switch (stability) {
    case 'very_predictable':
      return 'Very predictable';
    case 'mostly_predictable':
      return 'Mostly predictable';
    case 'varies_significantly':
      return 'Varies significantly';
    default:
      return 'Not selected';
  }
}

export function stabilityOnboardingLabel(
  stability: 'very_predictable' | 'mostly_predictable' | 'varies_significantly' | null,
): string {
  switch (stability) {
    case 'very_predictable':
      return 'Stable';
    case 'mostly_predictable':
      return 'Variable';
    case 'varies_significantly':
      return 'Uncertain';
    default:
      return 'Not selected';
  }
}

export function riskPreferenceLabel(pref: 'protect' | 'balance' | 'growth' | null): string {
  switch (pref) {
    case 'protect':
      return 'Protecting my money';
    case 'balance':
      return 'Balancing safety and growth';
    case 'growth':
      return 'Growing my money, even with fluctuations';
    default:
      return 'Not selected';
  }
}

export function formatMixSummary(mix: {
  savingsPct: number;
  debtPct: number;
  equityPct: number;
}): string {
  return `${mix.savingsPct}% Savings · ${mix.debtPct}% Debt · ${mix.equityPct}% Equity`;
}
