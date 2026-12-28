import type { ReactNode } from 'react';
import { formatINRNumber } from '../engine/format';

export function CurrencyField(props: {
  id: string;
  label: string;
  helper?: string;
  value: number | null;
  onChange: (val: number | null) => void;
  error?: string;
  required?: boolean;
  optionalNote?: string;
  placeholder?: string;
}) {
  const { id, label, helper, value, onChange, error, required, optionalNote, placeholder } = props;

  return (
    <div className="space-y-0.5 sm:space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-[12.5px] sm:text-[13px] font-medium text-ink">
          {label}
          {required ? <span className="text-danger ml-0.5">*</span> : null}
        </label>
        {optionalNote ? <span className="text-[11px] text-ink-muted">{optionalNote}</span> : null}
      </div>
      <div
        className={`flex items-center rounded-lg border bg-surface transition-colors ${
          error
            ? 'border-danger focus-within:border-danger focus-within:ring-1 focus-within:ring-danger/20'
            : 'border-line-strong hover:border-ink-muted/60 focus-within:border-accent-vivid focus-within:ring-1 focus-within:ring-accent-vivid/25'
        }`}
      >
        <span
          aria-hidden="true"
          className="pl-3 pr-1.5 text-[14px] font-medium text-ink-muted select-none"
        >
          ₹
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={value === null ? '' : String(value)}
          placeholder={placeholder ?? '0'}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9.]/g, '');
            if (raw === '') {
              onChange(null);
              return;
            }
            const parsed = Number(raw);
            if (Number.isFinite(parsed) && parsed >= 0) {
              onChange(parsed);
            }
          }}
          className="w-full py-1.5 sm:py-2 pr-2 sm:pr-3 text-[14px] font-medium tabular-nums text-ink bg-transparent focus:outline-none min-h-[38px] sm:min-h-[42px]"
        />
        {value !== null && value > 0 ? (
          <span className="pr-2.5 sm:pr-3 text-[11px] font-medium text-ink-muted tabular-nums whitespace-nowrap shrink-0">
            ₹{formatINRNumber(value)}
          </span>
        ) : null}
      </div>
      {helper ? <p className="text-[11.5px] sm:text-[12px] text-ink-muted leading-tight sm:leading-snug">{helper}</p> : null}
      {error ? (
        <p role="alert" className="text-[12px] text-danger font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField(props: {
  id: string;
  label: string;
  helper?: string;
  value: string;
  onChange: (val: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
}) {
  const { id, label, helper, value, onChange, error, required, placeholder } = props;
  return (
    <div className="space-y-0.5 sm:space-y-1">
      <label htmlFor={id} className="block text-[12.5px] sm:text-[13px] font-medium text-ink">
        {label}
        {required ? <span className="text-danger ml-0.5">*</span> : null}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-3 py-1.5 sm:py-2 text-[14px] text-ink bg-surface min-h-[38px] sm:min-h-[42px] transition-colors focus:outline-none ${
          error
            ? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger/20'
            : 'border-line-strong hover:border-ink-muted/60 focus:border-accent-vivid focus:ring-1 focus:ring-accent-vivid/25'
        }`}
      />
      {helper ? <p className="text-[11.5px] sm:text-[12px] text-ink-muted leading-tight sm:leading-snug">{helper}</p> : null}
      {error ? (
        <p role="alert" className="text-[12px] text-danger font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function OptionCard(props: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  rightLabel?: string;
  disabled?: boolean;
  name?: string;
  icon?: ReactNode;
}) {
  const { selected, onClick, title, description, rightLabel, disabled, icon } = props;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full h-full text-left rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-3 transition-colors min-h-[40px] sm:min-h-[44px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        selected
          ? 'border-accent bg-accent-soft text-ink'
          : 'border-line bg-surface hover:border-line-strong hover:bg-surface-subtle/50 text-ink'
      }`}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg inline-flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
              selected
                ? 'bg-surface border-accent-line text-accent'
                : 'bg-surface-subtle border-line text-ink-secondary'
            }`}
          >
            {icon}
          </span>
        ) : null}
        <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="text-[12.5px] sm:text-[13px] font-semibold text-ink leading-tight sm:leading-snug">{title}</div>
            {description ? (
              <div className="text-[11.5px] sm:text-[12px] text-ink-muted leading-tight sm:leading-snug">{description}</div>
            ) : null}
          </div>
          {rightLabel ? (
            <span className="text-[12px] font-medium tabular-nums text-ink-muted shrink-0">
              {rightLabel}
            </span>
          ) : null}
        </div>
      </div>
    </button>
  );
}

export function SectionRow(props: {
  label: string;
  value: ReactNode;
  sublabel?: string;
  highlight?: 'default' | 'accent' | 'danger' | 'warning' | 'positive';
}) {
  const colorClass =
    props.highlight === 'accent' || props.highlight === 'positive'
      ? 'text-accent'
      : props.highlight === 'danger'
        ? 'text-danger'
        : props.highlight === 'warning'
          ? 'text-warning'
          : 'text-ink';
  return (
    <div className="flex items-baseline justify-between gap-3 sm:gap-4 py-1.5 sm:py-2.5 border-b border-line last:border-b-0">
      <div className="min-w-0">
        <div className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-snug">{props.label}</div>
        {props.sublabel ? (
          <div className="text-[11px] text-ink-muted mt-0.5 leading-tight sm:leading-snug">{props.sublabel}</div>
        ) : null}
      </div>
      <div
        className={`text-[13px] sm:text-[14px] tabular-nums font-semibold text-right shrink-0 ${colorClass}`}
      >
        {props.value}
      </div>
    </div>
  );
}
