import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  UserRound,
  Volume2,
} from 'lucide-react';
import type { OnboardingPhase } from '../types/iqro';
import { playArabicPronunciation, playGameSfx } from '../utils/audioPlayer';
import { normalizeQuickSetupName, validateProfileForm } from '../utils/iqroLogic';

interface OnboardingFlowProps {
  phase: Exclude<OnboardingPhase, 'app'>;
  initialName: string;
  initialGoal: number;
  isAuthenticated: boolean;
  authEmail?: string;
  authBusy: boolean;
  authNotice: string | null;
  onStartGuestSetup: () => void;
  onBackToWelcome: () => void;
  onSignInGoogle: () => void;
  onCompleteSetup: (prefs: { displayName: string; dailyGoalPages: number }) => Promise<void>;
}

interface MiniTryoutTile {
  id: string;
  arabic: string;
  transliteration: string;
  letterName: string;
  makhrajShort: string;
  ttsText: string;
}

const MINI_TRYOUT_TILES: MiniTryoutTile[] = [
  {
    id: 'try-alif',
    arabic: 'اَ',
    transliteration: 'a',
    letterName: 'Alif',
    makhrajShort: 'Pangkal tenggorokan · pendek & bersih',
    ttsText: 'أَ',
  },
  {
    id: 'try-ba',
    arabic: 'بَ',
    transliteration: 'ba',
    letterName: 'Ba',
    makhrajShort: 'Kedua bibir · rapatkan lalu lepas',
    ttsText: 'بَ',
  },
];

const DAILY_GOAL_PRESETS: { pages: number; label: string }[] = [
  { pages: 1, label: 'Ringan' },
  { pages: 2, label: 'Santai' },
  { pages: 3, label: 'Rutin' },
  { pages: 5, label: 'Cepat' },
];

