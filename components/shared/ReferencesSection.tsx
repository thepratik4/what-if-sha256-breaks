'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  EPISTEMIC_LEGEND,
  RESEARCH_REFERENCES,
} from '@/data/research/references';
import { SectionHeader } from '@/components/shared/SectionHeader';
import type { EpistemicCategory } from '@/types/simulation';

export function ReferencesSection() {
  const [filter, setFilter] = useState<'all' | EpistemicCategory>('all');

  const visibleRefs =
    filter === 'all'
      ? RESEARCH_REFERENCES
      : RESEARCH_REFERENCES.filter((r) => r.category === filter);

  return (
    <section id="references" className="py-20 sm:py-24 bg-[#05070A]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-12">
        <SectionHeader
          chapter="CHAPTER 08"
          title="Research, Standards & Primary Sources"
          subtitle="Authoritative specifications, peer-reviewed papers, and archival links—explicitly classified to separate established cryptographic facts from theoretical models and hypothetical simulations."
        />

        {/* Epistemic Classification Legend */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {EPISTEMIC_LEGEND.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-md bg-[#0C1017] border border-white/[0.08] space-y-1.5"
            >
              <div className="font-mono text-[11px] font-semibold text-[#2F81F7]">
                {item.label}
              </div>
              <p className="text-xs text-[#8B949E] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                : 'bg-[#0C1017] border-white/[0.1] text-[#9BA7B4] hover:text-white'
            }`}
          >
            All Sources ({RESEARCH_REFERENCES.length})
          </button>
          {EPISTEMIC_LEGEND.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
                filter === cat.id
                  ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                  : 'bg-[#0C1017] border-white/[0.1] text-[#9BA7B4] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Clickable Sources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleRefs.map((ref) => {
            const isInternal = ref.url.startsWith('#');
            return (
              <article
                key={ref.id}
                className="flex flex-col justify-between bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono text-[#8B949E]">
                    <span className="text-[#2F81F7]">{ref.categoryLabel}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{ref.year}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F0F6FC] leading-snug">
                    {ref.title}
                  </h3>
                  <div className="text-xs font-mono text-[#7D8590]">{ref.author}</div>
                  <p className="text-sm text-[#9BA7B4] leading-relaxed">
                    {ref.summary}
                  </p>
                  <p className="text-xs text-[#7D8590] leading-relaxed">
                    {ref.citationNote}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06]">
                  <a
                    href={ref.url}
                    target={isInternal ? undefined : '_blank'}
                    rel={isInternal ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2F81F7] hover:underline"
                  >
                    <span>{isInternal ? 'View Simulation Section' : 'Open Primary Source'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Documentary Closing Realization */}
        <footer className="pt-14 border-t border-white/[0.08] text-center max-w-3xl mx-auto space-y-5">
          <div className="text-xs font-mono tracking-wider text-[#7D8590]">
            CLOSING THESIS
          </div>
          <blockquote className="text-2xl sm:text-3xl font-display font-semibold text-[#F0F6FC] leading-snug">
            &quot;Cryptography is not immortal. It is an evolving foundation of digital trust.&quot;
          </blockquote>
          <p className="text-sm text-[#9BA7B4] leading-relaxed">
            SHA-256 remains unbroken today. Building resilient systems is not about fearing an imminent collapse—it is about understanding how cryptographic primitives are constructed, rigorously stress-tested, and gracefully upgraded before trust fails.
          </p>
          <div className="pt-4 text-xs font-mono text-[#6E7681]">
            WHAT IF SHA-256 BREAKS? · Interactive Educational Cybersecurity Documentary · All Cryptographic Computations Run Locally in Browser
          </div>
        </footer>
      </div>
    </section>
  );
}
