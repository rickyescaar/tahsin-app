import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Download,
  Mic,
  Play,
  RotateCcw,
  Save,
  Search,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  AUDIO_ASSET_CATALOG,
  type AudioAssetCatalogItem,
} from '../data/audioAssets';
import {
  invalidateAudioAssetCache,
  playAudioAssetPreview,
  stopPronunciationAudio,
} from '../utils/audioPlayer';

interface AudioStudioViewProps {
  firebaseUser: User | null;
  authBusy: boolean;
  onSignInGoogle: () => void;
  onBack: () => void;
}

type FilterKey = 'all' | '1' | '2' | '3' | '4' | '5' | '6' | 'ujian';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file audio.'));
    reader.readAsDataURL(blob);
  });
}

function getBestRecorderMimeType(): string | undefined {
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

export function AudioStudioView({
  firebaseUser,
  authBusy,
  onSignInGoogle,
  onBack,
}: AudioStudioViewProps) {
  const [filter, setFilter] = useState<FilterKey>('1');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(AUDIO_ASSET_CATALOG[0]?.id ?? '');

  // Admin permission check from server
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  // Playback state
  const [playingPath, setPlayingPath] = useState<string | null>(null);

  // Staged audio (from either mic recording or file upload)
  const [stagedBlob, setStagedBlob] = useState<Blob | null>(null);
  const [stagedUrl, setStagedUrl] = useState<string | null>(null);
  const [stagedSourceLabel, setStagedSourceLabel] = useState<string>('');
  const [trimSilence, setTrimSilence] = useState(true);

  // Mic recorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordMs, setRecordMs] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordChunksRef = useRef<BlobPart[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Save state
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [updatedPaths, setUpdatedPaths] = useState<Record<string, number>>({});

  // Verify admin status whenever Firebase user changes
  useEffect(() => {
    let active = true;
    const checkAdmin = async () => {
      if (!firebaseUser) {
        setIsAdmin(false);
        return;
      }
      setAdminChecking(true);
      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch('/api/audio-assets/admin-status', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = (await res.json()) as { isAdmin?: boolean };
        if (active) setIsAdmin(Boolean(data.isAdmin));
      } catch {
        if (active) setIsAdmin(false);
      } finally {
        if (active) setAdminChecking(false);
      }
    };
    void checkAdmin();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  // Cleanup recorder & object URLs on unmount
  useEffect(() => {
    return () => {
      stopPronunciationAudio();
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (stagedUrl) URL.revokeObjectURL(stagedUrl);
    };
  }, [stagedUrl]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIO_ASSET_CATALOG.filter((item) => {
      if (filter === 'ujian') {
        if (item.page !== 0) return false;
      } else if (filter !== 'all') {
        if (item.page === 0 || String(item.level) !== filter) return false;
      }
      if (!q) return true;
      return (
        item.arabic.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const selectedItem: AudioAssetCatalogItem | undefined = useMemo(() => {
    return (
      AUDIO_ASSET_CATALOG.find((item) => item.id === selectedId) ??
      filteredItems[0] ??
      AUDIO_ASSET_CATALOG[0]
    );
  }, [filteredItems, selectedId]);

  const clearStagedAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    if (stagedUrl) {
      URL.revokeObjectURL(stagedUrl);
    }
    setStagedBlob(null);
    setStagedUrl(null);
    setStagedSourceLabel('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectItem = (item: AudioAssetCatalogItem) => {
    if (isRecording) stopRecording();
    clearStagedAudio();
    setStatusMsg(null);
    setSelectedId(item.id);
  };

  const handlePlayCurrentAsset = (assetPath: string, slow = false) => {
    setPlayingPath(assetPath);
    void playAudioAssetPreview(assetPath, {
      slow,
      onStatus: (s) => {
        if (s === 'idle' || s === 'error') {
          setPlayingPath((prev) => (prev === assetPath ? null : prev));
        }
      },
    });
  };

  const startRecording = async () => {
    setStatusMsg(null);
    clearStagedAudio();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatusMsg({
        type: 'err',
        text: 'Browser ini belum mendukung rekaman mikrofon. Gunakan tombol Unggah File Audio.',
      });
      return;
    }

    try {
      stopPronunciationAudio();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const mimeType = getBestRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recordChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setIsRecording(false);

        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(recordChunksRef.current, { type: finalMime });
        if (blob.size < 500) {
          setStatusMsg({
            type: 'err',
            text: 'Rekaman terlalu singkat. Coba tekan Rekam dan ucapkan huruf dengan jelas.',
          });
          return;
        }
        const url = URL.createObjectURL(blob);
        setStagedBlob(blob);
        setStagedUrl(url);
        setStagedSourceLabel(`Rekaman mikrofon (${(blob.size / 1024).toFixed(1)} KB)`);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordMs(0);
      const startedAt = Date.now();
      recordTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startedAt;
        setRecordMs(elapsed);
        if (elapsed >= 15_000) {
          recorder.stop();
        }
      }, 100);
    } catch {
      setStatusMsg({
        type: 'err',
        text: 'Izin mikrofon ditolak atau tidak ditemukan. Izinkan mikrofon atau gunakan Unggah File.',
      });
    }
  };

  const stopRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  };

  const handleUploadFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setStatusMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      setStatusMsg({
        type: 'err',
        text: 'Ukuran file melebihi 4 MB. Pilih file audio yang lebih ringkas.',
      });
      e.target.value = '';
      return;
    }

    if (file.size < 500) {
      setStatusMsg({
        type: 'err',
        text: 'File audio terlalu kecil atau kosong.',
      });
      e.target.value = '';
      return;
    }

    clearStagedAudio();
    const url = URL.createObjectURL(file);
    setStagedBlob(file);
    setStagedUrl(url);
    setStagedSourceLabel(`Unggahan: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
  };

  const handlePlayStaged = () => {
    if (!stagedUrl) return;
    stopPronunciationAudio();
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    const audio = new Audio(stagedUrl);
    previewAudioRef.current = audio;
    void audio.play().catch(() => {});
  };

  const handleDownloadStagedOrCurrent = () => {
    if (!selectedItem) return;
    const href = stagedUrl ?? selectedItem.publicPath;
    const a = document.createElement('a');
    a.href = href;
    a.download = selectedItem.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSaveReplacement = async () => {
    if (!selectedItem || !stagedBlob) return;
    if (!firebaseUser) {
      setStatusMsg({
        type: 'err',
        text: 'Masuk dengan akun Google pengelola terlebih dahulu untuk menyimpan perubahan aset.',
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);
    try {
      const idToken = await firebaseUser.getIdToken();
      const audioBase64 = await blobToBase64(stagedBlob);

      const res = await fetch('/api/audio-assets/replace', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          assetPath: selectedItem.publicPath,
          audioBase64,
          mimeType: stagedBlob.type || 'audio/mpeg',
          trimSilence,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string; updatedAt?: number };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Gagal mengganti aset audio.');
      }

      await invalidateAudioAssetCache(selectedItem.publicPath);
      setUpdatedPaths((prev) => ({
        ...prev,
        [selectedItem.publicPath]: data.updatedAt ?? Date.now(),
      }));
      clearStagedAudio();
      setStatusMsg({
        type: 'ok',
        text: `Berhasil! Aset ${selectedItem.fileName} sudah diganti & aktif untuk mode normal dan 0.7×.`,
      });
      handlePlayCurrentAsset(selectedItem.publicPath, false);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan aset audio.',
      });
    } finally {
      setSaving(false);
    }
  };

  const filterTabs: { id: FilterKey; label: string }[] = [
    { id: '1', label: 'Jilid 1' },
    { id: '2', label: 'Jilid 2' },
    { id: '3', label: 'Jilid 3' },
    { id: '4', label: 'Jilid 4' },
    { id: '5', label: 'Jilid 5' },
    { id: '6', label: 'Jilid 6' },
    { id: 'ujian', label: 'Ujian' },
    { id: 'all', label: 'Semua' },
  ];

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="game-tile px-3 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white hover:bg-[#F3F7F4] text-xs font-bold text-[#13221C] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#13221C]">
              Studio Audio Pelafalan
            </h1>
            <p className="text-xs text-[#5B7067]">
              Rekam atau unggah pengganti per 1 aset · Suara bawaan Charon (Tajwid)
            </p>
          </div>
        </div>
        <span className="text-xs font-mono-tabular font-bold text-[#0D6E52] bg-[#ECF6F2] border border-[#0D6E52]/25 px-3 py-1 rounded-lg">
          {AUDIO_ASSET_CATALOG.length} Aset MP3
        </span>
      </div>

      {/* Admin Sign-In Notice */}
      {!firebaseUser && (
        <div className="bg-[#FEF9EC] border-2 border-[#EAB308]/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#78350F] space-y-0.5">
            <p className="font-bold">Masuk Akun Pengelola untuk Simpan Langsung</p>
            <p className="text-xs text-[#92400E]">
              Anda tetap bisa mencoba rekam &amp; unggah sekarang, lalu masuk Google pengelola untuk menimpa aset MP3 di server secara permanen.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInGoogle}
            disabled={authBusy}
            className="game-tile px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{authBusy ? 'Memproses...' : 'Masuk Google'}</span>
          </button>
        </div>
      )}

      {firebaseUser && !adminChecking && !isAdmin && (
        <div className="bg-[#FEF2F2] border-2 border-[#DC2626]/30 rounded-2xl p-4 text-xs text-[#991B1B]">
          Akun <strong>{firebaseUser.email}</strong> tidak terdaftar sebagai pengelola aset audio. Anda tetap dapat mencoba rekaman dan mengunduh file hasilnya.
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Active Asset Editor */}
        {selectedItem && (
          <section className="lg:col-span-5 lg:sticky lg:top-20 bg-white border-2 border-[#D6E2DA] rounded-2xl p-5 space-y-4">
            <div className="flex items-start gap-3.5 pb-4 border-b-2 border-[#EEF2EF]">
              <div
                dir="rtl"
                lang="ar"
                className="font-arabic min-w-16 max-w-[136px] min-h-14 px-3 py-1.5 rounded-xl bg-[#0D6E52] text-white flex items-center justify-center shrink-0 text-2xl sm:text-3xl leading-none text-center"
              >
                {selectedItem.arabic}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D6E52]">
                  {selectedItem.page === 0
                    ? `Ujian Jilid ${selectedItem.level}`
                    : `Jilid ${selectedItem.level} · Hal. ${selectedItem.page}`}
                </p>
                <h2 className="text-base font-extrabold text-[#13221C] truncate">
                  {selectedItem.label}
                </h2>
                <p className="text-[11px] font-mono-tabular text-[#5B7067] break-all mt-0.5">
                  {selectedItem.fileName}
                </p>
              </div>
            </div>

            {/* Audition current asset */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                1. Dengarkan Suara Saat Ini
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePlayCurrentAsset(selectedItem.publicPath, false)}
                  className="game-tile flex-1 px-4 py-2.5 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {playingPath === selectedItem.publicPath ? 'Memutar...' : 'Dengar Normal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayCurrentAsset(selectedItem.publicPath, true)}
                  className="game-tile px-4 py-2.5 rounded-xl border-2 border-[#D6E2DA] bg-white hover:bg-[#F3F7F4] text-[#13221C] text-xs sm:text-sm font-mono-tabular font-bold cursor-pointer"
                >
                  0.7×
                </button>
              </div>
            </div>

            {/* Replace via Record OR Upload */}
            <div className="space-y-3 pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                2. Rekam Baru atau Unggah File
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="game-tile px-4 py-3 rounded-xl border-2 border-[#B91C1C]/40 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>Rekam Mikrofon</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="game-tile px-4 py-3 rounded-xl border-2 border-[#B91C1C] bg-[#DC2626] text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Stop ({(recordMs / 1000).toFixed(1)}d)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isRecording}
                  className="game-tile px-4 py-3 rounded-xl border-2 border-[#0D6E52]/40 bg-[#ECF6F2] hover:bg-[#DFF1EA] disabled:opacity-50 text-[#0D6E52] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Unggah Audio</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                  onChange={handleUploadFileChange}
                  className="hidden"
                />
              </div>

              {/* Staged preview & Save actions */}
              {stagedBlob && stagedUrl && (
                <div className="p-3.5 rounded-xl bg-[#F4F9F6] border-2 border-[#0D6E52]/30 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#0D6E52] truncate">
                      {stagedSourceLabel}
                    </p>
                    <button
                      type="button"
                      onClick={clearStagedAudio}
                      className="text-[11px] font-bold text-[#5B7067] hover:text-[#13221C] flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#394D45] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={trimSilence}
                      onChange={(e) => setTrimSilence(e.target.checked)}
                      className="rounded border-[#D6E2DA] accent-[#0D6E52]"
                    />
                    <span>Potong hening awal/akhir otomatis agar langsung berbunyi</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayStaged}
                      className="game-tile px-3.5 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white hover:bg-[#F3F7F4] text-xs font-bold text-[#13221C] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cek Hasil</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveReplacement()}
                      disabled={saving || !isAdmin}
                      className="game-tile flex-1 px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{saving ? 'Menyimpan MP3...' : 'Simpan & Ganti Aset'}</span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadStagedOrCurrent}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D6E2DA] bg-[#FBFDFB] hover:bg-[#F3F7F4] text-[#4B5E56] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {stagedBlob ? 'Unduh Rekaman dengan Nama Aset' : 'Unduh File MP3 Saat Ini'}
                </span>
              </button>

              {statusMsg && (
                <div
                  role={statusMsg.type === 'err' ? 'alert' : 'status'}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                    statusMsg.type === 'ok'
                      ? 'bg-[#ECF6F2] border-[#0D6E52]/30 text-[#0D6E52]'
                      : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#991B1B]'
                  }`}
                >
                  {statusMsg.type === 'ok' && (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Right: Filterable Asset Catalog */}
        <section className="lg:col-span-7 bg-white border-2 border-[#D6E2DA] rounded-2xl p-4 sm:p-5 space-y-4">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0D6E52] border-[#084C38] text-white'
                    : 'bg-[#F7F9F7] border-[#D6E2DA] text-[#394D45] hover:bg-[#ECF6F2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6B7E76] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari bacaan latin, huruf Arab, atau nama file (mis. tsa, ba-a)..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm text-[#13221C] focus:outline-none focus:border-[#0D6E52]"
            />
          </div>

          {/* Asset List */}
          <div className="max-h-[540px] overflow-y-auto pr-1 space-y-2">
            {filteredItems.length === 0 ? (
              <p className="text-center text-xs text-[#5B7067] py-8">
                Tidak ada aset audio yang cocok dengan pencarian Anda.
              </p>
            ) : (
              filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const wasUpdated = Boolean(updatedPaths[item.publicPath]);
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border-2 p-3 flex items-center gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#ECF6F2] border-[#0D6E52]'
                        : 'bg-white border-[#E4EBE6] hover:border-[#B6CFC2]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handlePlayCurrentAsset(item.publicPath, false)}
                      aria-label={`Putar ${item.label}`}
                      className="w-9 h-9 rounded-lg bg-[#0D6E52] hover:bg-[#0A5942] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-extrabold text-[#13221C] truncate">
                            {item.label}
                          </span>
                          {wasUpdated && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0D6E52] text-white shrink-0">
                              Diperbarui
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono-tabular text-[#5B7067] truncate">
                          {item.fileName}
                        </p>
                      </div>

                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-2xl text-[#13221C] shrink-0"
                      >
                        {item.arabic}
                      </span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
