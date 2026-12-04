import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Mic, Play, RotateCcw, Square } from 'lucide-react';
import {
  playArabicPronunciation,
  playGameSfx,
  stopPronunciationAudio,
} from '../utils/audioPlayer';

interface VoiceShadowPracticeProps {
  tileId: string;
  ttsText: string;
  transliteration: string;
  slowMode: boolean;
  onReferencePlay?: () => void;
}

type ComparePhase = 'idle' | 'reference' | 'user';

function pickRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}

export function VoiceShadowPractice({
  tileId,
  ttsText,
  transliteration,
  slowMode,
  onReferencePlay,
}: VoiceShadowPracticeProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordMs, setRecordMs] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [comparePhase, setComparePhase] = useState<ComparePhase>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const compareAbortRef = useRef(false);
  const recordedUrlRef = useRef<string | null>(null);

  const stopPlaybackOnly = () => {
    compareAbortRef.current = true;
    stopPronunciationAudio();
    if (userAudioRef.current) {
      userAudioRef.current.pause();
      userAudioRef.current.currentTime = 0;
      userAudioRef.current = null;
    }
    setComparePhase('idle');
  };

  const stopMicTracks = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
  };

  const clearRecording = () => {
    stopPlaybackOnly();
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedUrl(null);
    setRecordMs(0);
    setErrorMsg(null);
  };

  // Reset temporary learner recording cleanly whenever the active tile changes
  useEffect(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    stopMicTracks();
    setIsRecording(false);
    clearRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tileId]);

  // Release mic and blob URL on unmount
  useEffect(() => {
    return () => {
      compareAbortRef.current = true;
      if (userAudioRef.current) {
        userAudioRef.current.pause();
        userAudioRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
      stopMicTracks();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
    };
  }, []);

  const handleStartRecord = async () => {
    setErrorMsg(null);
    clearRecording();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Mikrofon tidak tersedia di browser ini.');
      return;
    }

    try {
      stopPlaybackOnly();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const mimeType = pickRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stopMicTracks();
        setIsRecording(false);

        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size < 400) {
          setErrorMsg('Rekaman terlalu singkat. Coba ucapkan lebih jelas.');
          return;
        }
        const url = URL.createObjectURL(blob);
        recordedUrlRef.current = url;
        setRecordedUrl(url);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordMs(0);

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startedAt;
        setRecordMs(elapsed);
        if (elapsed >= 8000) {
          recorder.stop();
        }
      }, 100);
    } catch {
      setErrorMsg('Izin mikrofon belum aktif. Izinkan akses mikrofon untuk berlatih.');
    }
  };

  const handleStopRecord = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  };

  const playUserRecording = (): Promise<void> => {
    return new Promise((resolve) => {
      if (!recordedUrl) {
        resolve();
        return;
      }
      const audio = new Audio(recordedUrl);
      userAudioRef.current = audio;
      audio.onended = () => {
        if (userAudioRef.current === audio) userAudioRef.current = null;
        resolve();
      };
      audio.onerror = () => {
        if (userAudioRef.current === audio) userAudioRef.current = null;
        resolve();
      };
      void audio.play().catch(() => {
        if (userAudioRef.current === audio) userAudioRef.current = null;
        resolve();
      });
    });
  };

  const handlePlayMineOnly = async () => {
    if (!recordedUrl) return;
    stopPlaybackOnly();
    compareAbortRef.current = false;
    setComparePhase('user');
    await playUserRecording();
    if (!compareAbortRef.current) {
      setComparePhase('idle');
    }
  };

  const handleCompareSequence = async () => {
    if (!recordedUrl) return;
    stopPlaybackOnly();
    compareAbortRef.current = false;

    setComparePhase('reference');
    onReferencePlay?.();
    await playArabicPronunciation(ttsText, { slow: slowMode });
    if (compareAbortRef.current) return;

    await new Promise((r) => setTimeout(r, 320));
    if (compareAbortRef.current) return;

    setComparePhase('user');
    await playUserRecording();
    if (!compareAbortRef.current) {
      setComparePhase('idle');
    }
  };

  return (
    <div className="rounded-xl border border-[#DDE5DF] bg-[#FBFDFB] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#13221C]">Latih Suara Mandiri</p>
          <p className="text-[11px] text-[#5B7067] truncate">
            {isRecording
              ? `Merekam bacaan "${transliteration}"...`
              : comparePhase === 'reference'
              ? '1/2 Memutar suara contoh...'
              : comparePhase === 'user'
              ? '2/2 Memutar rekaman Anda...'
              : recordedUrl
              ? 'Bandingkan contoh dengan suara Anda'
              : `Tirukan bacaan "${transliteration}" & bandingkan`}
          </p>
        </div>

        {!isRecording && !recordedUrl && (
          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              void handleStartRecord();
            }}
            className="game-tile px-3 py-2 rounded-xl border-2 border-[#B91C1C]/35 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Rekam</span>
          </button>
        )}

        {isRecording && (
          <button
            type="button"
            onClick={handleStopRecord}
            className="game-tile px-3 py-2 rounded-xl border-2 border-[#B91C1C] bg-[#DC2626] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap animate-pulse"
          >
            <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
            <span className="font-mono-tabular">Stop {(recordMs / 1000).toFixed(1)}d</span>
          </button>
        )}
      </div>

      {recordedUrl && !isRecording && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCompareSequence()}
            className={`game-tile flex-1 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              comparePhase !== 'idle'
                ? 'bg-[#0A5942] border-[#073B2B] text-white'
                : 'bg-[#0D6E52] hover:bg-[#0A5942] border-[#094D39] border-b-[#073B2B] text-white'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {comparePhase === 'reference'
                ? 'Contoh...'
                : comparePhase === 'user'
                ? 'Suaraku...'
                : 'Bandingkan'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handlePlayMineOnly()}
            className="game-tile px-3 py-2 rounded-xl border border-[#CBD7CF] border-b-2 border-b-[#B5C6BC] bg-white hover:bg-[#F3F7F4] text-[#13221C] text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Suaraku</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playGameSfx('tap');
              void handleStartRecord();
            }}
            aria-label="Rekam ulang suara"
            title="Rekam ulang"
            className="game-tile p-2 rounded-xl border border-[#CBD7CF] border-b-2 border-b-[#B5C6BC] bg-white hover:bg-[#F3F7F4] text-[#4B5E56] flex items-center justify-center cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="text-[11px] font-semibold text-[#B91C1C]">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
