'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, BookOpen } from 'lucide-react';
import {
  EPISTEMIC_LEGEND,
  RESEARCH_REFERENCES,
} from '@/data/research/references';
import type { EpistemicCategory } from '@/types/simulation';

interface SourcesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SourcesDrawer({ open, onClose }: SourcesDrawerProps) {
  const [filter, setFilter] = useState<'all' | EpistemicCategory>('all');

  const items =
    filter === 'all'
      ? RESEARCH_REFERENCES
      : RESEARCH_REFERENCES.filter((r) => r.category === filter);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-black/70"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Research references and primary sources"
            data-testid="sources-drawer"
            className="fixed top-0 right-0 bottom-0 z-50 w-[min(520px,100vw)] bg-[#090D14] border-l border-white/[0.12] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2F81F7]" aria-hidden="true" />
                <h2 className="text-sm font-mono font-semibold text-[#F0F6FC] tracking-wide">
                  PRIMARY SOURCES & STANDARDS
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sources drawer"
                className="p-2 text-[#8B949E] hover:text-white border border-white/[0.1] rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-white/[0.06] flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded border cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                    : 'bg-[#05070A] border-white/[0.1] text-[#9BA7B4] hover:text-white'
                }`}
              >
                All ({RESEARCH_REFERENCES.length})
              </button>
              {EPISTEMIC_LEGEND.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`px-2.5 py-1 text-[11px] font-mono rounded border cursor-pointer ${
                    filter === cat.id
                      ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                      : 'bg-[#05070A] border-white/[0.1] text-[#9BA7B4] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.map((ref) => {
                const isExternal = ref.url.startsWith('http');
                return (
                  <article
                    key={ref.id}
                    className="p-4 rounded-md bg-[#05070A] border border-white/[0.08] space-y-2"
                  >
                    <div className="text-[11px] font-mono text-[#7D8590]">
                      <span className="text-[#2F81F7]">{ref.categoryLabel}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{ref.year}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#F0F6FC] leading-snug">
                      {ref.title}
                    </h3>
                    <div className="text-[11px] font-mono text-[#8B949E]">
                      {ref.author}
                    </div>
                    <p className="text-xs text-[#9BA7B4] leading-relaxed">
                      {ref.summary}
                    </p>
                    {isExternal && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 pt-1 text-xs font-mono text-[#2F81F7] hover:underline"
                      >
                        <span>Open Source</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
