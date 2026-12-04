import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#1E2E27] border border-[#D99B26]/50 px-3.5 py-2 text-xs font-semibold text-[#FEF6E0] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E9BF66] shrink-0" aria-hidden="true" />
      <span>Mode Offline — Materi &amp; audio tersimpan tetap aktif</span>
    </div>
  );
}
