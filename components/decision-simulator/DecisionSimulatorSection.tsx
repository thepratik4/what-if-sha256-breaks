'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  DECISION_STEPS,
  evaluateDecisionState,
} from '@/lib/simulations/decisions';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusLabel } from '@/components/shared/StatusBadge';
import type { SecurityState } from '@/types/simulation';

interface DecisionSimulatorSectionProps {
  onStatusChange?: (status: string, level: SecurityState) => void;
}

function barColor(value: number): string {
  if (value >= 75) return 'bg-[#3FB950]';
  if (value >= 50) return 'bg-[#D29922]';
  return 'bg-[#F85149]';
}

export function DecisionSimulatorSection({
  onStatusChange,
}: DecisionSimulatorSectionProps) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const result = useMemo(() => evaluateDecisionState(choices), [choices]);
  const currentStep = DECISION_STEPS[activeStepIdx];

  useEffect(() => {
    if (!onStatusChange) return;
    if (result.completedCount === 0) {
      onStatusChange('COMPROMISED (CRISIS)', 'compromised');
    } else if (result.ending) {
      const shortMap = {
        ENDING_A: 'RECOVERED (ENDING A)',
        ENDING_B: 'FRAGMENTED (ENDING B)',
        ENDING_C: 'VULNERABLE (ENDING C)',
        ENDING_D: 'NEW FOUNDATION (D)',
      } as const;
      onStatusChange(shortMap[result.ending.id], result.ending.statusLevel);
    } else {
      onStatusChange(
        `MIGRATING (${result.completedCount}/${result.totalSteps})`,
        result.statusLevel,
      );
    }
  }, [
    onStatusChange,
    result.completedCount,
    result.totalSteps,
    result.statusLevel,
    result.ending,
  ]);

  const handleSelectOption = (stepId: string, optionId: string) => {
    setChoices((prev) => ({ ...prev, [stepId]: optionId }));
    if (activeStepIdx < DECISION_STEPS.length - 1) {
      setActiveStepIdx((idx) => idx + 1);
    }
  };

  const handleReset = () => {
    setChoices({});
    setActiveStepIdx(0);
  };

  return (
    <section
      id="decision-simulator"
      className="py-20 sm:py-24 border-b border-white/[0.08]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-8">
        <SectionHeader
          chapter="CHAPTER 07"
          title="Interactive Disaster Decision Simulator"
          subtitle="Step into the role of Chief Cryptographic Security Architect during a hypothetical SHA-256 collapse. Make seven strategic decisions and watch global network security, adoption, and consensus respond in real time."
          epistemicNote="Hypothetical Simulation Model · 7 Decisions · 4 Possible Endings"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Strategic Decision Console */}
          <div className="lg:col-span-7 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            {/* Step Progress Pills (Functional Navigation Buttons) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Decision steps">
                {DECISION_STEPS.map((step, idx) => {
                  const answered = Boolean(choices[step.id]);
                  const isCurrent = idx === activeStepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      aria-label={`Decision ${step.index}: ${step.category}`}
                      className={`px-2.5 py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                          : answered
                            ? 'bg-[#3FB950]/10 border-[#3FB950]/40 text-[#3FB950]'
                            : 'bg-[#05070A] border-white/[0.1] text-[#8B949E] hover:text-white'
                      }`}
                    >
                      0{step.index}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Active Decision Prompt */}
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#2F81F7]">
                  DECISION 0{currentStep.index} OF 0{DECISION_STEPS.length} ·{' '}
                  {currentStep.category.toUpperCase()}
                </div>
                <h3 className="text-xl font-semibold text-[#F0F6FC] leading-snug">
                  {currentStep.prompt}
                </h3>
                <p className="text-sm text-[#9BA7B4] leading-relaxed">
                  {currentStep.context}
                </p>
              </div>

              <div className="space-y-3">
                {currentStep.options.map((opt) => {
                  const selected = choices[currentStep.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentStep.id, opt.id)}
                      className={`w-full p-4 rounded-md border text-left transition-colors cursor-pointer space-y-1.5 ${
                        selected
                          ? 'bg-[#121926] border-[#2F81F7]'
                          : 'bg-[#05070A] border-white/[0.08] hover:border-white/[0.24]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#F0F6FC]">
                          {opt.label}
                        </span>
                        {selected && (
                          <span className="text-[11px] font-mono text-[#2F81F7]">
                            SELECTED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#C9D1D9] leading-relaxed">
                        {opt.description}
                      </p>
                      <div className="text-[11px] font-mono text-[#8B949E] pt-1">
                        Trade-off: {opt.tradeoffNote}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={activeStepIdx === 0}
                  onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-[#C9D1D9] border border-white/[0.1] rounded hover:bg-white/[0.05] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={activeStepIdx === DECISION_STEPS.length - 1}
                  onClick={() =>
                    setActiveStepIdx((i) => Math.min(DECISION_STEPS.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-[#C9D1D9] border border-white/[0.1] rounded hover:bg-white/[0.05] disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right: Live Simulated Network Dashboard */}
          <div className="lg:col-span-5 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div>
                <div className="text-[11px] font-mono text-[#7D8590]">
                  SIMULATED NETWORK DASHBOARD (HYPOTHETICAL)
                </div>
                <div
                  data-testid="decision-recovery-status"
                  className="mt-1 text-base font-semibold text-[#F0F6FC]"
                >
                  {result.recoveryStatus}
                </div>
              </div>
              <StatusLabel
                state={result.statusLevel}
                label={`${result.completedCount}/${result.totalSteps} DECISIONS`}
                compact
              />
            </div>

            {/* 4 Calibrated Telemetry Bars */}
            <div className="space-y-4 font-mono text-xs">
              {[
                { label: 'Network Security', value: result.networkSecurity },
                { label: 'User & Ecosystem Adoption', value: result.userAdoption },
                { label: 'Migration Progress', value: result.migrationProgress },
                { label: 'System Compatibility', value: result.systemCompatibility },
              ].map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#C9D1D9]">{metric.label}</span>
                    <span className="text-[#F0F6FC] font-semibold tabular-nums">
                      {metric.value}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-[#05070A] border border-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${barColor(metric.value)}`}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Hypothetical Outcome Panel (Surfaced immediately when all 7 decisions are complete) */}
            {result.ending && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                data-testid="decision-ending-card"
                data-ending={result.ending.id}
                className={`p-4 rounded-md border space-y-3 ${
                  result.ending.statusLevel === 'secure'
                    ? 'bg-[#3FB950]/8 border-[#3FB950]/40'
                    : result.ending.statusLevel === 'warning'
                      ? 'bg-[#D29922]/8 border-[#D29922]/40'
                      : 'bg-[#F85149]/8 border-[#F85149]/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#9BA7B4]">
                    {result.ending.subtitle.toUpperCase()}
                  </span>
                  <StatusLabel
                    state={result.ending.statusLevel}
                    label={result.ending.id.replace('_', ' ')}
                    compact
                  />
                </div>
                <h4 className="text-base font-semibold text-[#F0F6FC]">
                  {result.ending.title}
                </h4>
                <p className="text-xs text-[#C9D1D9] leading-relaxed">
                  {result.ending.summary}
                </p>
                <ul className="space-y-1 text-xs text-[#C9D1D9]">
                  {result.ending.keyTakeaways.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono bg-[#0C1017] border border-white/[0.16] hover:border-[#2F81F7] rounded text-[#F0F6FC] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Try Another Crisis Strategy</span>
                </button>
              </motion.div>
            )}

            {/* Remaining Vulnerabilities */}
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="text-xs font-mono text-[#8B949E]">
                REMAINING VULNERABILITIES ({result.remainingVulnerabilities.length})
              </div>
              {result.remainingVulnerabilities.length === 0 ? (
                <div className="p-3.5 rounded bg-[#3FB950]/10 border border-[#3FB950]/30 flex items-center gap-2 text-xs text-[#3FB950] font-mono">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All modeled critical SHA-256 vectors mitigated.</span>
                </div>
              ) : (
                <ul className="space-y-2">
                  {result.remainingVulnerabilities.map((vuln) => (
                    <li
                      key={vuln}
                      className="p-3 rounded bg-[#05070A] border border-[#F85149]/25 flex items-start gap-2 text-xs text-[#C9D1D9]"
                    >
                      {result.statusLevel === 'compromised' ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-[#F85149] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#D29922] shrink-0 mt-0.5" />
                      )}
                      <span>{vuln}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Hint to Complete */}
            {!result.ending && (
              <p className="text-xs text-[#7D8590] leading-relaxed">
                Complete all 7 architectural decisions to unlock one of four hypothetical endings: Coordinated Migration (A), Network Fragmentation (B), Incomplete Migration (C), or New Cryptographic Foundation (D).
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
