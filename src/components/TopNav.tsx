import { BarChart3, BookOpen, Trophy, UserRound } from 'lucide-react';
import type { ActiveTab, LearnerProfile } from '../types/iqro';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  profile: LearnerProfile;
  isAuthenticated: boolean;
  authBusy: boolean;
  onSignInGoogle: () => void;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  Icon: typeof BookOpen;
}[] = [
  { id: 'learn', label: 'Belajar', Icon: BookOpen },
  { id: 'exam', label: 'Ujian', Icon: Trophy },
  { id: 'progress', label: 'Progres', Icon: BarChart3 },
  { id: 'profile', label: 'Profil', Icon: UserRound },
];

export function TopNav({
  activeTab,
  onSelectTab,
  profile,
  isAuthenticated,
  authBusy,
  onSignInGoogle,
}: TopNavProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DDE5DF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-element Brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('learn')}
            aria-label="Tahsin: Belajar Iqra Mandiri"
            className="text-base sm:text-lg font-extrabold tracking-tight text-[#0D6E52] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D6E52] rounded flex items-baseline gap-1.5"
          >
            <span>Tahsin</span>
            <span className="hidden sm:inline text-xs font-semibold text-[#5B7067]">
              Belajar Iqra Mandiri
            </span>
          </button>

          {/* Zone 2 (Desktop): 4 clean single-line navigation links */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#0D6E52] border-[#0D6E52]'
                      : 'text-[#4B5E56] border-transparent hover:text-[#13221C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install PWA + Account Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="compact" />
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => onSelectTab('profile')}
                className="px-3 py-1.5 md:px-3.5 md:py-2 text-xs sm:text-sm font-medium text-[#13221C] bg-[#EEF4F0] hover:bg-[#E1ECE5] rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[140px] truncate cursor-pointer"
              >
                {profile.displayName}
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignInGoogle}
                disabled={authBusy}
                className="px-3 py-1.5 md:px-4 md:py-2 text-xs sm:text-sm font-medium text-white bg-[#0D6E52] hover:bg-[#0A5942] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authBusy ? 'Proses...' : 'Masuk Google'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (48px top + 64px bottom = 112px < 15% cap) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur border-t border-[#DDE5DF] grid grid-cols-4"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                isActive ? 'text-[#0D6E52]' : 'text-[#5B7067]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
