import { useCallback, useEffect, useRef, useState } from 'react';
import type { IqroTile } from '../types/iqro';
import { playGameSfx, stopPronunciationAudio } from '../utils/audioPlayer';
import { evaluateRecitationAgainstTiles } from '../utils/recitationMatcher';

export type RecitationEngine = 'browser' | 'whisper';
export type RecitationWordStatus = 'pending' | 'correct' | 'wrong';
export type RecitationSessionStatus =
  | 'idle'
  | 'loading_model'
  | 'listening'
  | 'processing'
  | 'completed'
  | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const ENGINE_STORAGE_KEY = 'tahsin_recitation_engine_v1';

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function loadSavedEngine(): RecitationEngine {
  try {
    const saved = localStorage.getItem(ENGINE_STORAGE_KEY);
    if (saved === 'browser' || saved === 'whisper') return saved;
  } catch {
    // Ignore storage errors
  }
  return getSpeechRecognitionCtor() ? 'browser' : 'whisper';
}

function downsampleBuffer(
  buffer: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number = 16000
): Float32Array {
  if (inputSampleRate === targetSampleRate) {
    return new Float32Array(buffer);
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.max(1, Math.round(buffer.length / ratio));
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;

  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count += 1;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult += 1;
    offsetBuffer = nextOffsetBuffer;
  }

  return result;
}

function concatFloat32Arrays(chunks: Float32Array[]): Float32Array {
  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Float32Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function triggerErrorHaptic() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([120, 60, 120]);
    }
  } catch {
    // Ignore unsupported vibration environments (e.g. iOS Safari)
  }
}

interface UseRecitationKaraokeOptions {
  pageKey: string;
  tiles: IqroTile[];
  onTileMatched?: (tile: IqroTile) => void;
  onCursorTileChange?: (tile: IqroTile) => void;
}