export function OnboardingFlow({
  phase,
  initialName,
  initialGoal,
  isAuthenticated,
  authEmail,
  authBusy,
  authNotice,
  onStartGuestSetup,
  onBackToWelcome,
  onSignInGoogle,
  onCompleteSetup,
}: OnboardingFlowProps) {
  const [activeTileId, setActiveTileId] = useState<string | null>(null);
  const [triedTileIds, setTriedTileIds] = useState<string[]>([]);
  const [playingAudio, setPlayingAudio] = useState(false);

  const [nickname, setNickname] = useState(
    initialName === 'Santri Baru' ? '' : initialName
  );
  const [dailyGoal, setDailyGoal] = useState(initialGoal || 2);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && initialName && initialName !== 'Santri Baru') {
      setNickname(initialName);
    }
  }, [isAuthenticated, initialName]);

  const activeTile = MINI_TRYOUT_TILES.find((t) => t.id === activeTileId) ?? null;

  const handleTryoutTap = (tile: MiniTryoutTile) => {
    playGameSfx('tap');
    setActiveTileId(tile.id);
    setTriedTileIds((prev) => (prev.includes(tile.id) ? prev : [...prev, tile.id]));
    void playArabicPronunciation(tile.ttsText, {
      onStatus: (st) => setPlayingAudio(st === 'loading' || st === 'playing'),
    });
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSetupError(null);
    const resolvedName = normalizeQuickSetupName(nickname, 'Santri Baru');
    const check = validateProfileForm({
      displayName: resolvedName,
      bio: '',
      dailyGoalPages: dailyGoal,
    });
    if (!check.valid || !check.sanitized) {
      setSetupError(check.error ?? 'Periksa nama dan target harian Anda.');
      return;
    }

    setSubmitting(true);
    try {
      playGameSfx('win');
      await onCompleteSetup({
        displayName: check.sanitized.displayName,
        dailyGoalPages: check.sanitized.dailyGoalPages,
      });
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-[#13221C] flex flex-col">
      {/* Clean Top Brand Strip */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between">
        <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#0D6E52]">
          Tahsin <span className="text-xs font-semibold text-[#5B7067] ml-1">Belajar Iqra Mandiri</span>
        </span>
        <span className="text-xs font-mono-tabular font-semibold text-[#5B7067]">
          {phase === 'welcome' ? 'Langkah 1/2' : 'Langkah 2/2'}
        </span>
      </header>

      {/* Main Split Stage (Desktop 2-Column / Mobile Thumb-First Vertical) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-8 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Brand Value + Interactive Mini Arabic Tile Tryout (hidden on mobile during step 2 so form is top-of-screen) */}
          <section
            className={`lg:col-span-7 bg-white border-2 border-[#D6E2DA] rounded-2xl sm:rounded-3xl p-4 sm:p-7 flex-col justify-between gap-3.5 sm:gap-6 ${
              phase === 'setup' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="space-y-1 sm:space-y-2">
              <p className="text-xs font-mono-tabular font-bold text-[#0D6E52]">
                Tahsin · Kurikulum Mandiri Jilid 1–6
              </p>
              <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-[#13221C] leading-tight [text-wrap:balance]">
                Belajar Iqra mandiri dari nol tanpa guru
              </h1>
              <p className="hidden sm:block text-sm text-[#4B5E56]">
                Baca langsung tanpa teks latin, ketuk huruf untuk dengar audio &amp; makhraj, lalu rekam suaramu untuk mengecek bacaan.
              </p>
            </div>

            {/* Interactive Tryout Board */}
            <div className="rounded-2xl bg-[#F4F8F5] border-2 border-[#DDE7E0] p-3.5 sm:p-5 space-y-2.5 sm:space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#13221C] flex items-center gap-1.5">
                  <Volume2
                    className={`w-4 h-4 text-[#0D6E52] ${playingAudio ? 'scale-110' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Coba ketuk ubin huruf di bawah</span>
                </span>
                <span className="text-xs font-mono-tabular font-bold text-[#0D6E52]">
                  {triedTileIds.length}/{MINI_TRYOUT_TILES.length}
                </span>
              </div>

              <div dir="rtl" className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {MINI_TRYOUT_TILES.map((tile) => {
                  const isActive = activeTileId === tile.id;
                  const isTried = triedTileIds.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTryoutTap(tile)}
                      aria-label={`Coba dengarkan ${tile.letterName} dibaca ${tile.transliteration}`}
                      className={`game-tile relative rounded-2xl py-3.5 sm:py-6 px-3 sm:px-4 flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D6E52] ${
                        isActive
                          ? 'bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white'
                          : isTried
                          ? 'bg-[#ECF6F2] border-[#86C5B0] border-b-[#57A68C] text-[#13221C]'
                          : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] hover:bg-[#FAFCFB]'
                      }`}
                    >
                      {isTried && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-5 h-5 rounded-full flex items-center justify-center ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#0D6E52] text-white'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                      <span lang="ar" className="font-arabic text-4xl sm:text-6xl font-bold select-none">
                        {tile.arabic}
                      </span>
                      <span
                        className={`mt-1 text-sm font-bold ${
                          isActive ? 'text-white/95' : 'text-[#0D6E52]'
                        }`}
                      >
                        {tile.transliteration}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Tryout Feedback */}
              <div className="min-h-[38px] sm:min-h-[44px] flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-[#DCE6DF]">
                {activeTile ? (
                  <div className="text-xs sm:text-sm text-[#13221C]">
                    <span className="font-bold text-[#0D6E52]">
                      {activeTile.letterName} ({activeTile.transliteration})
                    </span>
                    <span className="text-[#4B5E56]"> · {activeTile.makhrajShort}</span>
                  </div>
                ) : (
                  <p className="text-xs text-[#5B7067]">
                    Ketuk salah satu huruf untuk langsung mendengar suara.
                  </p>
                )}
              </div>
            </div>

            {/* Quiet 3-item summary strip (desktop / tablet) */}
            <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#5B7067]">
              <span>6 Level Bertahap</span>
              <span aria-hidden="true">·</span>
              <span>Ujian Berbatas Waktu</span>
              <span aria-hidden="true">·</span>
              <span>Laporan Harian &amp; Medali</span>
            </div>
          </section>

          {/* Right Column: Action Card (Welcome Entry OR 1-Step Quick Setup) */}
          <section className="lg:col-span-5 bg-white border-2 border-[#D6E2DA] rounded-2xl sm:rounded-3xl p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-6">
            {phase === 'welcome' ? (
              <>
                <div className="space-y-1 sm:space-y-2">
                  <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-[#13221C]">
                    Siap mulai belajar?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4B5E56]">
                    Langsung coba sebagai tamu, atau masuk Google untuk sinkronisasi cloud.
                  </p>
                </div>

                {authNotice && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 rounded-xl bg-[#FEF9EC] border border-[#EAB308]/40 text-[#92400E] text-xs font-medium"
                  >
                    {authNotice}
                  </div>
                )}

                <div className="space-y-3 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      playGameSfx('tap');
                      onStartGuestSetup();
                    }}
                    className="game-tile w-full min-h-[52px] px-5 py-3.5 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Mulai Sebagai Tamu</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playGameSfx('tap');
                      onSignInGoogle();
                    }}
                    disabled={authBusy}
                    className="game-tile w-full min-h-[52px] px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F7FBF9] border-[#CBD7CF] border-b-[#B5C6BC] disabled:opacity-60 text-[#13221C] text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Cloud className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
                    <span>{authBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                  </button>

                  <p className="text-center text-xs text-[#5B7067] pt-1">
                    Anda tetap dapat menghubungkan Google kapan saja lewat menu Profil.
                  </p>
                </div>
              </>
            ) : (
              <form onSubmit={handleSetupSubmit} className="flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold tracking-tight text-[#13221C]">
                      Atur Profil Cepat
                    </h2>
                    {!isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => {
                          playGameSfx('tap');
                          onBackToWelcome();
                        }}
                        className="text-xs font-bold text-[#4B5E56] hover:text-[#13221C] flex items-center gap-1 cursor-pointer min-h-[36px] px-2"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Kembali</span>
                      </button>
                    )}
                  </div>

                  {isAuthenticated && authEmail && (
                    <p className="text-xs font-medium text-[#0D6E52]">
                      Terhubung dengan {authEmail}
                    </p>
                  )}

                  {/* Nickname */}
                  <div>
                    <label
                      htmlFor="onboarding-name"
                      className="block text-xs font-bold text-[#394D45]"
                    >
                      Nama Panggilan
                    </label>
                    <input
                      id="onboarding-name"
                      type="text"
                      maxLength={80}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Contoh: Aisyah atau Budi"
                      className="mt-1.5 w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm font-semibold text-[#13221C] focus:outline-none focus:border-[#0D6E52]"
                    />
                  </div>

                  {/* Daily Goal Preset Tiles */}
                  <div>
                    <span className="block text-xs font-bold text-[#394D45] mb-2">
                      Target Halaman per Hari
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {DAILY_GOAL_PRESETS.map((preset) => {
                        const selected = dailyGoal === preset.pages;
                        return (
                          <button
                            key={preset.pages}
                            type="button"
                            onClick={() => {
                              playGameSfx('tap');
                              setDailyGoal(preset.pages);
                            }}
                            aria-pressed={selected}
                            className={`game-tile min-h-[54px] px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer ${
                              selected
                                ? 'bg-[#ECF6F2] border-[#0D6E52] border-b-[#084C38] text-[#0D6E52]'
                                : 'bg-white border-[#D6E2DA] border-b-[#BFCFC5] text-[#13221C] hover:bg-[#F9FCFA]'
                            }`}
                          >
                            <span className="font-mono-tabular text-sm font-extrabold">
                              {preset.pages} Hal
                            </span>
                            <span className="text-xs font-semibold opacity-80">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {setupError && (
                    <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                      {setupError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="game-tile w-full min-h-[52px] px-5 py-3.5 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] disabled:opacity-60 text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{submitting ? 'Menyiapkan...' : 'Mulai Jilid 1'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
