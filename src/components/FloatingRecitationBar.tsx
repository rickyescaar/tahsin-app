import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import type { IqroTile } from '../types/iqro';
import type {
  RecitationEngine,
  RecitationSessionStatus,
} from '../hooks/useRecitationKaraoke';

interface FloatingRecitationBarProps {
  isHudOpen: boolean;
  status: RecitationSessionStatus;
  isSessionActive: boolean;
  engine: RecitationEngine;
  browserSpeechSupported: boolean;
  activeTile: IqroTile | null;
  activeTileIsWrong: boolean;
  cursorIndex: number;
  totalTiles: number;
  lastHeardText: string;
  feedbackMessage: string;
  errorMessage: string | null;
  modelProgress: number;
  modelReady: boolean;
  audioLevel: number;
  onToggleListening: () => void;
  onSwitchEngine: (engine: RecitationEngine) => void;
  onListenReference: () => void;
  onSkipWord: () => void;
  onResetPage: () => void;
  onFlushWhisper: () => void;
  onCloseHud: () => void;
}

export function FloatingRecitationBar({
  isHudOpen,
  status,
  isSessionActive,
  engine,
  browserSpeechSupported,
  activeTile,
  activeTileIsWrong,
  cursorIndex,
  totalTiles,
  lastHeardText,
  feedbackMessage,
  errorMessage,
  modelProgress,
  modelReady,
  audioLevel,
  onToggleListening,
  onSwitchEngine,
  onListenReference,
  onSkipWord,
  onResetPage,
  onFlushWhisper,
  onCloseHud,
}: FloatingRecitationBarProps) {
  const statusLabel =
    status === 'loading_model'
      ? `Unduh Tarteel AI ${modelProgress}%`
      : status === 'processing'
      ? 'Menilai bacaan...'
      : status === 'completed'
      ? 'Halaman selesai'
      : status === 'error'
      ? 'Perlu perhatian'
      : activeTileIsWrong
      ? 'Ulangi kata ini'
      : status === 'listening'
      ? 'Menyimak bacaan'
      : 'Siap menyimak';

  const waveHeights = [
    Math.max(20, Math.round(audioLevel * 100)),
    Math.max(32, Math.round(audioLevel * 85 + (status === 'listening' ? 18 : 0))),
    Math.max(24, Math.round(audioLevel * 95 + (status === 'listening' ? 10 : 0))),
    Math.max(18, Math.round(audioLevel * 75)),
  ];

  return (
    <div
      aria-label="Kontrol Mikrofon Karaoke Bacaan"
      className="fixed bottom-[76px] right-4 md:bottom-6 md:right-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none"
    >
      {/* Expandable Compact Floating Karaoke HUD */}
      {isHudOpen && (
        <div className="pointer-events-auto w-[min(calc(100vw-2rem),356px)] rounded-2xl bg-white/95 backdrop-blur-md border-2 border-[#CBDAD0] shadow-xl shadow-[#13221C]/10 p-3.5 space-y-2.5">
          {/* Row 1: Status + Free Engine Switcher + Close */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {status === 'loading_model' || status === 'processing' ? (
                <Loader2 className="w-4 h-4 text-[#0D6E52] animate-spin shrink-0" aria-hidden="true" />
              ) : status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
              ) : activeTileIsWrong || status === 'error' ? (
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    status === 'listening' ? 'bg-[#DC2626] animate-pulse' : 'bg-[#0D6E52]'
                  }`}
                />
              )}
              <span
                className={`text-xs font-extrabold truncate ${
                  activeTileIsWrong || status === 'error' ? 'text-[#B91C1C]' : 'text-[#13221C]'
                }`}
              >
                {statusLabel}
              </span>
              <span className="text-[11px] font-mono-tabular text-[#5B7067] shrink-0">
                · {Math.min(cursorIndex + 1, totalTiles)}/{totalTiles}
              </span>
            </div>

            <button
              type="button"
              onClick={onCloseHud}
              aria-label="Tutup panel mikrofon karaoke"
              className="w-7 h-7 rounded-lg text-[#5B7067] hover:text-[#13221C] hover:bg-[#EFF5F1] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Row 2: 100% Free Engine Segmented Selector */}
          <div
            role="group"
            aria-label="Pilih mesin pengenal suara gratis"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2F6F3] border border-[#DCE5DF]"
          >
            <button
              type="button"
              onClick={() => onSwitchEngine('browser')}
              disabled={!browserSpeechSupported}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                engine === 'browser'
                  ? 'bg-white text-[#0D6E52] shadow-xs'
                  : 'text-[#4B5E56] hover:text-[#13221C]'
              }`}
            >
              Instan (Browser)
            </button>
            <button
              type="button"
              onClick={() => onSwitchEngine('whisper')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-1 ${
                engine === 'whisper'
                  ? 'bg-white text-[#0D6E52] shadow-xs'
                  : 'text-[#4B5E56] hover:text-[#13221C]'
              }`}
            >
              {!modelReady && <Download className="w-3 h-3 shrink-0" aria-hidden="true" />}
              <span>Tarteel AI (Offline)</span>
            </button>
          </div>

          {/* Model Download Progress (only when downloading Tarteel ONNX weights once) */}
          {status === 'loading_model' && (
            <div className="space-y-1.5 rounded-xl bg-[#F4F9F6] border border-[#CFE3D9] px-3 py-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#0D6E52]">
                <span>Menyiapkan Tarteel Whisper (~102 MB)</span>
                <span className="font-mono-tabular">{modelProgress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#DCE9E2] overflow-hidden">
                <div
                  className="h-full bg-[#0D6E52] transition-all duration-200"
                  style={{ width: `${Math.max(4, modelProgress)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#4B5E56]">
                100% gratis di browser. Cukup diunduh 1 kali lalu tersimpan permanen.
              </p>
            </div>
          )}

          {/* Error Recovery Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs text-[#B91C1C] space-y-2"
            >
              <p className="font-semibold leading-snug">{errorMessage}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleListening}
                  className="text-xs font-extrabold text-[#B91C1C] hover:underline cursor-pointer"
                >
                  Coba Lagi
                </button>
                {engine === 'browser' && (
                  <button
                    type="button"
                    onClick={() => onSwitchEngine('whisper')}
                    className="text-xs font-extrabold text-[#0D6E52] hover:underline cursor-pointer"
                  >
                    Coba Mode Tarteel AI Offline →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Target Word Preview & Live Audio Level */}
          {activeTile && status !== 'loading_model' && (
            <div
              className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2.5 ${
                activeTileIsWrong
                  ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                  : 'bg-[#F8FBF9] border-[#DDE7E1]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#5B7067]">
                  {activeTileIsWrong ? 'Baca ulang kata ini:' : 'Target sekarang:'}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className={`font-mushaf text-2xl font-bold leading-snug truncate ${
                    activeTileIsWrong ? 'text-[#B91C1C]' : 'text-[#0D6E52]'
                  }`}
                >
                  {activeTile.arabic}
                </p>
                {lastHeardText && (
                  <p className="text-[11px] text-[#4B5E56] truncate">
                    Terdengar:{' '}
                    <span dir="rtl" lang="ar" className="font-arabic font-bold text-[#13221C]">
                      {lastHeardText}
                    </span>
                  </p>
                )}
              </div>

              {/* Compact Audio Meter when Listening */}
              {status === 'listening' && (
                <div
                  aria-hidden="true"
                  className="flex items-end gap-0.5 h-7 px-2 py-1 rounded-lg bg-white border border-[#DCE5DF] shrink-0"
                >
                  {waveHeights.map((pct, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full bg-[#0D6E52] transition-all duration-100"
                      style={{ height: `${Math.min(100, pct)}%` }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Concise Contextual Feedback */}
          {feedbackMessage && !errorMessage && status !== 'loading_model' && (
            <p
              className={`text-[11px] font-semibold leading-snug ${
                activeTileIsWrong ? 'text-[#B91C1C]' : 'text-[#4B5E56]'
              }`}
            >
              {feedbackMessage}
            </p>
          )}

          {/* Row 3: Quick Actions (Listen Reference, Manual Flush for Whisper, Skip, Reset) */}
          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <div className="flex items-center gap-1.5">
              {activeTile && (
                <button
                  type="button"
                  onClick={onListenReference}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#ECF6F2] hover:bg-[#DCF0E8] border border-[#0D6E52]/25 text-[#0D6E52] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Dengar</span>
                </button>
              )}

              {engine === 'whisper' && status === 'listening' && modelReady && (
                <button
                  type="button"
                  onClick={onFlushWhisper}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#0D6E52] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <span>Nilai</span>
                </button>
              )}

              {activeTile && (
                <button
                  type="button"
                  onClick={onSkipWord}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#F3F7F4] border border-[#D4DFD7] text-[#394D45] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Lewati</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onResetPage}
              aria-label="Ulangi karaoke dari awal halaman"
              className="inline-flex items-center gap-1 min-h-[36px] px-2 py-1.5 rounded-lg text-[#5B7067] hover:text-[#13221C] hover:bg-[#EFF5F1] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ulang</span>
            </button>
          </div>
        </div>
      )}

      {/* Tarteel-Style Icon-Only Floating Mic FAB (Bottom-Right Thumb Zone) */}
      <button
        type="button"
        onClick={onToggleListening}
        aria-label={
          isSessionActive
            ? 'Hentikan simak bacaan karaoke'
            : 'Mulai simak bacaan karaoke dengan mikrofon'
        }
        title={isSessionActive ? 'Hentikan mikrofon' : 'Simak bacaan'}
        aria-pressed={isSessionActive}
        className={`pointer-events-auto relative w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D6E52] ${
          isSessionActive
            ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-[#DC2626]/30'
            : 'bg-[#0D6E52] hover:bg-[#0A5942] text-white shadow-[#0D6E52]/30'
        }`}
      >
        {isSessionActive ? (
          <MicOff className="w-6 h-6 shrink-0" aria-hidden="true" />
        ) : (
          <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
