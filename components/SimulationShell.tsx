'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CinematicIntro } from '@/components/landing/CinematicIntro';
import { OverviewSection } from '@/components/landing/OverviewSection';
import { Navbar, NAV_ITEMS } from '@/components/shared/Navbar';
import { Sha256LabSection } from '@/components/sha256-lab/Sha256LabSection';
import { AttackLabSection } from '@/components/attack-simulator/AttackLabSection';
import { PasswordLabSection } from '@/components/password-lab/PasswordLabSection';
import { BitcoinSimulatorSection } from '@/components/bitcoin-simulator/BitcoinSimulatorSection';
import { SatoshiHistorySection } from '@/components/satoshi-history/SatoshiHistorySection';
import { RecoveryLabSection } from '@/components/recovery-lab/RecoveryLabSection';
import { DecisionSimulatorSection } from '@/components/decision-simulator/DecisionSimulatorSection';
import { ReferencesSection } from '@/components/shared/ReferencesSection';
import type { SecurityState } from '@/types/simulation';

interface SimulationShellProps {
  initialAutostart?: boolean;
}

export function SimulationShell({
  initialAutostart = false,
}: SimulationShellProps) {
  const [showIntro, setShowIntro] = useState(!initialAutostart);
  const [activeSection, setActiveSection] = useState('overview');
  const [simulationStatus, setSimulationStatus] = useState('COMPROMISED (CRISIS)');
  const [statusLevel, setStatusLevel] = useState<SecurityState>('compromised');

  // Track visible chapter section for active navbar underline
  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleStatusChange = useCallback((status: string, level: SecurityState) => {
    setSimulationStatus(status);
    setStatusLevel(level);
  }, []);

  return (
    <div
      data-simulation-state={showIntro ? 'intro' : 'active'}
      className="min-h-screen bg-[#05070A] text-[#E6EDF3]"
    >
      <AnimatePresence>
        {showIntro && <CinematicIntro onEnter={() => setShowIntro(false)} />}
      </AnimatePresence>

      <Navbar
        activeSection={activeSection}
        simulationStatus={simulationStatus}
        statusLevel={statusLevel}
        onReplayIntro={() => setShowIntro(true)}
      />

      <main>
        <OverviewSection />
        <Sha256LabSection />
        <AttackLabSection />
        <PasswordLabSection />
        <BitcoinSimulatorSection />
        <SatoshiHistorySection />
        <RecoveryLabSection />
        <DecisionSimulatorSection onStatusChange={handleStatusChange} />
        <ReferencesSection />
      </main>
    </div>
  );
}
