import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  LayoutGrid,
  RotateCcw,
  Shuffle,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { IQRO_LEVELS, MAKHRAJ_ZONES, getLevelByNumber } from '../data/iqroCurriculum';
import type { CoachmarkStep, IqroTile, LearnerProfile } from '../types/iqro';
import {
  getLevelMissionStatus,
  getPreviousLevelRecommendation,
  shouldUseFullWidthRows,
  shufflePageRows,
} from '../utils/iqroLogic';
import {
  playArabicPronunciation,
  playGameSfx,
  preloadPagePronunciations,
  type AudioPlaybackStatus,
} from '../utils/audioPlayer';
import { toArabicIndicNumber } from '../utils/recitationMatcher';
import { useRecitationKaraoke } from '../hooks/useRecitationKaraoke';
import { VoiceShadowPractice } from './VoiceShadowPractice';
import { FloatingRecitationBar } from './FloatingRecitationBar';

interface IqroReaderViewProps {
  profile: LearnerProfile;
  selectedLevel: number;
  weakItemIds?: string[];
  onSelectLevel: (level: number) => void;
  onBackToBookshelf: () => void;
  onCompletePage: (level: number, pageNumber: number) => void;
  onAudioPlayed: (level: number) => void;
  onStartLevelExam: (level: number) => void;
  onToggleWeakTile?: (tile: IqroTile, level: number) => void;
  coachmarkStep?: CoachmarkStep;
  onAdvanceCoachmark?: () => void;
  onDismissCoachmark?: () => void;
}

type ReadingLayoutMode = 'printed' | 'cards';

const MAKHRAJ_DIAGRAM_SRC = '/src/assets/images/makhraj_vocal_diagram_1796270370456.jpg';
const SHOW_LATIN_STORAGE_KEY = 'tahsin_show_latin_v1';
const READING_LAYOUT_STORAGE_KEY = 'tahsin_reading_layout_v1';

