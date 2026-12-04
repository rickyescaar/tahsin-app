import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCw,
  Volume2,
} from 'lucide-react';
import type { WeakPracticeItem } from '../types/iqro';
import {
  playArabicPronunciation,
  playGameSfx,
  preloadPagePronunciations,
  type AudioPlaybackStatus,
} from '../utils/audioPlayer';
import { VoiceShadowPractice } from './VoiceShadowPractice';

interface WeakLetterDrillViewProps {
  items: WeakPracticeItem[];
  onMarkMastered: (id: string) => void;
  onAudioPlayed: (level: number) => void;
  onBackToBookshelf: () => void;
}

export function WeakLetterDrillView({
  items,
  onMarkMastered,
  onAudioPlayed,
  onBackToBookshelf,
}: WeakLetterDrillViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLatin, setShowLatin] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>('idle');

  // Keep index cleanly within bounds as items are mastered
  useEffect(() => {
    if (items.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= items.length) {
      setCurrentIndex(0);
    }
  }, [items.length, currentIndex]);

  // Preload static MP3s for all items in the weak drill bank
  useEffect(() => {
    if (items.length === 0) return;
    const controller = new AbortController();
    void preloadPagePronunciations(
      items.map((i) => i.ttsText),
      { signal: controller.signal }
    );
    return () => controller.abort();
  }, [items]);

  const currentItem = items[currentIndex] ?? items[0];

  const handlePlay = (forceSlow?: boolean) => {
    if (!currentItem) return;
    const useSlow = forceSlow !== undefined ? forceSlow : slowMode;
    onAudioPlayed(currentItem.level);
    void playArabicPronunciation(currentItem.ttsText, {
      slow: useSlow,
      onStatus: (s) => setAudioStatus(s),
    });
  };

  const handleNextLater = () => {
    playGameSfx('tap');
    if (items.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }
  };

  const handleMastered = () => {
    if (!currentItem) return;
    playGameSfx('correct');
    onMarkMastered(currentItem.id);
  };

  return (
    <div className="max-w-xl mx-auto space-y-4 sm:space-y-5">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playGameSfx('tap');
            onBackToBookshelf();
          }}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#394D45] hover:text-[#0D6E52] min-h-[38px] px-2 -ml-2 rounded-xl cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Rak Buku</span>
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-sm sm:text-base font-extrabold text-[#13221C] truncate">
            Latihan Huruf Sulit
          </h1>
          {items.length > 0 && (
            <p className="text-[11px] font-mono-tabular text-[#5B7067]">
              Kartu {Math.min(currentIndex + 1, items.length)}/{items.length} tersisa
            </p>
          )}
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              setShowLatin((prev) => !prev);
            }}
            aria-pressed={showLatin}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              showLatin
                ? 'bg-[#ECF6F2] border-[#0D6E52]/40 text-[#0D6E52]'
                : 'bg-white border-[#DCE5DF] text-[#4B5E56] hover:bg-[#EFF5F1]'
            }`}
          >
            {showLatin ? (
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{showLatin ? 'Latin: Aktif' : 'Latin: Mati'}</span>
          </button>
        ) : (
          <div className="w-16" aria-hidden="true" />
        )}
      </div>

      {/* Completed / Empty State */}
      {items.length === 0 || !currentItem ? (
        <section className="bg-white border-2 border-[#0D6E52] rounded-2xl p-6 sm:p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#0D6E52] mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#13221C]">
              MasyaAllah! Semua Sudah Lancar
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5E56]">
              Daftar huruf sulit Anda sudah bersih. Anda bisa menandai huruf baru kapan saja saat membaca.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              onBackToBookshelf();
            }}
            className="game-tile px-6 py-3 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold cursor-pointer"
          >
            Kembali ke Rak Buku
          </button>
        </section>
      ) : (
        <section className="bg-white border-2 border-[#D6E2DA] rounded-2xl p-4 sm:p-6 space-y-4">
          {/* Card Meta */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0D6E52] bg-[#ECF6F2] border border-[#0D6E52]/20 px-2.5 py-1 rounded-lg">
              Jilid {currentItem.level}
            </span>
            <span className="font-mono-tabular font-bold text-[#92400E] bg-[#FEF6E0] border border-[#E5C97B] px-2.5 py-1 rounded-lg">
              {currentItem.wrongCount > 1
                ? `Perlu Fokus (${currentItem.wrongCount}×)`
                : 'Ditandai Sulit'}
            </span>
          </div>

          {/* Main Arabic Flashcard */}
          <button
            type="button"
            onClick={() => handlePlay(false)}
            aria-label={`Putar bacaan ${currentItem.letterName}`}
            className="game-tile w-full rounded-2xl bg-[#F4FBF8] hover:bg-[#ECF6F2] border-2 border-[#0D6E52]/30 border-b-4 border-b-[#0D6E52]/40 px-4 py-7 sm:py-9 text-center cursor-pointer space-y-2"
          >
            <p
              dir="rtl"
              lang="ar"
              className={`font-arabic font-bold text-[#13221C] leading-relaxed select-none ${
                currentItem.arabic.length > 20
                  ? 'text-2xl sm:text-4xl'
                  : currentItem.arabic.length > 10
                  ? 'text-3xl sm:text-5xl'
                  : 'text-5xl sm:text-6xl'
              }`}
            >
              {currentItem.arabic}
            </p>
            {showLatin && (
              <p className="text-sm sm:text-base font-extrabold text-[#0D6E52]">
                {currentItem.letterName} · {currentItem.transliteration}
              </p>
            )}
          </button>

          {/* Audio Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlay(false)}
              className="game-tile flex-1 px-4 py-2.5 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {audioStatus === 'loading'
                  ? 'Memuat...'
                  : audioStatus === 'playing'
                  ? 'Memutar...'
                  : 'Dengar Contoh'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSlowMode((prev) => !prev);
                handlePlay(true);
              }}
              className={`game-tile px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                slowMode
                  ? 'bg-[#ECF6F2] border-[#0D6E52] border-b-[#094D39] text-[#0D6E52]'
                  : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45]'
              }`}
            >
              0.7×
            </button>
          </div>

          {/* Built-in Shadowing Practice */}
          <VoiceShadowPractice
            tileId={`weak-${currentItem.id}`}
            ttsText={currentItem.ttsText}
            transliteration={currentItem.transliteration}
            slowMode={slowMode}
            onReferencePlay={() => onAudioPlayed(currentItem.level)}
          />

          {/* Makhraj & Correction Tip */}
          <div className="rounded-xl bg-[#FEF9EC] border border-[#EAB308]/35 px-3.5 py-2.5 text-xs leading-relaxed text-[#78350F] space-y-0.5">
            <p className="font-bold">{currentItem.makhrajLabel}</p>
            <p>{currentItem.hint}</p>
          </div>

          {/* Drill Resolution Controls */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleNextLater}
              disabled={items.length <= 1}
              className="game-tile px-3.5 py-3 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] hover:bg-[#F7F9F7] disabled:opacity-45 text-[#394D45] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ulangi Nanti</span>
            </button>

            <button
              type="button"
              onClick={handleMastered}
              className="game-tile px-3.5 py-3 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sudah Lancar</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
