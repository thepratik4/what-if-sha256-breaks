'use client';

import { useState } from 'react';
import { Menu, X, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import type { SecurityState } from '@/types/simulation';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'OVERVIEW', href: '#overview' },
  { id: 'sha256-lab', label: 'SHA-256 LAB', href: '#sha256-lab' },
  { id: 'attacks', label: 'ATTACKS', href: '#attacks' },
  { id: 'passwords', label: 'PASSWORDS', href: '#passwords' },
  { id: 'bitcoin', label: 'BITCOIN', href: '#bitcoin' },
  { id: 'satoshi', label: 'SATOSHI', href: '#satoshi' },
  { id: 'solutions', label: 'SOLUTIONS', href: '#solutions' },
];

interface NavbarProps {
  activeSection: string;
  simulationStatus: string;
  statusLevel: SecurityState;
  onReplayIntro: () => void;
}

export function Navbar({
  activeSection,
  simulationStatus,
  statusLevel,
  onReplayIntro,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const StatusIcon =
    statusLevel === 'secure'
      ? ShieldCheck
      : statusLevel === 'warning'
        ? AlertTriangle
        : ShieldAlert;

  const statusColor =
    statusLevel === 'secure'
      ? 'text-[#3FB950]'
      : statusLevel === 'warning'
        ? 'text-[#D29922]'
        : 'text-[#F85149]';

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#05070A]/95 backdrop-blur-md">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a
          href="#overview"
          className="font-display font-semibold text-sm sm:text-base tracking-tight text-[#F0F6FC] whitespace-nowrap shrink-0"
        >
          SHA-256 BREAKS
        </a>

        <nav
          aria-label="Primary chapters"
          className="hidden lg:flex items-center gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`text-xs font-mono tracking-wide transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                  isActive
                    ? 'text-[#F0F6FC] border-[#2F81F7]'
                    : 'text-[#8B949E] border-transparent hover:text-[#E6EDF3]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <a
            href="#decision-simulator"
            data-testid="persistent-sim-status"
            className="hidden sm:flex items-center gap-2 text-xs font-mono whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            title="Jump to Interactive Disaster Decision Simulator"
          >
            <StatusIcon className={`w-3.5 h-3.5 shrink-0 ${statusColor}`} aria-hidden="true" />
            <span className="text-[#7D8590]">SIM:</span>
            <span className={`${statusColor} max-w-[175px] truncate`}>
              {simulationStatus}
            </span>
          </a>

          <button
            type="button"
            onClick={onReplayIntro}
            className="hidden xl:inline-flex items-center px-3 py-1.5 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
          >
            Replay Intro
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#C9D1D9] hover:text-white border border-white/[0.1] rounded"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#090D14] px-4 py-4 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06] text-xs font-mono">
            <StatusIcon className={`w-4 h-4 shrink-0 ${statusColor}`} aria-hidden="true" />
            <span className="text-[#7D8590]">SIM STATUS:</span>
            <span className={statusColor}>{simulationStatus}</span>
          </div>
          <nav aria-label="Mobile chapters" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 text-xs font-mono rounded border transition-colors ${
                  activeSection === item.id
                    ? 'border-[#2F81F7]/50 bg-[#2F81F7]/10 text-[#F0F6FC]'
                    : 'border-white/[0.06] text-[#9BA7B4] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#decision-simulator"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 text-xs font-mono rounded border border-white/[0.06] text-[#9BA7B4] hover:text-white"
            >
              DECISION SIM
            </a>
            <a
              href="#references"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 text-xs font-mono rounded border border-white/[0.06] text-[#9BA7B4] hover:text-white"
            >
              REFERENCES
            </a>
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onReplayIntro();
            }}
            className="w-full py-2.5 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05]"
          >
            Replay Cinematic Intro
          </button>
        </div>
      )}
    </header>
  );
}