function loadShowLatinPreference(): boolean {
  try {
    return localStorage.getItem(SHOW_LATIN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadReadingLayoutPreference(): ReadingLayoutMode {
  try {
    const saved = localStorage.getItem(READING_LAYOUT_STORAGE_KEY);
    if (saved === 'cards' || saved === 'printed') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'printed';
}

export function IqroReaderView({
  profile,
  selectedLevel,
  weakItemIds = [],
  onSelectLevel,
  onBackToBookshelf,
  onCompletePage,
  onAudioPlayed,
  onStartLevelExam,
  onToggleWeakTile,
  coachmarkStep = null,
  onAdvanceCoachmark,
  onDismissCoachmark,
}: IqroReaderViewProps) {
  const levelData = getLevelByNumber(selectedLevel);
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedTile, setSelectedTile] = useState<IqroTile>(levelData.pages[0].rows[0][0]);
  const [tappedTileIds, setTappedTileIds] = useState<string[]>([]);
  const [showLatin, setShowLatin] = useState<boolean>(() => loadShowLatinPreference());
  const [layoutMode, setLayoutMode] = useState<ReadingLayoutMode>(() =>
    loadReadingLayoutPreference()
  );
  const [shuffledRows, setShuffledRows] = useState<IqroTile[][] | null>(null);
  const [slowMode, setSlowMode] = useState(false);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>('idle');
  const [dismissedAdvisoryLevel, setDismissedAdvisoryLevel] = useState<number | null>(null);
  const [mobileMakhrajOpen, setMobileMakhrajOpen] = useState(false);
  const [diagramError, setDiagramError] = useState(false);
  const bookSectionRef = useRef<HTMLElement | null>(null);
  const tileButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    setPageIndex(0);
    setTappedTileIds([]);
    setShuffledRows(null);
    const firstTile = levelData.pages[0]?.rows[0]?.[0];
    if (firstTile) setSelectedTile(firstTile);
  }, [selectedLevel, levelData]);

  const currentPage = levelData.pages[pageIndex] ?? levelData.pages[0];
  const isFullWidthPage = shouldUseFullWidthRows(currentPage.rows);
  const displayedRows = shuffledRows ?? currentPage.rows;
  const displayedFlatTiles = useMemo(() => displayedRows.flat(), [displayedRows]);
  const tileIndexById = useMemo(() => {
    const map = new Map<string, number>();
    displayedFlatTiles.forEach((t, idx) => map.set(t.id, idx));
    return map;
  }, [displayedFlatTiles]);

  const isShuffled = shuffledRows !== null;
  const hasNextPage = pageIndex < levelData.pages.length - 1;
  const nextPageNumber = hasNextPage ? levelData.pages[pageIndex + 1].pageNumber : null;
  const pageKey = `${levelData.level}-${currentPage.pageNumber}`;

  const karaoke = useRecitationKaraoke({
    pageKey: `${pageKey}-${isShuffled ? 'shuf' : 'ord'}`,
    tiles: displayedFlatTiles,
    onTileMatched: (tile) => {
      setTappedTileIds((prev) => (prev.includes(tile.id) ? prev : [...prev, tile.id]));
    },
    onCursorTileChange: (tile) => {
      setSelectedTile(tile);
      const el = tileButtonRefs.current[tile.id];
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
  });

  // Silently preload & permanently cache static MP3 audio for all tiles on the active page
  useEffect(() => {
    const controller = new AbortController();
    const pageTexts = currentPage.rows.flat().map((t) => t.ttsText);
    void preloadPagePronunciations(pageTexts, {
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [currentPage]);

  const isPageCompleted = profile.completedPages.includes(pageKey);
  const totalPageTiles = currentPage.rows.reduce((sum, r) => sum + r.length, 0);
  const practicedCount = currentPage.rows
    .flat()
    .filter((t) => tappedTileIds.includes(t.id)).length;

  const zoneInfo = MAKHRAJ_ZONES[selectedTile.makhrajZone];
  const isSelectedWeak = weakItemIds.includes(selectedTile.id);
  const missionStatus = getLevelMissionStatus(levelData, profile);
  const prevRec = getPreviousLevelRecommendation(levelData.level, IQRO_LEVELS, profile);
  const showAdvisory = prevRec.shouldRecommend && dismissedAdvisoryLevel !== levelData.level;

  const handleChangeLayoutMode = (nextMode: ReadingLayoutMode) => {
    if (nextMode === layoutMode) return;
    playGameSfx('tap');
    setLayoutMode(nextMode);
    try {
      localStorage.setItem(READING_LAYOUT_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage write errors
    }
  };

  const handleToggleLatin = () => {
    playGameSfx('tap');
    setShowLatin((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SHOW_LATIN_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const handleShuffleTiles = () => {
    playGameSfx('tap');
    setShuffledRows((prev) =>
      shufflePageRows(prev ?? currentPage.rows, isFullWidthPage ? 1 : 3)
    );
  };

  const handleResetOrder = () => {
    playGameSfx('tap');
    setShuffledRows(null);
  };

  const handleTileClick = (tile: IqroTile) => {
    playGameSfx('tap');
    setSelectedTile(tile);
    setTappedTileIds((prev) => (prev.includes(tile.id) ? prev : [...prev, tile.id]));
    onAudioPlayed(levelData.level);

    if (karaoke.isHudOpen) {
      const idx = tileIndexById.get(tile.id);
      if (idx !== undefined) {
        karaoke.jumpToTileIndex(idx);
      }
      if (karaoke.isSessionActive) {
        karaoke.muteBrieflyForAudio(2200);
      }
    }

    if (coachmarkStep === 1 && onAdvanceCoachmark) {
      onAdvanceCoachmark();
    }
    void playArabicPronunciation(tile.ttsText, {
      slow: slowMode,
      onStatus: (status) => setAudioStatus(status),
    });
  };

  const handleReplaySelected = (forceSlow?: boolean) => {
    const useSlow = forceSlow !== undefined ? forceSlow : slowMode;
    if (karaoke.isSessionActive) {
      karaoke.muteBrieflyForAudio(2400);
    }
    onAudioPlayed(levelData.level);
    void playArabicPronunciation(selectedTile.ttsText, {
      slow: useSlow,
      onStatus: (status) => setAudioStatus(status),
    });
  };

  const handleListenKaraokeTarget = () => {
    const target = karaoke.activeCursorTile ?? selectedTile;
    if (!target) return;
    karaoke.muteBrieflyForAudio(2400);
    onAudioPlayed(levelData.level);
    void playArabicPronunciation(target.ttsText, {
      slow: slowMode,
      onStatus: (status) => setAudioStatus(status),
    });
  };

  const handleChangePage = (nextIdx: number, playTapSound: boolean = true) => {
    if (nextIdx < 0 || nextIdx >= levelData.pages.length) return;
    if (playTapSound) playGameSfx('tap');
    setPageIndex(nextIdx);
    setTappedTileIds([]);
    setShuffledRows(null);
    const firstTile = levelData.pages[nextIdx]?.rows[0]?.[0];
    if (firstTile) setSelectedTile(firstTile);
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      bookSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCompleteAndContinue = () => {
    if (!isPageCompleted) {
      playGameSfx('correct');
      onCompletePage(levelData.level, currentPage.pageNumber);
      if (coachmarkStep === 2 && onAdvanceCoachmark) {
        onAdvanceCoachmark();
      }
      if (hasNextPage) {
        handleChangePage(pageIndex + 1, false);
      }
      return;
    }

    if (hasNextPage) {
      handleChangePage(pageIndex + 1, true);
    }
  };

  const coachmarkCopy =
    coachmarkStep === 1
      ? {
          title: 'Ketuk huruf Arab di lembar Iqro',
          body: 'Setiap ketukan memutar suara pelafalan asli, atau tekan tombol Simak Bacaan di kanan bawah untuk karaoke suara.',
          direction: 'down' as const,
        }
      : coachmarkStep === 2
      ? {
          title: 'Tandai halaman selesai',
          body: 'Setelah lancar membaca, tekan tombol Selesai Hal. untuk mencatat progres misi jilid ini.',
          direction: 'down' as const,
        }
      : coachmarkStep === 3
      ? {
          title: 'Tuntaskan misi atau pindah jilid kapan saja',
          body: 'Tekan Ujian Jilid untuk menyelesaikan 100% misi, atau ketuk Rak Buku / menu Belajar untuk ganti jilid.',
          direction: 'up' as const,
        }
      : null;

  return (
    <div className="space-y-4 sm:space-y-5 pb-20 md:pb-16">
      {/* Minimal Distraction-Free Book Breadcrumb Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playGameSfx('tap');
            onBackToBookshelf();
          }}
          className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#394D45] hover:text-[#0D6E52] min-h-[38px] px-2 -ml-2 rounded-xl cursor-pointer whitespace-nowrap ${
            coachmarkStep === 3 ? 'ring-2 ring-[#B47B17] bg-[#FEF9EC]' : ''
          }`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Rak Buku</span>
        </button>

        <div className="text-center min-w-0">
          <p className="text-xs sm:text-sm font-extrabold text-[#13221C] font-mono-tabular whitespace-nowrap">
            {levelData.title} · Hal {currentPage.pageNumber}/{levelData.pages.length}
          </p>
          <p className="hidden sm:block text-[11px] font-mono-tabular text-[#5B7067]">
            Misi jilid {missionStatus.completionPercent}%
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleChangePage(pageIndex - 1)}
            disabled={pageIndex === 0}
            aria-label="Halaman sebelumnya"
            className="game-tile w-9 h-9 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleChangePage(pageIndex + 1)}
            disabled={pageIndex >= levelData.pages.length - 1}
            aria-label="Halaman berikutnya"
            className="game-tile w-9 h-9 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Gentle Soft Recommendation Banner (only if previous volume < 100% and not dismissed) */}
      {showAdvisory && (
        <div
          role="note"
          className="rounded-xl bg-[#FEF9EC] border border-[#E5C97B] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs"
        >
          <p className="text-[#784F08] font-medium leading-snug">
            <span className="font-bold">Saran:</span> Tuntaskan Jilid {prevRec.previousLevel} (
            {prevRec.previousPercent}%) dulu — Anda tetap bebas berlatih di sini.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playGameSfx('tap');
                onSelectLevel(prevRec.previousLevel);
              }}
              className="font-extrabold text-[#0D6E52] hover:underline whitespace-nowrap cursor-pointer"
            >
              Ke Jilid {prevRec.previousLevel}
            </button>
            <button
              type="button"
              onClick={() => setDismissedAdvisoryLevel(levelData.level)}
              aria-label="Tutup saran"
              className="p-1 rounded hover:bg-[#784F08]/10 text-[#784F08] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Contextual First-Run Coachmark Bar (Non-Blocking) */}
      {coachmarkStep !== null && coachmarkCopy && (
        <section
          aria-label="Panduan langkah pertama"
          className="rounded-2xl bg-[#13221C] text-white px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl bg-[#0D6E52] text-white flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              {coachmarkCopy.direction === 'up' ? (
                <ArrowUp className="w-4 h-4" />
              ) : (
                <ArrowDown className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-mono-tabular font-bold text-[#86EFAC]">
                Panduan {coachmarkStep}/3 · {coachmarkCopy.title}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-white/85 leading-snug">
                {coachmarkCopy.body}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => {
                playGameSfx('tap');
                onDismissCoachmark?.();
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-white/75 hover:text-white cursor-pointer whitespace-nowrap"
            >
              Lewati
            </button>
            <button
              type="button"
              onClick={() => {
                playGameSfx('tap');
                onAdvanceCoachmark?.();
              }}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {coachmarkStep === 3 ? 'Mulai Belajar' : 'Lanjut'}
            </button>
          </div>
        </section>
      )}

      {/* Open Physical Book Spread: Left Book Page + Right Audio/Makhraj Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Physical Paper Book Page with Subtle Stacked-Pages Bottom Edge */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <div className="relative pb-2">
            {/* Subtle stacked physical book page edges underneath */}
            <div
              aria-hidden="true"
              className="absolute inset-x-3 bottom-0 h-4 rounded-b-2xl bg-[#EEF2EE] border border-[#D4DFD7]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-1.5 bottom-1 h-4 rounded-b-2xl bg-[#F6F9F6] border border-[#D8E2DC]"
            />

            <section
              ref={bookSectionRef}
              aria-label={`Halaman Buku ${levelData.title}`}
              className={`relative border-2 border-[#D6E2DA] rounded-2xl overflow-hidden scroll-mt-16 ${
                layoutMode === 'printed' ? 'bg-[#FCFDFB]' : 'bg-white'
              }`}
            >
              {/* Clean Topic Header Row */}
              <div className="px-4 sm:px-5 pt-4 pb-2 flex items-center justify-between gap-2">
                <h1 className="text-sm sm:text-base font-bold text-[#13221C] truncate">
                  {currentPage.topicTitle}
                </h1>
                <span className="font-mono-tabular text-xs font-bold text-[#0D6E52] shrink-0">
                  {practicedCount}/{totalPageTiles}
                </span>
              </div>

              {/* Classic Kotak Pokok Bahasan (QUL Mushaf Font) */}
              <div className="px-4 sm:px-5 pb-2">
                <div
                  dir="rtl"
                  lang="ar"
                  className={`rounded-xl py-2 sm:py-2.5 px-4 text-center font-mushaf text-2xl sm:text-4xl text-[#0D6E52] ${
                    layoutMode === 'printed'
                      ? 'bg-[#F2F8F5] border-2 border-double border-[#0D6E52]/35'
                      : 'bg-[#ECF6F2] border border-[#0D6E52]/20 font-bold'
                  }`}
                >
                  {currentPage.topicArabic}
                </div>
              </div>

              {/* Reading Toolbar: Printed/Cards Mode Switch + No-Latin Toggle + Tandai Sulit + Shuffle */}
              <div className="px-4 sm:px-5 pt-1 pb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Segmented Mode Switcher: Buku Cetak | Kartu */}
                  <div
                    role="group"
                    aria-label="Mode tampilan halaman Iqro"
                    className="inline-flex items-center p-0.5 rounded-lg bg-[#EFF4F1] border border-[#DCE5DF]"
                  >
                    <button
                      type="button"
                      onClick={() => handleChangeLayoutMode('printed')}
                      aria-pressed={layoutMode === 'printed'}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layoutMode === 'printed'
                          ? 'bg-white text-[#0D6E52] shadow-xs'
                          : 'text-[#4B5E56] hover:text-[#13221C]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Buku Cetak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeLayoutMode('cards')}
                      aria-pressed={layoutMode === 'cards'}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        layoutMode === 'cards'
                          ? 'bg-white text-[#0D6E52] shadow-xs'
                          : 'text-[#4B5E56] hover:text-[#13221C]'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Kartu</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleLatin}
                    aria-pressed={showLatin}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      showLatin
                        ? 'bg-[#ECF6F2] border-[#0D6E52]/40 text-[#0D6E52]'
                        : 'bg-[#F8FAF8] border-[#DCE5DF] text-[#4B5E56] hover:bg-[#EFF5F1]'
                    }`}
                  >
                    {showLatin ? (
                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{showLatin ? 'Latin: Aktif' : 'Latin: Mati'}</span>
                  </button>

                  {onToggleWeakTile && (
                    <button
                      type="button"
                      onClick={() => {
                        playGameSfx('tap');
                        onToggleWeakTile(selectedTile, levelData.level);
                      }}
                      aria-pressed={isSelectedWeak}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelectedWeak
                          ? 'bg-[#FEF6E0] border-[#D99B26]/70 text-[#784F08]'
                          : 'bg-[#F8FAF8] border-[#DCE5DF] text-[#4B5E56] hover:bg-[#FEF9EC]'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 shrink-0 ${isSelectedWeak ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isSelectedWeak ? 'Ditandai' : 'Tandai Sulit'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {isShuffled && (
                    <button
                      type="button"
                      onClick={handleResetOrder}
                      aria-label="Kembalikan urutan asli"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE5DF] bg-white hover:bg-[#F4F8F5] text-xs font-bold text-[#4B5E56] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Urut</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleShuffleTiles}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isShuffled
                        ? 'bg-[#FEF6E0] border-[#D99B26]/60 text-[#784F08]'
                        : 'bg-[#F8FAF8] border-[#DCE5DF] text-[#4B5E56] hover:bg-[#EFF5F1]'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isShuffled ? 'Acak Lagi' : 'Acak'}</span>
                  </button>
                </div>
              </div>

              {/* ==================================================================== */}
              {/* MODE 1: PRINTED IQRO BOOK SHEET (QUL MUSHAF STYLE + KARAOKE CURSOR) */}
              {/* ==================================================================== */}
              {layoutMode === 'printed' ? (
                <div
                  key={`printed-${levelData.level}-${currentPage.pageNumber}-${isShuffled ? 'shuf' : 'ord'}`}
                  className={`px-3.5 sm:px-5 py-2.5 sm:py-3 transition-shadow ${
                    coachmarkStep === 1 ? 'ring-2 ring-inset ring-[#0D6E52] bg-[#F4FBF8]/50' : ''
                  }`}
                >
                  {/* Classic Double-Hairline Printed Book Frame */}
                  <div className="rounded-xl border border-[#CBD8CF] bg-[#FCFDFB] p-1">
                    <div className="rounded-lg border border-[#E4ECE6] overflow-hidden">
                      {isFullWidthPage ? (
                        /* Long Phrases / Verses (Jilid 5-6): Clean RTL Mushaf Lines */
                        <div className="divide-y divide-[#E6EEE9]">
                          {displayedFlatTiles.map((item, idx) => {
                            const isSelected = selectedTile.id === item.id;
                            const isPracticed = tappedTileIds.includes(item.id);
                            const isWeak = weakItemIds.includes(item.id);
                            const wordState = karaoke.wordStates[item.id] ?? 'pending';
                            const isKaraokeCursor =
                              karaoke.isHudOpen &&
                              karaoke.cursorIndex === idx &&
                              karaoke.status !== 'completed';
                            const isWrong = wordState === 'wrong';
                            const isCorrect = wordState === 'correct';
                            const shouldShake = karaoke.shakeTileId === item.id;

                            return (
                              <button
                                key={`${item.id}-${shouldShake ? karaoke.shakeNonce : 0}`}
                                ref={(el) => {
                                  tileButtonRefs.current[item.id] = el;
                                }}
                                type="button"
                                onClick={() => handleTileClick(item)}
                                aria-label={`Baris ${idx + 1}: ${item.letterName}, dibaca ${item.transliteration}`}
                                className={`relative w-full text-right px-3.5 sm:px-5 py-3 sm:py-3.5 min-h-[64px] flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0D6E52] ${
                                  shouldShake ? 'animate-tile-shake' : ''
                                } ${
                                  isWrong
                                    ? 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-inset ring-[#DC2626]'
                                    : isKaraokeCursor
                                    ? 'bg-[#E6F5EE] text-[#0D6E52] ring-1 ring-inset ring-[#0D6E52]/50'
                                    : isCorrect
                                    ? 'bg-[#F0FAF5] text-[#0D6E52]'
                                    : isSelected
                                    ? 'bg-[#F2F8F5] text-[#0D6E52]'
                                    : 'bg-transparent text-[#13221C] hover:bg-[#F5FAF7]'
                                }`}
                              >
                                {/* Left Edge: Quiet Mushaf Line Number + Status Icon */}
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span
                                    aria-hidden="true"
                                    className="w-6 h-6 rounded-full border border-[#D4E0D8] text-[11px] font-mushaf text-[#5B7067] flex items-center justify-center"
                                  >
                                    {toArabicIndicNumber(idx + 1)}
                                  </span>
                                  {isWrong ? (
                                    <AlertCircle
                                      className="w-4 h-4 text-[#DC2626]"
                                      aria-label="Bacaan perlu diulang"
                                    />
                                  ) : isCorrect || isPracticed ? (
                                    <Check
                                      className="w-3.5 h-3.5 text-[#0D6E52]"
                                      aria-hidden="true"
                                    />
                                  ) : null}
                                  {isWeak && (
                                    <span
                                      aria-label="Ditandai sulit"
                                      className="w-2 h-2 rounded-full bg-[#D99B26]"
                                    />
                                  )}
                                </div>

                                {/* Right: Full-Width Mushaf Arabic Line */}
                                <div className="flex-1 min-w-0 text-right">
                                  <span
                                    dir="rtl"
                                    lang="ar"
                                    className={`block font-mushaf select-none ${
                                      item.arabic.length > 24
                                        ? 'text-[23px] sm:text-[31px]'
                                        : 'text-[27px] sm:text-[36px]'
                                    }`}
                                  >
                                    {item.arabic}
                                  </span>
                                  {showLatin && (
                                    <span
                                      dir="ltr"
                                      className={`block text-xs font-semibold tracking-wide mt-0.5 ${
                                        isWrong ? 'text-[#B91C1C]' : 'text-[#0D6E52]'
                                      }`}
                                    >
                                      {item.transliteration}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        /* Short Syllables (Jilid 1-4): Dense Authentic Printed Iqro Columns */
                        <div className="divide-y divide-[#E6EEE9]">
                          {displayedRows.map((row, rowIdx) => (
                            <div
                              key={`prow-${currentPage.pageNumber}-${rowIdx}`}
                              dir="rtl"
                              className="grid grid-cols-3 divide-x divide-x-reverse divide-[#ECF2EE]"
                            >
                              {row.map((item) => {
                                const flatIdx = tileIndexById.get(item.id) ?? 0;
                                const isSelected = selectedTile.id === item.id;
                                const isPracticed = tappedTileIds.includes(item.id);
                                const isWeak = weakItemIds.includes(item.id);
                                const wordState = karaoke.wordStates[item.id] ?? 'pending';
                                const isKaraokeCursor =
                                  karaoke.isHudOpen &&
                                  karaoke.cursorIndex === flatIdx &&
                                  karaoke.status !== 'completed';
                                const isWrong = wordState === 'wrong';
                                const isCorrect = wordState === 'correct';
                                const shouldShake = karaoke.shakeTileId === item.id;

                                return (
                                  <button
                                    key={`${item.id}-${shouldShake ? karaoke.shakeNonce : 0}`}
                                    ref={(el) => {
                                      tileButtonRefs.current[item.id] = el;
                                    }}
                                    type="button"
                                    onClick={() => handleTileClick(item)}
                                    aria-label={`Dengarkan ${item.letterName} dibaca ${item.transliteration}`}
                                    className={`relative flex flex-col items-center justify-center px-1.5 sm:px-3 min-h-[62px] sm:min-h-[82px] py-2 sm:py-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0D6E52] ${
                                      shouldShake ? 'animate-tile-shake' : ''
                                    } ${
                                      isWrong
                                        ? 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-inset ring-[#DC2626]'
                                        : isKaraokeCursor
                                        ? 'bg-[#E6F5EE] text-[#0D6E52] ring-1 ring-inset ring-[#0D6E52]/55'
                                        : isCorrect
                                        ? 'bg-[#F0FAF5] text-[#0D6E52]'
                                        : isSelected
                                        ? 'bg-[#F2F8F5] text-[#0D6E52]'
                                        : 'bg-transparent text-[#13221C] hover:bg-[#F5FAF7]'
                                    }`}
                                  >
                                    {/* Minimal Printed Indicators */}
                                    {isWeak && (
                                      <span
                                        aria-label="Ditandai sulit"
                                        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D99B26]"
                                      />
                                    )}
                                    {isWrong ? (
                                      <AlertCircle
                                        aria-label="Salah baca, ulangi"
                                        className="absolute top-1.5 left-1.5 w-3.5 h-3.5 text-[#DC2626]"
                                      />
                                    ) : isCorrect || isPracticed ? (
                                      <Check
                                        aria-hidden="true"
                                        className="absolute top-1.5 left-1.5 w-3 h-3 text-[#0D6E52]/80"
                                      />
                                    ) : null}

                                    <span
                                      lang="ar"
                                      className={`font-mushaf select-none text-center leading-[1.9] ${
                                        item.arabic.length >= 7
                                          ? 'text-[27px] sm:text-[38px]'
                                          : 'text-[33px] sm:text-[46px]'
                                      }`}
                                    >
                                      {item.arabic}
                                    </span>

                                    {showLatin && (
                                      <span
                                        dir="ltr"
                                        className={`-mt-1 text-[11px] sm:text-xs font-bold tracking-wide ${
                                          isWrong ? 'text-[#B91C1C]' : 'text-[#0D6E52]'
                                        }`}
                                      >
                                        {item.transliteration}
                                      </span>
                                    )}

                                    {/* Subtle active underline marker like a reading pointer */}
                                    {(isKaraokeCursor || isSelected) && !isWrong && (
                                      <span
                                        aria-hidden="true"
                                        className="absolute bottom-1 inset-x-5 h-0.5 rounded-full bg-[#0D6E52]"
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Classic Printed Page Number Footer */}
                  <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-[#5B7067]">
                    <span className="font-mushaf text-sm text-[#0D6E52]">
                      — {toArabicIndicNumber(currentPage.pageNumber)} —
                    </span>
                    <span className="font-mono-tabular">
                      Hal. {currentPage.pageNumber} · Ketuk huruf untuk suara
                    </span>
                  </div>
                </div>
              ) : (
                /* ================================================================== */
                /* MODE 2: TACTILE CARD GRID (PRESERVED WITH KARAOKE STATUS SUPPORT)  */
                /* ================================================================== */
                <div
                  key={`grid-${levelData.level}-${currentPage.pageNumber}-${isShuffled ? 'shuf' : 'ord'}`}
                  className={`px-4 sm:px-5 py-3 space-y-2.5 sm:space-y-3 transition-shadow ${
                    coachmarkStep === 1 ? 'ring-2 ring-inset ring-[#0D6E52] bg-[#F4FBF8]/50' : ''
                  }`}
                >
                  {isFullWidthPage ? (
                    <div className="space-y-2.5">
                      {displayedFlatTiles.map((item, idx) => {
                        const isSelected = selectedTile.id === item.id;
                        const isPracticed = tappedTileIds.includes(item.id);
                        const isWeak = weakItemIds.includes(item.id);
                        const wordState = karaoke.wordStates[item.id] ?? 'pending';
                        const isKaraokeCursor =
                          karaoke.isHudOpen &&
                          karaoke.cursorIndex === idx &&
                          karaoke.status !== 'completed';
                        const isWrong = wordState === 'wrong';
                        const isCorrect = wordState === 'correct';
                        const shouldShake = karaoke.shakeTileId === item.id;

                        return (
                          <button
                            key={`${item.id}-${shouldShake ? karaoke.shakeNonce : 0}`}
                            ref={(el) => {
                              tileButtonRefs.current[item.id] = el;
                            }}
                            type="button"
                            onClick={() => handleTileClick(item)}
                            aria-label={`Dengarkan ${item.letterName} dibaca ${item.transliteration}`}
                            className={`game-tile relative w-full flex flex-col items-center justify-center rounded-xl sm:rounded-2xl px-4 sm:px-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D6E52] ${
                              shouldShake ? 'animate-tile-shake' : ''
                            } ${
                              showLatin
                                ? 'py-3.5 sm:py-4'
                                : 'py-4 sm:py-5 min-h-[68px] sm:min-h-[82px]'
                            } ${
                              isWrong
                                ? 'bg-[#FEF2F2] border-[#DC2626] border-b-[#B91C1C] text-[#B91C1C]'
                                : isKaraokeCursor || isSelected
                                ? 'bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white'
                                : isCorrect || isPracticed
                                ? 'bg-[#ECF6F2] border-[#86C5B0] border-b-[#57A68C] text-[#13221C]'
                                : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] hover:bg-[#F9FCFA]'
                            }`}
                          >
                            {isWeak && (
                              <span
                                aria-label="Ditandai sulit"
                                className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-2.5 h-2.5 rounded-full bg-[#D99B26]"
                              />
                            )}
                            {isWrong ? (
                              <span
                                aria-label="Salah baca"
                                className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 text-[#DC2626]"
                              >
                                <AlertCircle className="w-4 h-4" />
                              </span>
                            ) : isCorrect || isPracticed ? (
                              <span
                                aria-hidden="true"
                                className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 w-5 h-5 rounded-full flex items-center justify-center ${
                                  isKaraokeCursor || isSelected
                                    ? 'bg-white/20 text-white'
                                    : 'bg-[#0D6E52] text-white'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                              </span>
                            ) : null}
                            <span
                              dir="rtl"
                              lang="ar"
                              className={`font-mushaf leading-relaxed select-none text-center w-full pl-5 pr-2 ${
                                item.arabic.length > 24
                                  ? 'text-[23px] sm:text-3xl'
                                  : 'text-[27px] sm:text-4xl'
                              }`}
                            >
                              {item.arabic}
                            </span>
                            {showLatin && (
                              <span
                                dir="ltr"
                                className={`mt-1 text-xs sm:text-sm font-bold tracking-wide text-center ${
                                  isWrong
                                    ? 'text-[#B91C1C]'
                                    : isKaraokeCursor || isSelected
                                    ? 'text-[#D1FAE5]'
                                    : 'text-[#0D6E52]'
                                }`}
                              >
                                {item.transliteration}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    displayedRows.map((row, rowIdx) => (
                      <div
                        key={`row-${currentPage.pageNumber}-${rowIdx}`}
                        dir="rtl"
                        className="grid grid-cols-3 gap-2 sm:gap-3"
                      >
                        {row.map((item) => {
                          const flatIdx = tileIndexById.get(item.id) ?? 0;
                          const isSelected = selectedTile.id === item.id;
                          const isPracticed = tappedTileIds.includes(item.id);
                          const isWeak = weakItemIds.includes(item.id);
                          const wordState = karaoke.wordStates[item.id] ?? 'pending';
                          const isKaraokeCursor =
                            karaoke.isHudOpen &&
                            karaoke.cursorIndex === flatIdx &&
                            karaoke.status !== 'completed';
                          const isWrong = wordState === 'wrong';
                          const isCorrect = wordState === 'correct';
                          const shouldShake = karaoke.shakeTileId === item.id;

                          return (
                            <button
                              key={`${item.id}-${shouldShake ? karaoke.shakeNonce : 0}`}
                              ref={(el) => {
                                tileButtonRefs.current[item.id] = el;
                              }}
                              type="button"
                              onClick={() => handleTileClick(item)}
                              aria-label={`Dengarkan ${item.letterName} dibaca ${item.transliteration}`}
                              className={`game-tile relative flex flex-col items-center justify-center rounded-xl sm:rounded-2xl px-1.5 sm:px-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D6E52] ${
                                shouldShake ? 'animate-tile-shake' : ''
                              } ${
                                showLatin
                                  ? 'py-3 sm:py-5'
                                  : 'py-3.5 sm:py-6 min-h-[70px] sm:min-h-[100px]'
                              } ${
                                isWrong
                                  ? 'bg-[#FEF2F2] border-[#DC2626] border-b-[#B91C1C] text-[#B91C1C]'
                                  : isKaraokeCursor || isSelected
                                  ? 'bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white'
                                  : isCorrect || isPracticed
                                  ? 'bg-[#ECF6F2] border-[#86C5B0] border-b-[#57A68C] text-[#13221C]'
                                  : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] hover:bg-[#F9FCFA]'
                              }`}
                            >
                              {isWeak && (
                                <span
                                  aria-label="Ditandai sulit"
                                  className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-2.5 h-2.5 rounded-full bg-[#D99B26]"
                                />
                              )}
                              {isWrong ? (
                                <AlertCircle
                                  aria-label="Salah baca"
                                  className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 w-4 h-4 text-[#DC2626]"
                                />
                              ) : isCorrect || isPracticed ? (
                                <span
                                  aria-hidden="true"
                                  className={`absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center ${
                                    isKaraokeCursor || isSelected
                                      ? 'bg-white/20 text-white'
                                      : 'bg-[#0D6E52] text-white'
                                  }`}
                                >
                                  <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                </span>
                              ) : null}
                              <span
                                lang="ar"
                                className="font-mushaf text-[30px] sm:text-5xl leading-tight select-none"
                              >
                                {item.arabic}
                              </span>
                              {showLatin && (
                                <span
                                  dir="ltr"
                                  className={`mt-1 text-xs sm:text-sm font-bold tracking-wide ${
                                    isWrong
                                      ? 'text-[#B91C1C]'
                                      : isKaraokeCursor || isSelected
                                      ? 'text-[#D1FAE5]'
                                      : 'text-[#0D6E52]'
                                  }`}
                                >
                                  {item.transliteration}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Bottom Book Page Mission Controls */}
              <div className="px-4 sm:px-5 py-3.5 border-t border-[#E8EEEA] bg-[#FBFDFB] flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleCompleteAndContinue}
                  className={`game-tile px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isPageCompleted && !hasNextPage
                      ? 'bg-[#ECF6F2] border-[#86C5B0] border-b-[#57A68C] text-[#0D6E52]'
                      : 'bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white'
                  } ${coachmarkStep === 2 ? 'ring-2 ring-[#0D6E52] ring-offset-2' : ''}`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {!isPageCompleted && hasNextPage
                      ? 'Selesai & Lanjut'
                      : isPageCompleted && hasNextPage
                      ? `Lanjut Hal. ${nextPageNumber}`
                      : isPageCompleted
                      ? 'Halaman Selesai'
                      : `Selesai Hal. ${currentPage.pageNumber}`}
                  </span>
                  {hasNextPage && <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  onClick={() => onStartLevelExam(levelData.level)}
                  className={`game-tile px-4 py-2.5 rounded-xl bg-[#FEF6E0] border-[#D99B26] border-b-[#B47B17] text-[#784F08] text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    coachmarkStep === 3 || (isPageCompleted && !hasNextPage)
                      ? 'ring-2 ring-[#B47B17] ring-offset-2'
                      : ''
                  }`}
                >
                  <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ujian Jilid {levelData.level}</span>
                </button>
              </div>
            </section>
          </div>

          {/* Mobile Compact Audio Strip Immediately Below Book Page */}
          <div className="lg:hidden bg-white border-2 border-[#D6E2DA] rounded-2xl px-3.5 py-2.5 space-y-2">
            {selectedTile.arabic.length > 10 && (
              <div
                dir="rtl"
                lang="ar"
                className="w-full px-3 py-1.5 rounded-xl bg-[#ECF6F2] border border-[#0D6E52]/20 text-[#0D6E52] font-mushaf text-xl text-center leading-relaxed"
              >
                {selectedTile.arabic}
              </div>
            )}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {selectedTile.arabic.length <= 10 && (
                  <span
                    dir="rtl"
                    lang="ar"
                    className={`min-w-10 max-w-[104px] h-10 px-2 rounded-xl bg-[#0D6E52] text-white font-mushaf flex items-center justify-center shrink-0 whitespace-nowrap overflow-hidden ${
                      selectedTile.arabic.length <= 3 ? 'text-2xl' : 'text-base'
                    }`}
                  >
                    {selectedTile.arabic}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#13221C] truncate">
                    {selectedTile.letterName} · {selectedTile.transliteration}
                  </p>
                  <p className="text-[11px] text-[#5B7067] truncate">{zoneInfo.indonesianName}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleReplaySelected(false)}
                  className="game-tile px-3 py-2 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {audioStatus === 'loading'
                      ? 'Memuat...'
                      : audioStatus === 'playing'
                      ? 'Putar...'
                      : 'Dengar'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlowMode((prev) => !prev);
                    handleReplaySelected(true);
                  }}
                  className={`game-tile px-2.5 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                    slowMode
                      ? 'bg-[#ECF6F2] border-[#0D6E52] border-b-[#094D39] text-[#0D6E52]'
                      : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45]'
                  }`}
                >
                  0.7×
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Companion Voice Practice & Makhraj Guide */}
        <aside
          aria-label="Panduan Pengucapan dan Makhraj"
          className="lg:col-span-5 xl:col-span-4 bg-white border-2 border-[#D6E2DA] rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4"
        >
          {/* Desktop-only Active Word Tile Header */}
          {selectedTile.arabic.length > 10 ? (
            <div className="hidden lg:block space-y-2">
              <div
                dir="rtl"
                lang="ar"
                className="w-full px-4 py-3 rounded-2xl bg-[#0D6E52] border-2 border-[#094D39] border-b-4 text-white text-center font-mushaf text-2xl leading-relaxed"
              >
                {selectedTile.arabic}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#13221C] truncate">
                  {selectedTile.letterName}
                </h2>
                <p className="text-sm font-bold text-[#0D6E52]">{selectedTile.transliteration}</p>
                <p className="text-xs text-[#5B7067] truncate">{selectedTile.harakatRule}</p>
              </div>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-3.5">
              <div
                dir="rtl"
                lang="ar"
                className={`min-w-16 max-w-[136px] h-16 px-3 rounded-2xl bg-[#0D6E52] border-2 border-[#094D39] border-b-4 text-white flex items-center justify-center font-mushaf shrink-0 whitespace-nowrap overflow-hidden ${
                  selectedTile.arabic.length <= 3 ? 'text-4xl' : 'text-2xl'
                }`}
              >
                {selectedTile.arabic}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#13221C] truncate">
                  {selectedTile.letterName}
                </h2>
                <p className="text-sm font-bold text-[#0D6E52]">{selectedTile.transliteration}</p>
                <p className="text-xs text-[#5B7067] truncate">{selectedTile.harakatRule}</p>
              </div>
            </div>
          )}

          {/* Desktop-only Audio Buttons */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleReplaySelected(false)}
              className="game-tile flex-1 px-4 py-2.5 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {audioStatus === 'loading'
                  ? 'Memuat...'
                  : audioStatus === 'playing'
                  ? 'Memutar...'
                  : 'Dengar'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSlowMode((prev) => !prev);
                handleReplaySelected(true);
              }}
              className={`game-tile px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                slowMode
                  ? 'bg-[#ECF6F2] border-[#0D6E52] border-b-[#094D39] text-[#0D6E52]'
                  : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45]'
              }`}
            >
              0.7×
            </button>
          </div>

          {/* Self-Learning Voice Record & Compare (Shadowing) */}
          <VoiceShadowPractice
            tileId={selectedTile.id}
            ttsText={selectedTile.ttsText}
            transliteration={selectedTile.transliteration}
            slowMode={slowMode}
            onReferencePlay={() => onAudioPlayed(levelData.level)}
          />

          {/* Mobile-only Collapsible Makhraj Drawer Toggle */}
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              setMobileMakhrajOpen((prev) => !prev);
            }}
            aria-expanded={mobileMakhrajOpen}
            aria-controls="makhraj-guide-panel"
            className="lg:hidden w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#DDE5DF] bg-[#F7FAF8] hover:bg-[#ECF6F2] text-left cursor-pointer transition-colors"
          >
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#13221C]">Panduan Makhraj</p>
              <p className="text-[11px] text-[#5B7067] truncate">
                {zoneInfo.indonesianName} · {selectedTile.harakatRule}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D6E52] shrink-0">
              <span>{mobileMakhrajOpen ? 'Tutup' : 'Lihat'}</span>
              {mobileMakhrajOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
          </button>

          {/* Makhraj Diagram & Articulation Tips */}
          <div
            id="makhraj-guide-panel"
            className={`${mobileMakhrajOpen ? 'block' : 'hidden'} lg:block space-y-3.5`}
          >
            <div className="rounded-xl border border-[#DDE5DF] bg-white overflow-hidden">
              <div className="relative bg-white aspect-[16/10]">
                {!diagramError ? (
                  <img
                    src={MAKHRAJ_DIAGRAM_SRC}
                    alt={`Makhraj ${zoneInfo.indonesianName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setDiagramError(true)}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#F4F9F6] text-xs font-semibold text-[#4B5E56]">
                    {zoneInfo.indonesianName}
                  </div>
                )}
                <div
                  style={{ left: `${zoneInfo.pinX}%`, top: `${zoneInfo.pinY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
                >
                  <span className={`w-6 h-6 rounded-full ${zoneInfo.colorClass} opacity-25 scale-125`} />
                  <span
                    className={`absolute w-3.5 h-3.5 rounded-full ${zoneInfo.colorClass} border-2 border-white shadow`}
                  />
                </div>
              </div>
              <div className="px-3.5 py-2 bg-[#FBFDFB] border-t border-[#EEF2EF] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#13221C]">{zoneInfo.indonesianName}</p>
                  <p className="text-xs text-[#5B7067] leading-snug">{selectedTile.makhrajLabel}</p>
                </div>
                <span className="font-arabic text-base font-bold text-[#0D6E52] shrink-0">
                  {zoneInfo.arabicName}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              <p className="text-[#2B3D35]">{selectedTile.pronunciationTip}</p>
              <p className="rounded-lg bg-[#FEF9EC] border border-[#EAB308]/30 px-3 py-2 text-[#78350F]">
                <span className="font-bold">Hindari:</span> {selectedTile.beginnerWarning}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Tarteel-Style Karaoke Mic & Mini HUD */}
      <FloatingRecitationBar
        isHudOpen={karaoke.isHudOpen}
        status={karaoke.status}
        isSessionActive={karaoke.isSessionActive}
        engine={karaoke.engine}
        browserSpeechSupported={karaoke.browserSpeechSupported}
        activeTile={karaoke.activeCursorTile}
        activeTileIsWrong={karaoke.activeTileIsWrong}
        cursorIndex={karaoke.cursorIndex}
        totalTiles={displayedFlatTiles.length}
        lastHeardText={karaoke.lastHeardText}
        feedbackMessage={karaoke.feedbackMessage}
        errorMessage={karaoke.errorMessage}
        modelProgress={karaoke.modelProgress}
        modelReady={karaoke.modelReady}
        audioLevel={karaoke.audioLevel}
        onToggleListening={karaoke.toggleListening}
        onSwitchEngine={karaoke.switchEngine}
        onListenReference={handleListenKaraokeTarget}
        onSkipWord={karaoke.skipCurrentWord}
        onResetPage={karaoke.resetPageKaraoke}
        onFlushWhisper={karaoke.flushWhisperBuffer}
        onCloseHud={karaoke.closeHud}
      />
    </div>
  );
}
