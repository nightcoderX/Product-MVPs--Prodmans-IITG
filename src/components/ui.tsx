import { useState, type ReactNode } from 'react';
import { ChevronDown, Info } from 'lucide-react';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 text-[13px] font-semibold leading-tight text-center rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors sm:whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[40px] sm:min-h-[42px]';

export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 sm:py-2.5 text-[12.5px] sm:text-[13px] font-medium leading-tight text-center rounded-lg border border-line-strong bg-surface text-ink hover:bg-surface-subtle transition-colors sm:whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[40px] sm:min-h-[42px]';

export const BTN_GHOST =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 text-[13px] font-medium rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] sm:min-h-[40px]';

export function PageHeader(props: {
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  rightSlot?: ReactNode;
  compact?: boolean;
}) {
  const { title, subtitle, meta, rightSlot, compact = false } = props;
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 ${
        compact ? 'pb-2 sm:pb-3 border-b border-line' : 'pb-0.5 sm:pb-1'
      }`}
    >
      <div className="space-y-0.5 sm:space-y-1 min-w-0">
        <h1 className="text-[19px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-ink text-balance">
          {title}
        </h1>
        {subtitle ? (
          <p className="text-[12.5px] sm:text-[14px] text-ink-secondary leading-[1.4] sm:leading-[1.5] max-w-[65ch]">
            {subtitle}
          </p>
        ) : null}
        {meta ? (
          <div className="text-[11.5px] sm:text-[12px] text-ink-muted flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 pt-0.5">
            {meta}
          </div>
        ) : null}
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
}

export function KpiStrip(props: {
  items: {
    label: string;
    value: string;
    sublabel?: string;
    tone?: 'default' | 'accent' | 'positive' | 'warning' | 'danger';
  }[];
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 border border-line rounded-xl bg-surface overflow-hidden divide-x divide-y lg:divide-y-0 divide-line">
      {props.items.map((item, idx) => {
        const valueColor =
          item.tone === 'accent' || item.tone === 'positive'
            ? 'text-accent'
            : item.tone === 'danger'
              ? 'text-danger'
              : item.tone === 'warning'
                ? 'text-warning'
                : 'text-ink';
        return (
          <div
            key={`${item.label}-${idx}`}
            className="px-3 py-2.5 sm:px-5 sm:py-4 flex flex-col justify-between gap-0.5 sm:gap-1 min-w-0"
          >
            <div className="text-[11.5px] sm:text-[12px] font-medium text-ink-muted truncate">{item.label}</div>
            <div
              className={`text-[16px] sm:text-[20px] font-semibold tracking-[-0.02em] tabular-nums leading-tight ${valueColor}`}
            >
              {item.value}
            </div>
            {item.sublabel ? (
              <div className="text-[11px] sm:text-[12px] text-ink-muted leading-tight sm:leading-snug truncate">
                {item.sublabel}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function NoticeBanner(props: {
  tone: 'warning' | 'danger' | 'positive' | 'neutral';
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  const { tone, title, children, action } = props;
  const styles =
    tone === 'danger'
      ? 'bg-danger-soft border-danger-line text-danger'
      : tone === 'warning'
        ? 'bg-warning-soft border-warning-line text-warning'
        : tone === 'positive'
          ? 'bg-positive-soft border-positive-line text-positive'
          : 'bg-surface-subtle border-line text-ink-secondary';
  return (
    <div
      className={`px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 ${styles}`}
    >
      <div className="space-y-0.5 min-w-0">
        {title ? <div className="text-[12.5px] sm:text-[13px] font-semibold leading-snug">{title}</div> : null}
        <div className="text-[12px] sm:text-[13px] leading-[1.4] sm:leading-[1.45] text-ink-secondary">
          {children}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function ExpandableNote(props: {
  label: string;
  children: ReactNode;
  variant?: 'card' | 'inline';
  defaultOpen?: boolean;
}) {
  const { label, children, variant = 'card', defaultOpen = false } = props;
  const [open, setOpen] = useState(defaultOpen);

  if (variant === 'inline') {
    return (
      <div className="pt-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer py-1"
        >
          <Info className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.75} />
          <span>{label}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
            strokeWidth={1.75}
          />
        </button>
        {open ? (
          <div className="mt-1.5 text-[12px] text-ink-secondary leading-[1.45] space-y-1.5">
            {children}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="bg-surface-subtle/70 border border-line rounded-xl overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2 text-left text-[12px] sm:text-[12.5px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Info className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.75} />
          <span className="truncate">{label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.75}
        />
      </button>
      {open ? (
        <div className="px-3.5 pb-3 pt-0.5 sm:px-4 sm:pb-3.5 text-[12px] text-ink-secondary leading-[1.5] border-t border-line/70 space-y-1.5">
          {children}
        </div>
      ) : null}
    </div>
  );
}

