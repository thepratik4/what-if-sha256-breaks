'use client';

import type { SecurityState } from '@/types/simulation';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';

interface StatusLabelProps {
  state: SecurityState;
  label: string;
  compact?: boolean;
  wrap?: boolean;
}

const STATE_STYLES: Record<
  SecurityState,
  { text: string; border: string; bg: string }
> = {
  secure: {
    text: 'text-[#3FB950]',
    border: 'border-[#3FB950]/30',
    bg: 'bg-[#3FB950]/10',
  },
  warning: {
    text: 'text-[#D29922]',
    border: 'border-[#D29922]/30',
    bg: 'bg-[#D29922]/10',
  },
  compromised: {
    text: 'text-[#F85149]',
    border: 'border-[#F85149]/30',
    bg: 'bg-[#F85149]/10',
  },
};

export function StatusLabel({
  state,
  label,
  compact = false,
  wrap = false,
}: StatusLabelProps) {
  const styles = STATE_STYLES[state];
  const Icon =
    state === 'secure'
      ? ShieldCheck
      : state === 'warning'
        ? AlertTriangle
        : ShieldAlert;

  return (
    <span
      className={`inline-flex items-start gap-1.5 font-mono ${
        wrap ? 'whitespace-normal leading-tight' : 'whitespace-nowrap shrink-0 items-center'
      } ${compact ? 'text-[10.5px]' : 'text-xs'} ${styles.text}`}
    >
      <Icon
        className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 ${wrap ? 'mt-0.5' : ''}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

export function StatusBanner({
  state,
  label,
  detail,
}: {
  state: SecurityState;
  label: string;
  detail?: string;
}) {
  const styles = STATE_STYLES[state];
  const Icon =
    state === 'secure'
      ? ShieldCheck
      : state === 'warning'
        ? AlertTriangle
        : ShieldAlert;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-md border ${styles.border} ${styles.bg}`}
    >
      <div className={`flex items-center gap-2 font-mono text-xs font-medium ${styles.text}`}>
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </div>
      {detail && <p className="text-xs text-[#9BA7B4]">{detail}</p>}
    </div>
  );
}
