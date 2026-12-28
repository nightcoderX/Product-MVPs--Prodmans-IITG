import { useState } from 'react';
import { formatFundedRatio, formatINR } from '../engine/format';
import { useLanguage } from '../i18n';
import type { AllocationMix, MonthlySnapshot } from '../engine/types';

const CHART_COLORS = {
  savings: '#00B386',
  debt: '#D48A29',
  equity: '#2F6FED',
  track: '#E8EBEE',
  grid: '#EEF0F2',
  axisText: '#6C747E',
  crosshair: '#C7CDD4',
};

export function AllocationDonut(props: {
  allocation: AllocationMix;
  corpusAmount?: number;
  size?: number;
  compact?: boolean;
}) {
  const { allocation, corpusAmount, size = 152, compact = false } = props;
  const { t } = useLanguage();
  const stroke = compact ? 14 : 16;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  const segments = [
    { key: 'savings', label: t.common.savings, pct: allocation.savingsPct, color: CHART_COLORS.savings },
    { key: 'debt', label: t.common.debt, pct: allocation.debtPct, color: CHART_COLORS.debt },
    { key: 'equity', label: t.common.equity, pct: allocation.equityPct, color: CHART_COLORS.equity },
  ].filter((s) => s.pct > 0);

  let cumulative = 0;
  const arcs = segments.map((seg) => {
    const length = (seg.pct / 100) * circumference;
    const offset = -cumulative;
    cumulative += length;
    return { ...seg, length, offset };
  });

  return (
    <div className={`flex ${compact ? 'items-center gap-3.5 sm:gap-5' : 'flex-row items-center gap-3.5 sm:gap-6'}`}>
      <div className="relative shrink-0 w-[108px] h-[108px] sm:w-[152px] sm:h-[152px]">
        <svg
          className="w-full h-full block"
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={t.charts.allocationAria(
            allocation.savingsPct,
            allocation.debtPct,
            allocation.equityPct,
          )}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={CHART_COLORS.track}
            strokeWidth={stroke}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeDasharray={`${arc.length} ${circumference}`}
              strokeDashoffset={arc.offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[10px] sm:text-[11px] text-ink-muted">{t.common.riskScore}</span>
          <span className="text-[15px] sm:text-[18px] font-semibold tabular-nums tracking-[-0.02em] text-ink leading-tight">
            {allocation.portfolioRiskScore.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="w-full divide-y divide-line">
        {[
          { label: t.common.savings, pct: allocation.savingsPct, color: CHART_COLORS.savings },
          { label: t.common.debt, pct: allocation.debtPct, color: CHART_COLORS.debt },
          { label: t.common.equity, pct: allocation.equityPct, color: CHART_COLORS.equity },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-2 sm:gap-4 py-1 sm:py-2 text-[12px] sm:text-[13px]">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-ink-secondary truncate">{item.label}</span>
            </div>
            <div className="tabular-nums text-right whitespace-nowrap">
              <span className="font-semibold text-ink">{item.pct}%</span>
              {corpusAmount !== undefined ? (
                <span className="text-[11px] sm:text-[12px] text-ink-muted ml-1.5 sm:ml-2">
                  {formatINR((corpusAmount * item.pct) / 100)}
                </span>
              ) : null}
            </div>
          </div>
        ))}
        <div className="pt-1.5 sm:pt-2 flex items-center justify-between text-[11.5px] sm:text-[12px] text-ink-muted">
          <span>{t.common.totalAllocation}</span>
          <span className="tabular-nums font-semibold text-ink">
            {allocation.savingsPct + allocation.debtPct + allocation.equityPct}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function AllocationStackedBar(props: { allocation: AllocationMix }) {
  const { allocation } = props;
  const { t } = useLanguage();
  return (
    <div className="space-y-2">
      <div
        className="w-full h-2 rounded-full overflow-hidden flex bg-surface-subtle gap-[2px]"
        role="img"
        aria-label={t.charts.allocationAria(
          allocation.savingsPct,
          allocation.debtPct,
          allocation.equityPct,
        )}
      >
        {allocation.savingsPct > 0 ? (
          <div
            style={{ width: `${allocation.savingsPct}%`, backgroundColor: CHART_COLORS.savings }}
            title={`${t.common.savings} ${allocation.savingsPct}%`}
          />
        ) : null}
        {allocation.debtPct > 0 ? (
          <div
            style={{ width: `${allocation.debtPct}%`, backgroundColor: CHART_COLORS.debt }}
            title={`${t.common.debt} ${allocation.debtPct}%`}
          />
        ) : null}
        {allocation.equityPct > 0 ? (
          <div
            style={{ width: `${allocation.equityPct}%`, backgroundColor: CHART_COLORS.equity }}
            title={`${t.common.equity} ${allocation.equityPct}%`}
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[12px] text-ink-secondary tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: CHART_COLORS.savings }}
          />
          {t.common.savings} <span className="font-semibold text-ink">{allocation.savingsPct}%</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: CHART_COLORS.debt }}
          />
          {t.common.debt} <span className="font-semibold text-ink">{allocation.debtPct}%</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: CHART_COLORS.equity }}
          />
          {t.common.equity} <span className="font-semibold text-ink">{allocation.equityPct}%</span>
        </span>
      </div>
    </div>
  );
}

