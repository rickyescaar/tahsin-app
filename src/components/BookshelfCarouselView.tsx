import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { IQRO_LEVELS } from '../data/iqroCurriculum';
import type { LearnerProfile } from '../types/iqro';
import {
  getLevelMissionStatus,
  getPreviousLevelRecommendation,
} from '../utils/iqroLogic';
import { playGameSfx } from '../utils/audioPlayer';

interface BookshelfCarouselViewProps {
  profile: LearnerProfile;
  initialLevel: number;
  weakItemsCount?: number;
  onOpenBook: (level: number) => void;
  onOpenWeakDrill?: () => void;
}

const VOLUME_COVER_STYLES: Record<
  number,
  {
    arabicNum: string;
    bg: string;
    spine: string;
    border: string;
    frame: string;
    titleText: string;
    subText: string;
    trackBg: string;
    fillBg: string;
    ctaBg: string;
    ctaText: string;
  }
> = {
  1: {
    arabicNum: '١',
    bg: 'bg-[#0D6E52]',
    spine: 'bg-[#094D39]',
    border: 'border-[#084533]',
    frame: 'border-[#E6D3A3]/60',
    titleText: 'text-white',
    subText: 'text-[#D1FAE5]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#F3DFAA]',
    ctaBg: 'bg-white hover:bg-[#F3FAF7]',
    ctaText: 'text-[#0D6E52]',
  },
  2: {
    arabicNum: '٢',
    bg: 'bg-[#125B50]',
    spine: 'bg-[#0B3F37]',
    border: 'border-[#09362F]',
    frame: 'border-[#E6D3A3]/60',
    titleText: 'text-white',
    subText: 'text-[#CCFBF1]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#F3DFAA]',
    ctaBg: 'bg-white hover:bg-[#F3FAF7]',
    ctaText: 'text-[#125B50]',
  },
  3: {
    arabicNum: '٣',
    bg: 'bg-[#1F5666]',
    spine: 'bg-[#143D49]',
    border: 'border-[#11333E]',
    frame: 'border-[#E6D3A3]/55',
    titleText: 'text-white',
    subText: 'text-[#CFFAFE]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#F3DFAA]',
    ctaBg: 'bg-white hover:bg-[#F4F9FA]',
    ctaText: 'text-[#1F5666]',
  },
  4: {
    arabicNum: '٤',
    bg: 'bg-[#3C5A47]',
    spine: 'bg-[#293F31]',
    border: 'border-[#223529]',
    frame: 'border-[#E6D3A3]/55',
    titleText: 'text-white',
    subText: 'text-[#DCFCE7]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#F3DFAA]',
    ctaBg: 'bg-white hover:bg-[#F5F9F6]',
    ctaText: 'text-[#3C5A47]',
  },
  5: {
    arabicNum: '٥',
    bg: 'bg-[#6A4C2C]',
    spine: 'bg-[#4C351D]',
    border: 'border-[#3F2B17]',
    frame: 'border-[#F3DFAA]/55',
    titleText: 'text-white',
    subText: 'text-[#FEF3C7]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#FDE68A]',
    ctaBg: 'bg-white hover:bg-[#FDF9F3]',
    ctaText: 'text-[#6A4C2C]',
  },
  6: {
    arabicNum: '٦',
    bg: 'bg-[#1E3A34]',
    spine: 'bg-[#122521]',
    border: 'border-[#0D1C19]',
    frame: 'border-[#E6C775]/65',
    titleText: 'text-white',
    subText: 'text-[#D1FAE5]',
    trackBg: 'bg-white/20',
    fillBg: 'bg-[#E6C775]',
    ctaBg: 'bg-[#F8E7B9] hover:bg-[#F3DA97]',
    ctaText: 'text-[#1E3A34]',
  },
};

