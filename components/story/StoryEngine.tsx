'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FastForward,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  STORY_CHAPTERS,
  TOTAL_CHAPTERS,
  clampChapterIndex,
  isEditableTarget,
  nextChapterIndex,
  prevChapterIndex,
} from '@/lib/story/chapters';
import { InfoPopover } from '@/components/story/InfoPopover';
import { SourcesDrawer } from '@/components/story/SourcesDrawer';
import { Screen01DigitalWorld } from '@/components/story/scenes/Screen01DigitalWorld';
import { Screen02InvisibleFoundation } from '@/components/story/scenes/Screen02InvisibleFoundation';
import { Screen03AvalancheEffect } from '@/components/story/scenes/Screen03AvalancheEffect';
import { Screen04TheBreak } from '@/components/story/scenes/Screen04TheBreak';
import { Screen05YourPasswords } from '@/components/story/scenes/Screen05YourPasswords';
import { Screen06BitcoinUnderAttack } from '@/components/story/scenes/Screen06BitcoinUnderAttack';
import { Screen07SatoshiRecovery } from '@/components/story/scenes/Screen07SatoshiRecovery';
import { Screen08TheFuture } from '@/components/story/scenes/Screen08TheFuture';

interface StoryEngineProps {
  initialIndex: number;
  initialSkipAnimation: boolean;
}