export function ProjectionChart(props: {
  baselineSeries: MonthlySnapshot[];
  scenarioSeries?: MonthlySnapshot[] | null;
  targetAmount: number;
  scenarioLabel?: string;
  height?: number;
}) {
  const { t } = useLanguage();
  const {
    baselineSeries,
    scenarioSeries,
    targetAmount,
    scenarioLabel = t.charts.simulatedPath,
    height = 236,
  } = props;

  const [hoverMonth, setHoverMonth] = useState<number | null>(null);

  if (baselineSeries.length === 0) {
    return (
      <div className="py-12 text-center text-[13px] text-ink-muted border border-line rounded-lg bg-surface-subtle">
        {t.charts.noProjectionYet}
      </div>
    );
  }

  const width = 680;
  const padL = 62;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxMonths = Math.max(
    baselineSeries.length,
    scenarioSeries?.length ?? 0,
  );

  const allValues: number[] = [targetAmount];
  for (const p of baselineSeries) {
    allValues.push(p.totalBalance, p.targetToDate);
  }
  if (scenarioSeries) {
    for (const p of scenarioSeries) {
      allValues.push(p.totalBalance, p.targetToDate);
    }
  }
  const maxY = Math.max(...allValues, 1) * 1.08;
  const minY = 0;

  const xFor = (month: number) =>
    maxMonths <= 1 ? padL : padL + ((month - 1) / (maxMonths - 1)) * innerW;
  const yFor = (val: number) =>
    padT + innerH - ((val - minY) / (maxY - minY || 1)) * innerH;

  const buildPath = (series: MonthlySnapshot[], key: 'totalBalance' | 'targetToDate') =>
    series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(pt.month).toFixed(1)} ${yFor(pt[key]).toFixed(1)}`)
      .join(' ');

  const baselineLinePath = buildPath(baselineSeries, 'totalBalance');
  const firstBase = baselineSeries[0];
  const lastBase = baselineSeries[baselineSeries.length - 1];
  const baselineAreaPath = `${baselineLinePath} L ${xFor(lastBase.month).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xFor(firstBase.month).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxY);
  const xTickStep = maxMonths <= 12 ? 2 : maxMonths <= 24 ? 4 : 6;
  const xTicks: number[] = [1];
  for (let m = xTickStep; m < maxMonths; m += xTickStep) xTicks.push(m);
  if (xTicks[xTicks.length - 1] !== maxMonths) xTicks.push(maxMonths);

  const activeIdx =
    hoverMonth !== null
      ? Math.max(0, Math.min(maxMonths - 1, hoverMonth - 1))
      : maxMonths - 1;
  const basePt = baselineSeries[Math.min(activeIdx, baselineSeries.length - 1)];
  const scenPt = scenarioSeries
    ? scenarioSeries[Math.min(activeIdx, scenarioSeries.length - 1)]
    : null;

  return (
    <div className="space-y-2 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px] sm:text-[12px]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-[2px] rounded-full inline-block"
              style={{ backgroundColor: CHART_COLORS.savings }}
              aria-hidden="true"
            />
            {t.charts.baselineProjection}
          </span>
          {scenarioSeries ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-[2px] rounded-full inline-block"
                style={{ backgroundColor: CHART_COLORS.equity }}
                aria-hidden="true"
              />
              {scenarioLabel}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 border-t border-dashed border-ink-muted inline-block"
              aria-hidden="true"
            />
            {t.charts.inflationAdjustedTarget}
          </span>
        </div>
        <div className="tabular-nums text-ink-muted">
          {t.common.monthLabel} {scenPt?.month ?? basePt.month}:{' '}
          <span className="text-ink font-semibold">
            {formatINR(basePt.totalBalance)}
          </span>
          {scenPt ? (
            <>
              {' / '}
              <span className="text-equity font-semibold">
                {formatINR(scenPt.totalBalance)}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label={t.charts.projectionAria}
          onMouseLeave={() => setHoverMonth(null)}
        >
          <defs>
            <linearGradient id="ge-baseline-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.savings} stopOpacity="0.14" />
              <stop offset="100%" stopColor={CHART_COLORS.savings} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal gridlines */}
          {yTicks.map((tick, idx) => {
            const y = yFor(tick);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={CHART_COLORS.grid}
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10.5"
                  fill={CHART_COLORS.axisText}
                >
                  {tick >= 100000
                    ? `₹${(tick / 100000).toFixed(1)}L`
                    : `₹${Math.round(tick / 1000)}k`}
                </text>
              </g>
            );
          })}

          {/* X ticks */}
          {xTicks.map((m) => (
            <text
              key={m}
              x={xFor(m)}
              y={height - 8}
              textAnchor="middle"
              fontSize="10.5"
              fill={CHART_COLORS.axisText}
            >
              M{m}
            </text>
          ))}

          {/* Soft jade fill beneath baseline */}
          <path d={baselineAreaPath} fill="url(#ge-baseline-area)" />

          {/* Target path */}
          <path
            d={buildPath(scenarioSeries ?? baselineSeries, 'targetToDate')}
            fill="none"
            stroke="#8B949E"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />

          {/* Baseline curve */}
          <path
            d={baselineLinePath}
            fill="none"
            stroke={CHART_COLORS.savings}
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Scenario curve */}
          {scenarioSeries ? (
            <path
              d={buildPath(scenarioSeries, 'totalBalance')}
              fill="none"
              stroke={CHART_COLORS.equity}
              strokeWidth="2.1"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null}

          {/* Hover crosshair */}
          {hoverMonth !== null ? (
            <line
              x1={xFor(hoverMonth)}
              y1={padT}
              x2={xFor(hoverMonth)}
              y2={padT + innerH}
              stroke={CHART_COLORS.crosshair}
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ) : null}

          <circle
            cx={xFor(basePt.month)}
            cy={yFor(basePt.totalBalance)}
            r="4.5"
            fill={CHART_COLORS.savings}
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          {scenPt ? (
            <circle
              cx={xFor(scenPt.month)}
              cy={yFor(scenPt.totalBalance)}
              r="4.5"
              fill={CHART_COLORS.equity}
              stroke="#FFFFFF"
              strokeWidth="1.8"
            />
          ) : null}

          {/* Invisible hit zones for month scrubbing */}
          {Array.from({ length: maxMonths }, (_, i) => i + 1).map((m) => {
            const slotW = innerW / Math.max(maxMonths - 1, 1);
            return (
              <rect
                key={m}
                x={xFor(m) - slotW / 2}
                y={padT}
                width={slotW}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverMonth(m)}
                onClick={() => setHoverMonth(m)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function EmergencyReserveBar(props: {
  current: number | null;
  required: number | null;
  statusFlag: 'OK' | 'SHORTFALL' | 'REVIEW_REQUIRED' | 'PENDING';
}) {
  const { current, required, statusFlag } = props;
  const { t } = useLanguage();
  if (statusFlag === 'REVIEW_REQUIRED') {
    return (
      <div className="text-[12px] text-warning font-medium leading-snug">
        {t.charts.reviewRequiredBar}
      </div>
    );
  }
  if (current === null || required === null || required === 0) {
    return <div className="text-[12px] text-ink-muted">{t.charts.emergencyNotCalculated}</div>;
  }
  const pct = Math.min(100, (current / required) * 100);
  const actualPct = (current / required) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[12px] text-ink-secondary tabular-nums">
        <span className="font-medium text-ink">{t.charts.savedLabel(formatINR(current))}</span>
        <span>{t.charts.ofTarget(formatFundedRatio(actualPct), formatINR(required))}</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{
            width: `${pct}%`,
            backgroundColor: actualPct >= 100 ? CHART_COLORS.savings : CHART_COLORS.debt,
          }}
        />
      </div>
    </div>
  );
}
