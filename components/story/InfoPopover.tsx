'use client';

import { motion, AnimatePresence } from 'motion/react';
import { X, Info } from 'lucide-react';
import type { StoryChapter } from '@/lib/story/chapters';

interface InfoPopoverProps {
  open: boolean;
  chapter: StoryChapter;
  onClose: () => void;
}

export function InfoPopover({ open, chapter, onClose }: InfoPopoverProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-label={`Technical details for ${chapter.title}`}
          data-testid="info-popover"
          className="fixed top-16 right-4 sm:right-6 z-50 w-[min(420px,calc(100vw-2rem))] rounded-lg border border-white/[0.14] bg-[#0B1018]/98 shadow-2xl p-5 space-y-3.5"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#2F81F7]">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  SCENE {chapter.number} · {chapter.epistemicLabel.toUpperCase()}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#F0F6FC]">
                {chapter.infoHeading}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close technical info"
              className="p-1.5 text-[#8B949E] hover:text-[#F0F6FC] rounded border border-transparent hover:border-white/[0.12] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <ul className="space-y-2.5 text-xs text-[#C9D1D9] leading-relaxed">
            {chapter.infoPoints.map((point) => (
              <li key={point} className="flex gap-2">
                <span className="text-[#2F81F7] font-mono shrink-0">›</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
