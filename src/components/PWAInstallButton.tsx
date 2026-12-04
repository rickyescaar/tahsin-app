import { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowGuide(true);
  };

  // Compact header button: strictly hide when already installed in standalone mode,
  // and only appear when Chromium beforeinstallprompt is ready or on iOS Safari.
  if (variant === 'compact') {
    if (isInstalled || (!isInstallable && !isIOS)) {
      return null;
    }

    return (
      <>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          disabled={installing}
          aria-label="Pasang aplikasi Tahsin ke layar utama"
          className="px-2.5 py-1.5 md:px-3 md:py-2 text-xs sm:text-sm font-semibold text-[#0D6E52] bg-[#ECF6F2] hover:bg-[#DCEFE7] border border-[#0D6E52]/25 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{installing ? 'Memasang...' : 'Pasang'}</span>
        </button>

        {showGuide && (
          <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </>
    );
  }

  // Profile / Settings panel button
  if (isInstalled) {
    return (
      <div className="w-full px-4 py-2.5 rounded-xl border-2 border-[#0D6E52]/30 bg-[#ECF6F2] text-[#0D6E52] text-xs font-bold flex items-center justify-center gap-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Aplikasi Tahsin Sudah Terpasang</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        disabled={installing}
        className="game-tile w-full px-4 py-2.5 rounded-xl border-2 border-[#094D39] bg-[#0D6E52] hover:bg-[#0A5942] disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {installing
            ? 'Menyiapkan pemasangan...'
            : isInstallable
            ? 'Pasang Aplikasi Tahsin'
            : isIOS
            ? 'Pasang di iPhone / iPad'
            : 'Pasang ke Layar Utama (PWA)'}
        </span>
      </button>

      {showGuide && (
        <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />
      )}
    </>
  );
}

function InstallGuideModal({
  isIOS,
  onClose,
}: {
  isIOS: boolean;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-guide-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#13221C]/50 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white border-2 border-[#D6E2DA] p-5 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="Ikon Tahsin"
              className="w-10 h-10 rounded-xl border border-[#D6E2DA]"
            />
            <div>
              <h3 id="pwa-guide-title" className="text-base font-extrabold text-[#13221C]">
                {isIOS ? 'Pasang di iPhone / iPad' : 'Pasang Aplikasi Tahsin'}
              </h3>
              <p className="text-xs text-[#5B7067]">Akses cepat dari layar utama &amp; mode offline</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan pasang"
            className="p-1.5 rounded-lg text-[#5B7067] hover:bg-[#F1F6F3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-2.5 text-sm text-[#394D45] list-decimal list-inside">
            <li>
              Ketuk tombol <strong className="text-[#13221C] inline-flex items-center gap-1">Bagikan <Share className="w-3.5 h-3.5 inline text-[#0D6E52]" /></strong> di bilah bawah Safari.
            </li>
            <li>
              Gulir ke bawah lalu pilih <strong className="text-[#13221C]">Tambah ke Layar Utama</strong> (Add to Home Screen).
            </li>
            <li>
              Ketuk <strong className="text-[#13221C]">Tambah</strong> di sudut kanan atas.
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-sm text-[#394D45] list-decimal list-inside">
            <li>
              Buka aplikasi ini langsung di tab penuh <strong className="text-[#13221C]">Chrome</strong> atau <strong className="text-[#13221C]">Edge</strong>.
            </li>
            <li>
              Ketuk ikon <strong className="text-[#13221C]">Pasang / Install</strong> di bilah alamat, atau buka menu titik tiga lalu pilih <strong className="text-[#13221C]">Tambahkan ke layar utama</strong>.
            </li>
            <li>
              Setelah terpasang, Tahsin dapat dibuka layar penuh seperti aplikasi native.
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="game-tile w-full min-h-[44px] rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] text-white text-sm font-bold cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