export function useRecitationKaraoke({
  pageKey,
  tiles,
  onTileMatched,
  onCursorTileChange,
}: UseRecitationKaraokeOptions) {
  const browserSpeechSupported = getSpeechRecognitionCtor() !== null;
  const [engine, setEngineState] = useState<RecitationEngine>(() => loadSavedEngine());
  const [isHudOpen, setIsHudOpen] = useState(false);
  const [status, setStatus] = useState<RecitationSessionStatus>('idle');
  const [cursorIndex, setCursorIndex] = useState(0);
  const [wordStates, setWordStates] = useState<Record<string, RecitationWordStatus>>({});
  const [shakeTileId, setShakeTileId] = useState<string | null>(null);
  const [shakeNonce, setShakeNonce] = useState(0);
  const [lastHeardText, setLastHeardText] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [modelProgress, setModelProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const cursorIndexRef = useRef(cursorIndex);
  cursorIndexRef.current = cursorIndex;
  const onTileMatchedRef = useRef(onTileMatched);
  onTileMatchedRef.current = onTileMatched;
  const onCursorTileChangeRef = useRef(onCursorTileChange);
  onCursorTileChangeRef.current = onCursorTileChange;

  const sessionActiveRef = useRef(false);
  const mutedUntilRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const workerRequestIdRef = useRef(0);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const speechChunksRef = useRef<Float32Array[]>([]);
  const isSpeakingRef = useRef(false);
  const lastVoiceTimestampRef = useRef(0);
  const speechStartTimestampRef = useRef(0);
  const workerBusyRef = useRef(false);

  const cleanupAudioCapture = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    speechChunksRef.current = [];
    isSpeakingRef.current = false;
    workerBusyRef.current = false;
    setAudioLevel(0);
  }, []);

  const cleanupBrowserRecognition = useCallback(() => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // Ignore abort errors
      }
    }
  }, []);

  const stopSession = useCallback(() => {
    sessionActiveRef.current = false;
    cleanupBrowserRecognition();
    cleanupAudioCapture();
    setStatus((prev) => (prev === 'completed' ? 'completed' : 'idle'));
  }, [cleanupAudioCapture, cleanupBrowserRecognition]);

  const handleTranscriptEvaluated = useCallback(
    (candidates: string[], isFinal: boolean) => {
      if (!sessionActiveRef.current) return;
      if (Date.now() < mutedUntilRef.current) return;

      const currentTiles = tilesRef.current;
      const curIdx = cursorIndexRef.current;
      if (curIdx >= currentTiles.length) return;

      const cleanCandidates = candidates.map((c) => c.trim()).filter(Boolean);
      if (cleanCandidates.length === 0) return;

      let bestOutcome = evaluateRecitationAgainstTiles(
        currentTiles,
        curIdx,
        cleanCandidates[0],
        isFinal
      );

      for (let i = 1; i < cleanCandidates.length; i++) {
        const alt = evaluateRecitationAgainstTiles(
          currentTiles,
          curIdx,
          cleanCandidates[i],
          isFinal
        );
        if (
          alt.matchedIndices.length > bestOutcome.matchedIndices.length ||
          (alt.matchedIndices.length === bestOutcome.matchedIndices.length &&
            alt.similarityScore > bestOutcome.similarityScore)
        ) {
          bestOutcome = alt;
        }
      }

      if (bestOutcome.normalizedHeard) {
        setLastHeardText(bestOutcome.normalizedHeard);
      }

      if (bestOutcome.matchedIndices.length > 0) {
        playGameSfx('correct');
        setWordStates((prev) => {
          const next = { ...prev };
          for (const idx of bestOutcome.matchedIndices) {
            const matchedTile = currentTiles[idx];
            if (matchedTile) {
              next[matchedTile.id] = 'correct';
              onTileMatchedRef.current?.(matchedTile);
            }
          }
          return next;
        });
        setShakeTileId(null);
        setFeedbackMessage('Bacaan tepat! Lanjut ke kata berikutnya.');

        const nextIdx = bestOutcome.nextCursorIndex;
        cursorIndexRef.current = nextIdx;
        setCursorIndex(nextIdx);

        if (nextIdx >= currentTiles.length) {
          playGameSfx('win');
          setFeedbackMessage('Alhamdulillah! Seluruh halaman selesai dibaca.');
          sessionActiveRef.current = false;
          cleanupBrowserRecognition();
          cleanupAudioCapture();
          setStatus('completed');
        } else {
          const nextTile = currentTiles[nextIdx];
          if (nextTile) {
            onCursorTileChangeRef.current?.(nextTile);
          }
        }
        return;
      }

      if (bestOutcome.isMismatch) {
        const activeTile = currentTiles[curIdx];
        if (!activeTile) return;
        triggerErrorHaptic();
        playGameSfx('wrong');
        setWordStates((prev) => ({ ...prev, [activeTile.id]: 'wrong' }));
        setShakeTileId(activeTile.id);
        setShakeNonce((n) => n + 1);
        setFeedbackMessage(
          `Belum tepat pada "${activeTile.transliteration}". Ulangi kata ini atau ketuk Dengar.`
        );
      }
    },
    [cleanupAudioCapture, cleanupBrowserRecognition]
  );

  const ensureWhisperWorker = useCallback((): Worker => {
    if (workerRef.current) return workerRef.current;

    const worker = new Worker(
      new URL('../workers/whisperQuranWorker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.addEventListener('message', (event: MessageEvent<Record<string, unknown>>) => {
      const data = event.data;
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'progress') {
        const pct = typeof data.progress === 'number' ? data.progress : 0;
        setModelProgress(pct);
      } else if (data.type === 'ready') {
        setModelReady(true);
        setModelProgress(100);
        if (sessionActiveRef.current) {
          setStatus('listening');
          setFeedbackMessage('Model Tarteel siap! Bacalah kata yang disorot.');
        }
      } else if (data.type === 'result') {
        workerBusyRef.current = false;
        const text = typeof data.text === 'string' ? data.text : '';
        if (sessionActiveRef.current) {
          setStatus('listening');
        }
        if (text) {
          handleTranscriptEvaluated([text], true);
        }
      } else if (data.type === 'error') {
        workerBusyRef.current = false;
        const msg =
          typeof data.message === 'string'
            ? data.message
            : 'Gagal memuat model Tarteel Whisper di browser.';
        setErrorMessage(msg);
        if (sessionActiveRef.current) {
          setStatus('error');
          cleanupAudioCapture();
          sessionActiveRef.current = false;
        }
      }
    });

    workerRef.current = worker;
    return worker;
  }, [cleanupAudioCapture, handleTranscriptEvaluated]);

  const flushWhisperBuffer = useCallback(() => {
    if (!sessionActiveRef.current || workerBusyRef.current) return;
    if (speechChunksRef.current.length === 0) return;

    const merged = concatFloat32Arrays(speechChunksRef.current);
    speechChunksRef.current = [];
    isSpeakingRef.current = false;

    // Require at least 0.25s of audio at 16kHz
    if (merged.length < 4000) return;

    const worker = ensureWhisperWorker();
    workerBusyRef.current = true;
    workerRequestIdRef.current += 1;
    setStatus('processing');
    setFeedbackMessage('Menilai bacaan dengan Tarteel Whisper...');
    worker.postMessage(
      {
        type: 'transcribe',
        requestId: workerRequestIdRef.current,
        audio: merged,
      },
      [merged.buffer]
    );
  }, [ensureWhisperWorker]);

  const startBrowserEngine = useCallback(async () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMessage(
        'Browser ini belum mendukung Web Speech API. Silakan pilih mode Tarteel AI Offline.'
      );
      setStatus('error');
      sessionActiveRef.current = false;
      return;
    }

    // Trigger native microphone permission dialog first so Chrome/Safari prompts reliably
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        for (const track of probeStream.getTracks()) {
          track.stop();
        }
        if (!sessionActiveRef.current) return;
      } catch (err) {
        if (!sessionActiveRef.current) return;
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setErrorMessage('Mikrofon tidak terdeteksi di perangkat ini.');
        } else {
          setErrorMessage(
            'Izin mikrofon diblokir. Klik ikon gembok/mikrofon di bilah alamat browser lalu pilih Izinkan, atau buka aplikasi di tab baru.'
          );
        }
        sessionActiveRef.current = false;
        setStatus('error');
        return;
      }
    }

    const startInstance = () => {
      if (!sessionActiveRef.current) return;
      cleanupBrowserRecognition();

      const rec = new Ctor();
      rec.lang = 'ar-SA';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 3;

      rec.onstart = () => {
        if (!sessionActiveRef.current) return;
        setStatus('listening');
        setErrorMessage(null);
      };

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        if (!sessionActiveRef.current) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (!res || res.length === 0) continue;
          const candidates: string[] = [];
          for (let altIdx = 0; altIdx < res.length; altIdx++) {
            const t = res[altIdx]?.transcript;
            if (t) candidates.push(t);
          }
          handleTranscriptEvaluated(candidates, res.isFinal);
        }
      };

      rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (!sessionActiveRef.current) return;
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage(
            'Layanan suara bawaan browser diblokir di frame ini. Gunakan mode Tarteel AI Offline atau buka di tab baru.'
          );
          sessionActiveRef.current = false;
          setStatus('error');
          return;
        }
        if (event.error === 'network') {
          setErrorMessage(
            'Mode Instan browser butuh internet. Beralih ke mode Tarteel AI Offline bila ingin offline.'
          );
          sessionActiveRef.current = false;
          setStatus('error');
        }
      };

      rec.onend = () => {
        if (sessionActiveRef.current) {
          // Keep streaming smoothly until user stops or finishes page
          window.setTimeout(() => {
            if (sessionActiveRef.current) {
              startInstance();
            }
          }, 180);
        }
      };

      recognitionRef.current = rec;
      try {
        rec.start();
      } catch {
        setErrorMessage('Mikrofon sedang digunakan proses lain. Coba ketuk tombol mikrofon lagi.');
        sessionActiveRef.current = false;
        setStatus('error');
      }
    };

    startInstance();
  }, [cleanupBrowserRecognition, handleTranscriptEvaluated]);

  const startWhisperEngine = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setErrorMessage('Perangkat ini tidak menyediakan akses perekaman mikrofon.');
      sessionActiveRef.current = false;
      setStatus('error');
      return;
    }

    const worker = ensureWhisperWorker();
    if (!modelReady) {
      setStatus('loading_model');
      setFeedbackMessage('Mengunduh model Tarteel Whisper (~102 MB, gratis & cukup 1× unduh)...');
      worker.postMessage({ type: 'load' });
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!sessionActiveRef.current) {
        for (const t of stream.getTracks()) t.stop();
        return;
      }

      mediaStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const SPEECH_RMS_THRESHOLD = 0.018;
      const SILENCE_FLUSH_MS = 850;
      const MAX_UTTERANCE_MS = 6500;

      processor.onaudioprocess = (event: AudioProcessingEvent) => {
        if (!sessionActiveRef.current) return;
        if (Date.now() < mutedUntilRef.current) return;

        const input = event.inputBuffer.getChannelData(0);
        let sumSq = 0;
        for (let i = 0; i < input.length; i++) {
          sumSq += input[i] * input[i];
        }
        const rms = Math.sqrt(sumSq / input.length);
        setAudioLevel(Math.min(1, rms * 10));

        if (!modelReady && workerBusyRef.current) return;

        const now = Date.now();
        if (rms >= SPEECH_RMS_THRESHOLD) {
          if (!isSpeakingRef.current) {
            isSpeakingRef.current = true;
            speechStartTimestampRef.current = now;
            speechChunksRef.current = [];
          }
          lastVoiceTimestampRef.current = now;
          speechChunksRef.current.push(downsampleBuffer(input, ctx.sampleRate, 16000));

          if (now - speechStartTimestampRef.current >= MAX_UTTERANCE_MS) {
            flushWhisperBuffer();
          }
        } else if (isSpeakingRef.current) {
          // Include short trailing tail
          speechChunksRef.current.push(downsampleBuffer(input, ctx.sampleRate, 16000));
          if (now - lastVoiceTimestampRef.current >= SILENCE_FLUSH_MS) {
            flushWhisperBuffer();
          }
        }
      };

      source.connect(processor);
      processor.connect(ctx.destination);

      if (modelReady) {
        setStatus('listening');
        setFeedbackMessage('Menyimak dengan Tarteel Offline. Baca lalu beri jeda singkat.');
      }
    } catch (err) {
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setErrorMessage('Mikrofon tidak terdeteksi di perangkat ini.');
      } else {
        setErrorMessage(
          'Izin mikrofon diblokir. Klik ikon gembok/mikrofon di bilah alamat browser lalu pilih Izinkan, kemudian muat ulang.'
        );
      }
      sessionActiveRef.current = false;
      setStatus('error');
      cleanupAudioCapture();
    }
  }, [cleanupAudioCapture, ensureWhisperWorker, flushWhisperBuffer, modelReady]);

  const startSession = useCallback(
    (overrideEngine?: RecitationEngine) => {
      const targetEngine = overrideEngine ?? engine;
      stopPronunciationAudio();
      cleanupBrowserRecognition();
      cleanupAudioCapture();

      setIsHudOpen(true);
      setErrorMessage(null);
      setLastHeardText('');

      // If page was already completed, restart from beginning
      if (cursorIndexRef.current >= tilesRef.current.length) {
        cursorIndexRef.current = 0;
        setCursorIndex(0);
        setWordStates({});
      }

      const activeTile = tilesRef.current[cursorIndexRef.current];
      if (activeTile) {
        onCursorTileChangeRef.current?.(activeTile);
      }

      sessionActiveRef.current = true;
      setFeedbackMessage(
        targetEngine === 'browser'
          ? 'Mulai membaca kata yang disorot hijau.'
          : 'Menyiapkan Tarteel Whisper lokal...'
      );

      if (targetEngine === 'browser') {
        void startBrowserEngine();
      } else {
        void startWhisperEngine();
      }
    },
    [
      cleanupAudioCapture,
      cleanupBrowserRecognition,
      engine,
      startBrowserEngine,
      startWhisperEngine,
    ]
  );

  const toggleListening = useCallback(() => {
    if (sessionActiveRef.current || status === 'listening' || status === 'loading_model' || status === 'processing') {
      stopSession();
    } else {
      startSession();
    }
  }, [startSession, status, stopSession]);

  const switchEngine = useCallback(
    (nextEngine: RecitationEngine) => {
      setEngineState(nextEngine);
      try {
        localStorage.setItem(ENGINE_STORAGE_KEY, nextEngine);
      } catch {
        // Ignore storage errors
      }
      setErrorMessage(null);
      if (sessionActiveRef.current || status === 'listening' || status === 'loading_model') {
        startSession(nextEngine);
      }
    },
    [startSession, status]
  );

  const jumpToTileIndex = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(tilesRef.current.length - 1, index));
    cursorIndexRef.current = clamped;
    setCursorIndex(clamped);
    setShakeTileId(null);
    const tile = tilesRef.current[clamped];
    if (tile) {
      setWordStates((prev) =>
        prev[tile.id] === 'wrong' ? { ...prev, [tile.id]: 'pending' } : prev
      );
      onCursorTileChangeRef.current?.(tile);
    }
  }, []);

  const skipCurrentWord = useCallback(() => {
    playGameSfx('tap');
    const cur = cursorIndexRef.current;
    const currentTile = tilesRef.current[cur];
    if (currentTile) {
      setWordStates((prev) => ({ ...prev, [currentTile.id]: 'pending' }));
    }
    const nextIdx = cur + 1;
    if (nextIdx >= tilesRef.current.length) {
      cursorIndexRef.current = tilesRef.current.length;
      setCursorIndex(tilesRef.current.length);
      stopSession();
      setStatus('completed');
      setFeedbackMessage('Selesai menyusuri halaman.');
      return;
    }
    cursorIndexRef.current = nextIdx;
    setCursorIndex(nextIdx);
    setShakeTileId(null);
    setFeedbackMessage('Lanjut ke kata berikutnya.');
    const nextTile = tilesRef.current[nextIdx];
    if (nextTile) {
      onCursorTileChangeRef.current?.(nextTile);
    }
  }, [stopSession]);

  const resetPageKaraoke = useCallback(() => {
    playGameSfx('tap');
    cursorIndexRef.current = 0;
    setCursorIndex(0);
    setWordStates({});
    setShakeTileId(null);
    setLastHeardText('');
    setFeedbackMessage('Kursor kembali ke awal halaman.');
    if (status === 'completed') {
      setStatus('idle');
    }
    const first = tilesRef.current[0];
    if (first) {
      onCursorTileChangeRef.current?.(first);
    }
  }, [status]);

  const closeHud = useCallback(() => {
    stopSession();
    setIsHudOpen(false);
  }, [stopSession]);

  const muteBrieflyForAudio = useCallback((durationMs: number = 2000) => {
    mutedUntilRef.current = Date.now() + durationMs;
  }, []);

  // Reset karaoke cleanly whenever page or volume changes
  useEffect(() => {
    stopSession();
    cursorIndexRef.current = 0;
    setCursorIndex(0);
    setWordStates({});
    setShakeTileId(null);
    setLastHeardText('');
    setFeedbackMessage('');
    setErrorMessage(null);
  }, [pageKey, stopSession]);

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      sessionActiveRef.current = false;
      cleanupBrowserRecognition();
      cleanupAudioCapture();
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [cleanupAudioCapture, cleanupBrowserRecognition]);

  const activeCursorTile =
    cursorIndex >= 0 && cursorIndex < tiles.length ? tiles[cursorIndex] : null;
  const isSessionActive =
    status === 'listening' || status === 'processing' || status === 'loading_model';
  const activeTileIsWrong = Boolean(
    activeCursorTile && wordStates[activeCursorTile.id] === 'wrong'
  );

  return {
    browserSpeechSupported,
    engine,
    isHudOpen,
    status,
    isSessionActive,
    cursorIndex,
    activeCursorTile,
    activeTileIsWrong,
    wordStates,
    shakeTileId,
    shakeNonce,
    lastHeardText,
    feedbackMessage,
    errorMessage,
    modelProgress,
    modelReady,
    audioLevel,
    toggleListening,
    startSession,
    stopSession,
    switchEngine,
    jumpToTileIndex,
    skipCurrentWord,
    resetPageKaraoke,
    closeHud,
    muteBrieflyForAudio,
    flushWhisperBuffer,
  };
}