export function StoryEngine({
  initialIndex,
  initialSkipAnimation,
}: StoryEngineProps) {
  const [chapterIndex, setChapterIndex] = useState(() =>
    clampChapterIndex(initialIndex),
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [skipAnimation, setSkipAnimation] = useState(initialSkipAnimation);
  const [animKey, setAnimKey] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const wheelCooldownRef = useRef<number>(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const chapter = STORY_CHAPTERS[chapterIndex];
  const isFirst = chapterIndex === 0;
  const isLast = chapterIndex === TOTAL_CHAPTERS - 1;

  const goToChapter = useCallback((targetIndex: number) => {
    const clamped = clampChapterIndex(targetIndex);
    setChapterIndex((prev) => {
      if (clamped === prev) return prev;
      setDirection(clamped > prev ? 1 : -1);
      return clamped;
    });
    setInfoOpen(false);
  }, []);

  const handleNext = useCallback(() => {
    setChapterIndex((prev) => {
      const next = nextChapterIndex(prev);
      if (next !== prev) setDirection(1);
      return next;
    });
    setInfoOpen(false);
  }, []);

  const handlePrev = useCallback(() => {
    setChapterIndex((prev) => {
      const next = prevChapterIndex(prev);
      if (next !== prev) setDirection(-1);
      return next;
    });
    setInfoOpen(false);
  }, []);

  const handleReplayScene = useCallback(() => {
    setSkipAnimation(false);
    setAnimKey((k) => k + 1);
  }, []);

  const handleReplayExperience = useCallback(() => {
    setSkipAnimation(false);
    setDirection(-1);
    setChapterIndex(0);
    setAnimKey((k) => k + 1);
    setInfoOpen(false);
  }, []);

  // Quietly sync ?screen=1..8 in URL without adding history spam
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('screen', String(chapterIndex + 1));
    window.history.replaceState({}, '', url.toString());
  }, [chapterIndex]);

  // Keyboard navigation: ArrowRight / Space (next), ArrowLeft (prev), Escape (close drawers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoOpen(false);
        setSourcesOpen(false);
        return;
      }
      if (sourcesOpen) return;

      const target = e.target as HTMLElement | null;
      if (isEditableTarget(target?.tagName, target?.isContentEditable)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.code === 'Space' || e.key === ' ') {
        const tag = target?.tagName?.toUpperCase();
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, sourcesOpen]);

  // Optional debounced scroll-wheel navigation between scenes (desktop viewport)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (sourcesOpen || infoOpen) return;
      if (Math.abs(e.deltaY) < 42) return;

      // Respect native vertical scroll on compact viewports if stage overflows
      const stage = stageRef.current;
      if (stage && stage.scrollHeight > stage.clientHeight + 8) {
        const atTop = stage.scrollTop <= 2;
        const atBottom =
          stage.scrollTop + stage.clientHeight >= stage.scrollHeight - 2;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
          return;
        }
      }

      const now = Date.now();
      if (now - wheelCooldownRef.current < 750) return;
      wheelCooldownRef.current = now;

      if (e.deltaY > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [handleNext, handlePrev, infoOpen, sourcesOpen]);

  const renderScene = () => {
    switch (chapterIndex) {
      case 0:
        return (
          <Screen01DigitalWorld
            onEnter={handleNext}
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 1:
        return (
          <Screen02InvisibleFoundation
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 2:
        return (
          <Screen03AvalancheEffect
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 3:
        return (
          <Screen04TheBreak
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 4:
        return (
          <Screen05YourPasswords
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 5:
        return (
          <Screen06BitcoinUnderAttack
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 6:
        return (
          <Screen07SatoshiRecovery
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
      case 7:
      default:
        return (
          <Screen08TheFuture
            onReplay={handleReplayExperience}
            skipAnimation={skipAnimation}
            animKey={animKey}
          />
        );
    }
  };

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-[#05070A] text-[#F0F6FC] select-none">
      {/* Top Minimal Persistent HUD Header */}
      <header className="relative z-40 h-14 shrink-0 px-4 sm:px-6 border-b border-white/[0.08] bg-[#05070A]/96 flex items-center justify-between gap-4">
        {/* Persistent Progress Indicator: 01 ━━━━━ 08 + Chapter Title */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div
            data-testid="chapter-progress-indicator"
            className="flex items-center gap-2 font-mono text-xs shrink-0"
          >
            <span className="text-[#F0F6FC] font-semibold tabular-nums">
              {chapter.number}
            </span>

            {/* Interactive 8-segment cinematic progress track */}
            <nav
              aria-label="Chapter progress"
              className="flex items-center gap-1"
            >
              {STORY_CHAPTERS.map((ch) => {
                const isActive = ch.index === chapterIndex;
                const isCompleted = ch.index < chapterIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => goToChapter(ch.index)}
                    aria-label={`Jump to chapter ${ch.number}: ${ch.title}`}
                    aria-current={isActive ? 'step' : undefined}
                    className="py-2 px-0.5 cursor-pointer group focus-visible:outline-1 focus-visible:outline-[#2F81F7]"
                  >
                    <span
                      className={`block h-[3px] rounded-full transition-all ${
                        isActive
                          ? 'w-6 sm:w-8 bg-[#2F81F7]'
                          : isCompleted
                            ? 'w-3 sm:w-4 bg-[#E6EDF3]/65 group-hover:bg-white'
                            : 'w-2.5 sm:w-3.5 bg-white/[0.18] group-hover:bg-white/45'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            <span className="text-[#7D8590] tabular-nums">
              0{TOTAL_CHAPTERS}
            </span>
          </div>

          <span
            className="hidden md:inline-block h-3.5 w-px bg-white/[0.14] shrink-0"
            aria-hidden="true"
          />

          <div
            data-testid="chapter-title"
            className="hidden md:block font-mono text-xs tracking-[0.14em] text-[#C9D1D9] truncate"
          >
            {chapter.title}
          </div>
        </div>

        {/* Right Controls: Contextual INFO + Primary SOURCES */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSourcesOpen(false);
              setInfoOpen((o) => !o);
            }}
            aria-expanded={infoOpen}
            aria-label="Toggle chapter technical info"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-mono text-xs transition-colors cursor-pointer whitespace-nowrap ${
              infoOpen
                ? 'bg-[#2F81F7]/20 border-[#2F81F7] text-[#F0F6FC]'
                : 'bg-[#0B1018] border-white/[0.12] text-[#C9D1D9] hover:border-white/[0.28] hover:text-white'
            }`}
          >
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>INFO</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setInfoOpen(false);
              setSourcesOpen(true);
            }}
            aria-label="Open primary research sources"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/[0.12] bg-[#0B1018] text-[#C9D1D9] hover:border-white/[0.28] hover:text-white font-mono text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>SOURCES</span>
          </button>
        </div>
      </header>

      {/* Main Full-Screen Presentation Stage (One Screen at a Time) */}
      <main
        ref={stageRef}
        data-testid="story-stage"
        data-chapter-index={chapterIndex}
        data-chapter-id={chapter.id}
        className="relative flex-1 min-h-0 w-full overflow-y-auto lg:overflow-hidden select-text"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={chapter.id}
            aria-label={`Chapter ${chapter.number}: ${chapter.title}`}
            initial={
              skipAnimation
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: direction * 28 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              skipAnimation
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -28 }
            }
            transition={{ duration: skipAnimation ? 0.12 : 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full min-h-[540px]"
          >
            {renderScene()}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Bottom Minimal Navigation & Playback Control Bar */}
      <footer className="relative z-40 h-14 shrink-0 px-4 sm:px-6 border-t border-white/[0.08] bg-[#05070A]/96 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isFirst}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-white/[0.12] bg-[#0B1018] text-[#E6EDF3] hover:border-white/[0.28] disabled:opacity-35 disabled:cursor-not-allowed font-mono text-xs transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>PREVIOUS</span>
        </button>

        {/* Center Playback Controls: REPLAY & SKIP ANIMATION */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplayScene}
            aria-label="Replay current scene animation"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-white/[0.1] bg-[#0B1018] text-[#9BA7B4] hover:text-[#F0F6FC] hover:border-white/[0.25] font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">REPLAY</span>
          </button>

          <button
            type="button"
            onClick={() => setSkipAnimation((s) => !s)}
            aria-pressed={skipAnimation}
            aria-label="Toggle skip animation mode"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded border font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
              skipAnimation
                ? 'bg-[#2F81F7]/20 border-[#2F81F7] text-[#F0F6FC]'
                : 'bg-[#0B1018] border-white/[0.1] text-[#9BA7B4] hover:text-[#F0F6FC] hover:border-white/[0.25]'
            }`}
          >
            <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">SKIP ANIMATION</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={isLast}
          className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[#2F81F7] bg-[#2F81F7] hover:bg-[#388BFD] text-[#F0F6FC] disabled:opacity-35 disabled:bg-[#0B1018] disabled:border-white/[0.12] disabled:cursor-not-allowed font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>NEXT</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </footer>

      {/* Contextual Technical Info Popover & Sources Slide-Over Drawer */}
      <InfoPopover
        open={infoOpen}
        chapter={chapter}
        onClose={() => setInfoOpen(false)}
      />
      <SourcesDrawer
        open={sourcesOpen}
        onClose={() => setSourcesOpen(false)}
      />
    </div>
  );
}