export function BookshelfCarouselView({
  profile,
  initialLevel,
  weakItemsCount = 0,
  onOpenBook,
  onOpenWeakDrill,
}: BookshelfCarouselViewProps) {
  const safeInitial = Math.max(1, Math.min(6, initialLevel));
  const [focusedLevel, setFocusedLevel] = useState<number>(safeInitial);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const scrollToLevel = (level: number, behavior: ScrollBehavior = 'smooth') => {
    const clamped = Math.max(1, Math.min(6, level));
    setFocusedLevel(clamped);
    const el = cardRefs.current[clamped];
    if (el) {
      el.scrollIntoView({ behavior, inline: 'center', block: 'nearest' });
    }
  };

  useEffect(() => {
    // Center the initial volume cover on mount without jump flicker
    const timer = window.setTimeout(() => {
      const el = cardRefs.current[safeInitial];
      if (el) {
        el.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [safeInitial]);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestLevel = focusedLevel;
    let smallestDist = Number.POSITIVE_INFINITY;

    for (const lvl of IQRO_LEVELS) {
      const card = cardRefs.current[lvl.level];
      if (!card) continue;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(trackCenter - cardCenter);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestLevel = lvl.level;
      }
    }
    if (closestLevel !== focusedLevel) {
      setFocusedLevel(closestLevel);
    }
  };

  const recommendation = getPreviousLevelRecommendation(
    focusedLevel,
    IQRO_LEVELS,
    profile
  );

  const completedVolumesCount = IQRO_LEVELS.filter(
    (lvl) => getLevelMissionStatus(lvl, profile).isComplete
  ).length;

  return (
    <section aria-label="Rak Buku Tahsin Jilid 1 sampai 6" className="space-y-5 sm:space-y-6">
      {/* Compact Bookshelf Header */}
      <div className="text-center space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#13221C]">
          Pilih Jilid Tahsin
        </h1>
        <p className="text-xs sm:text-sm text-[#5B7067] font-mono-tabular">
          Geser buku untuk memilih · {completedVolumesCount}/6 jilid tuntas
        </p>
      </div>

      {/* Swipeable Physical Book Carousel */}
      <div className="relative">
        {/* Desktop Side Arrows */}
        <button
          type="button"
          onClick={() => {
            playGameSfx('tap');
            scrollToLevel(focusedLevel - 1);
          }}
          disabled={focusedLevel <= 1}
          aria-label="Jilid sebelumnya"
          className="hidden md:flex game-tile absolute left-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border-2 border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            playGameSfx('tap');
            scrollToLevel(focusedLevel + 1);
          }}
          disabled={focusedLevel >= 6}
          aria-label="Jilid berikutnya"
          className="hidden md:flex game-tile absolute right-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border-2 border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Scroll Snap Carousel Track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory py-3 px-[calc(50%-124px)] sm:px-[calc(50%-138px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {IQRO_LEVELS.map((lvl) => {
            const mission = getLevelMissionStatus(lvl, profile);
            const isFocused = lvl.level === focusedLevel;
            const style = VOLUME_COVER_STYLES[lvl.level] ?? VOLUME_COVER_STYLES[1];

            return (
              <div
                key={lvl.level}
                ref={(el) => {
                  cardRefs.current[lvl.level] = el;
                }}
                onClick={() => {
                  if (!isFocused) {
                    playGameSfx('tap');
                    scrollToLevel(lvl.level);
                  }
                }}
                className={`snap-center shrink-0 w-[248px] sm:w-[276px] transition-all duration-200 ${
                  isFocused
                    ? 'scale-100 opacity-100'
                    : 'scale-[0.91] opacity-75 cursor-pointer hover:opacity-90'
                }`}
              >
                {/* Physical Hardcover Book Card with Left Spine & Inner Ornate Border */}
                <div
                  className={`relative rounded-r-2xl rounded-l-md border-2 ${style.bg} ${style.border} shadow-[0_12px_28px_-12px_rgba(13,44,34,0.35)] overflow-hidden`}
                >
                  {/* Physical Book Spine */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-4 ${style.spine} border-r border-white/15`}
                  />

                  {/* Subtle Stacked Paper Right Edge */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-2 right-0 w-1.5 bg-white/80 rounded-l-xs"
                  />

                  {/* Inner Book Cover Frame */}
                  <div className="pl-7 pr-5 py-5">
                    <div
                      className={`rounded-xl border ${style.frame} px-4 py-5 flex flex-col items-center text-center min-h-[312px] justify-between`}
                    >
                      {/* Top Status Line */}
                      <div className="w-full flex items-center justify-between text-[11px] font-mono-tabular font-semibold opacity-90 text-white">
                        <span>TAHSIN</span>
                        {mission.isComplete ? (
                          <span className="inline-flex items-center gap-1 text-[#FDE68A]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tuntas</span>
                          </span>
                        ) : (
                          <span>{mission.completionPercent}%</span>
                        )}
                      </div>

                      {/* Book Title & Arabic Emblem */}
                      <div className="space-y-2 my-3">
                        <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${style.titleText}`}>
                          JILID {lvl.level}
                        </p>
                        <p
                          lang="ar"
                          dir="rtl"
                          className="font-arabic text-3xl font-bold text-[#F3DFAA] leading-none"
                        >
                          اِقْرَأْ {style.arabicNum}
                        </p>
                        <p className={`text-xs leading-snug line-clamp-2 ${style.subText}`}>
                          {lvl.subtitle}
                        </p>
                      </div>

                      {/* Mission Progress Bar + Open CTA */}
                      <div className="w-full space-y-3">
                        <div className="space-y-1.5">
                          <div className={`w-full h-1.5 rounded-full overflow-hidden ${style.trackBg}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${style.fillBg}`}
                              style={{ width: `${mission.completionPercent}%` }}
                            />
                          </div>
                          <p className={`text-[11px] font-mono-tabular ${style.subText}`}>
                            {mission.completedPagesCount}/{mission.totalPagesCount} hal ·{' '}
                            {mission.examPassed ? 'Ujian lulus' : 'Ujian belum'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playGameSfx('tap');
                            onOpenBook(lvl.level);
                          }}
                          className={`game-tile w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-black/10 border-b-2 text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${style.ctaBg} ${style.ctaText}`}
                        >
                          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Buka {lvl.title}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carousel Volume Dots + Quick Volume Numbers */}
      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Indikator jilid Tahsin">
        {IQRO_LEVELS.map((lvl) => {
          const isFocused = lvl.level === focusedLevel;
          const mission = getLevelMissionStatus(lvl, profile);
          return (
            <button
              key={lvl.level}
              type="button"
              role="tab"
              aria-selected={isFocused}
              aria-label={`Fokus ke ${lvl.title}`}
              onClick={() => {
                playGameSfx('tap');
                scrollToLevel(lvl.level);
              }}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                isFocused
                  ? 'w-7 bg-[#0D6E52]'
                  : mission.isComplete
                  ? 'w-2.5 bg-[#B47B17]'
                  : 'w-2.5 bg-[#CBD7CF] hover:bg-[#9FB3A7]'
              }`}
            />
          );
        })}
      </div>

      {/* Weak-Letter Drill Bank Shortcut (only shown when learner has marked or missed items) */}
      {weakItemsCount > 0 && onOpenWeakDrill && (
        <div className="max-w-lg mx-auto rounded-2xl bg-white border-2 border-[#D99B26]/50 px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FEF6E0] border border-[#E5C97B] text-[#92400E] flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5 fill-current" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#13221C] truncate">
                Bank Huruf Sulit ({weakItemsCount})
              </p>
              <p className="text-[11px] sm:text-xs text-[#5B7067] truncate">
                Ulangi huruf yang ditandai atau sempat keliru di ujian
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              onOpenWeakDrill();
            }}
            className="game-tile px-3.5 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] text-white text-xs font-extrabold flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0"
          >
            <span>Latih</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Soft Advisory Banner (Non-blocking Recommendation if previous volume < 100%) */}
      {recommendation.shouldRecommend && (
        <div
          role="note"
          className="max-w-lg mx-auto rounded-2xl bg-[#FEF9EC] border border-[#E5C97B] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm"
        >
          <p className="text-[#784F08] font-medium">
            <span className="font-bold">Saran:</span> Tuntaskan misi Jilid{' '}
            {recommendation.previousLevel} ({recommendation.previousPercent}%) terlebih dahulu.
          </p>
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              scrollToLevel(recommendation.previousLevel);
            }}
            className="text-xs font-extrabold text-[#0D6E52] hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer min-h-[32px]"
          >
            <span>Ke Jilid {recommendation.previousLevel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
