import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Cloud,
  Lock,
  LogOut,
  Mic,
  RotateCcw,
  UserPlus,
  Users,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/iqroCurriculum';
import type { LearnerProfile } from '../types/iqro';
import { validateProfileForm } from '../utils/iqroLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileAchievementsViewProps {
  profile: LearnerProfile;
  isAuthenticated: boolean;
  authBusy: boolean;
  localProfiles: LearnerProfile[];
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onSaveProfile: (prefs: { displayName: string; bio: string; dailyGoalPages: number }) => Promise<void>;
  onRegisterLocalProfile: (prefs: { displayName: string; bio: string; dailyGoalPages: number }) => void;
  onSwitchLocalProfile: (uid: string) => void;
  onReplayOnboarding: () => void;
  onOpenAudioStudio: () => void;
}

const CERTIFICATE_CREST_SRC = '/src/assets/images/certificate_crest_1796270370711.jpg';

export function ProfileAchievementsView({
  profile,
  isAuthenticated,
  authBusy,
  localProfiles,
  onSignInGoogle,
  onSignOutGoogle,
  onSaveProfile,
  onRegisterLocalProfile,
  onSwitchLocalProfile,
  onReplayOnboarding,
  onOpenAudioStudio,
}: ProfileAchievementsViewProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [dailyGoalPages, setDailyGoalPages] = useState(profile.dailyGoalPages);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSaved, setFormSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showRegister, setShowRegister] = useState(false);
  const [regName, setRegName] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regGoal, setRegGoal] = useState(2);
  const [regError, setRegError] = useState<string | null>(null);
  const [crestError, setCrestError] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setBio(profile.bio ?? '');
    setDailyGoalPages(profile.dailyGoalPages);
    setFormError(null);
    setFormSaved(false);
  }, [profile.uid, profile.displayName, profile.bio, profile.dailyGoalPages]);

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSaved(false);
    const check = validateProfileForm({ displayName, bio, dailyGoalPages });
    if (!check.valid || !check.sanitized) {
      setFormError(check.error ?? 'Data profil tidak valid.');
      return;
    }
    setSaving(true);
    try {
      await onSaveProfile(check.sanitized);
      setFormSaved(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const check = validateProfileForm({
      displayName: regName,
      bio: regBio,
      dailyGoalPages: regGoal,
    });
    if (!check.valid || !check.sanitized) {
      setRegError(check.error ?? 'Lengkapi data profil.');
      return;
    }
    onRegisterLocalProfile(check.sanitized);
    setRegName('');
    setRegBio('');
    setRegGoal(2);
    setShowRegister(false);
  };

  const earnedCount = ACHIEVEMENTS.filter((a) => profile.achievements.includes(a.id)).length;

  return (
    <div className="space-y-7">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#13221C]">
          Profil &amp; Medali
        </h1>
        <span className="text-xs font-mono-tabular font-bold text-[#0D6E52]">
          {earnedCount}/{ACHIEVEMENTS.length} Medali
        </span>
      </div>

      {/* Player Card & Profile Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Active Player Card */}
        <section className="lg:col-span-7 bg-white border-2 border-[#D6E2DA] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#EEF2EF]">
            <div className="flex items-center gap-3">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border-2 border-[#D6E2DA]"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#ECF6F2] text-[#0D6E52] font-extrabold text-lg flex items-center justify-center border-2 border-[#0D6E52]/30">
                  {profile.displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-base font-extrabold text-[#13221C]">{profile.displayName}</h2>
                <p className="text-xs font-mono-tabular text-[#5B7067]">
                  {isAuthenticated ? profile.email : `Lokal · Jilid ${profile.unlockedLevel}`}
                </p>
              </div>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onSignOutGoogle}
                className="game-tile px-3.5 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-xs font-bold text-[#394D45] hover:bg-[#F3F7F4] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignInGoogle}
                disabled={authBusy}
                className="game-tile px-4 py-2 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{authBusy ? 'Proses...' : 'Sinkron Google'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleEditSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label htmlFor="profile-name" className="block text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                  Nama
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm font-medium text-[#13221C] focus:outline-none focus:border-[#0D6E52]"
                  placeholder="Nama santri"
                />
              </div>

              <div>
                <label htmlFor="profile-goal" className="block text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                  Target/Hari
                </label>
                <input
                  id="profile-goal"
                  type="number"
                  min={1}
                  max={20}
                  value={dailyGoalPages}
                  onChange={(e) => setDailyGoalPages(Number(e.target.value))}
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm font-mono-tabular font-bold text-[#13221C] focus:outline-none focus:border-[#0D6E52]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-bio" className="block text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                Catatan
              </label>
              <input
                id="profile-bio"
                type="text"
                maxLength={240}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm text-[#13221C] focus:outline-none focus:border-[#0D6E52]"
                placeholder="Target khatam Tahsin Jilid 1–6"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                {formError}
              </p>
            )}
            {formSaved && (
              <p role="status" className="text-xs font-bold text-[#0D6E52] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Tersimpan.</span>
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="game-tile px-5 py-2.5 rounded-xl bg-[#0D6E52] hover:bg-[#0A5942] border-2 border-[#084C38] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </section>

        {/* Right: Multi-User / Registered Profiles */}
        <aside className="lg:col-span-5 bg-white border-2 border-[#D6E2DA] rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#13221C]">Daftar Pemain</h2>
            <Users className="w-4 h-4 text-[#0D6E52] shrink-0" aria-hidden="true" />
          </div>

          {isAuthenticated ? (
            <div className="p-4 rounded-xl bg-[#F4F9F6] border-2 border-[#D6E2DA] space-y-1">
              <p className="text-sm font-bold text-[#0D6E52]">Cloud Aktif</p>
              <p className="text-xs text-[#4B5E56] truncate">{profile.email}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                {localProfiles.map((lp) => {
                  const isCurrent = lp.uid === profile.uid;
                  return (
                    <button
                      key={lp.uid}
                      type="button"
                      onClick={() => onSwitchLocalProfile(lp.uid)}
                      className={`game-tile w-full text-left px-3.5 py-2.5 rounded-xl border-2 flex items-center justify-between gap-2 cursor-pointer ${
                        isCurrent
                          ? 'bg-[#ECF6F2] border-[#0D6E52] text-[#13221C]'
                          : 'bg-white border-[#D6E2DA] hover:bg-[#F7F9F7] text-[#394D45]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{lp.displayName}</p>
                        <p className="text-xs font-mono-tabular text-[#5B7067]">
                          Jilid {lp.unlockedLevel} · {lp.completedPages.length} hal · {lp.achievements.length} medali
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0D6E52] shrink-0">
                        {isCurrent ? 'Aktif' : 'Pilih'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!showRegister ? (
                <button
                  type="button"
                  onClick={() => setShowRegister(true)}
                  className="game-tile w-full px-4 py-2.5 rounded-xl border-2 border-[#0D6E52] bg-white text-[#0D6E52] hover:bg-[#ECF6F2] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Daftar Profil Baru</span>
                </button>
              ) : (
                <form
                  onSubmit={handleRegisterSubmit}
                  className="p-4 rounded-xl bg-[#F7F9F7] border-2 border-[#D6E2DA] space-y-3"
                >
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="col-span-2">
                      <label htmlFor="reg-name" className="block text-xs font-bold text-[#4B5E56]">
                        Nama
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        maxLength={80}
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm"
                        placeholder="Ahmad Fauzan"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-goal" className="block text-xs font-bold text-[#4B5E56]">
                        Target
                      </label>
                      <input
                        id="reg-goal"
                        type="number"
                        min={1}
                        max={20}
                        value={regGoal}
                        onChange={(e) => setRegGoal(Number(e.target.value))}
                        className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm font-mono-tabular font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reg-bio" className="block text-xs font-bold text-[#4B5E56]">
                      Catatan (Opsional)
                    </label>
                    <input
                      id="reg-bio"
                      type="text"
                      maxLength={240}
                      value={regBio}
                      onChange={(e) => setRegBio(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-[#D6E2DA] bg-white text-sm"
                      placeholder="Niat belajar"
                    />
                  </div>
                  {regError && (
                    <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                      {regError}
                    </p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="game-tile px-4 py-2 rounded-xl bg-[#0D6E52] border-2 border-[#084C38] text-white text-xs font-bold hover:bg-[#0A5942] cursor-pointer"
                    >
                      Buat Profil
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRegister(false)}
                      className="px-3 py-2 rounded-xl text-xs font-bold text-[#4B5E56] hover:text-[#13221C] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
          <div className="pt-3 border-t border-[#EEF2EF] space-y-2">
            <PWAInstallButton variant="panel" />
            <button
              type="button"
              onClick={onOpenAudioStudio}
              className="game-tile w-full px-4 py-2.5 rounded-xl border-2 border-[#0D6E52]/40 bg-[#ECF6F2] hover:bg-[#DFF1EA] text-[#0D6E52] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Studio Audio (Rekam &amp; Unggah)</span>
            </button>
            <button
              type="button"
              onClick={onReplayOnboarding}
              className="game-tile w-full px-4 py-2.5 rounded-xl border-2 border-[#D6E2DA] bg-[#FBFDFB] hover:bg-[#F3F7F4] text-[#394D45] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ulangi Panduan Awal</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Achievements Medal Grid */}
      <section aria-label="Galeri Pencapaian" className="space-y-3.5">
        <h2 className="text-lg font-extrabold text-[#13221C]">Medali Pencapaian</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = profile.achievements.includes(ach.id);
            return (
              <article
                key={ach.id}
                className={`rounded-2xl border-2 border-b-4 p-4 flex items-center gap-3.5 transition-colors ${
                  unlocked
                    ? 'bg-white border-[#0D6E52]'
                    : 'bg-[#F3F6F4] border-[#DCE4DF] opacity-75'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center shrink-0 overflow-hidden ${
                    unlocked
                      ? 'bg-[#F4F9F6] border-[#B47B17]/50'
                      : 'bg-[#EAEFEA] border-[#DCE4DF]'
                  }`}
                >
                  {unlocked && !crestError ? (
                    <img
                      src={CERTIFICATE_CREST_SRC}
                      alt={`Medali ${ach.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setCrestError(true)}
                      className="w-9 h-9 object-contain"
                    />
                  ) : unlocked ? (
                    <Award className="w-5 h-5 text-[#B47B17]" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#84968E]" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B7067]">
                    <span>{ach.category}</span>
                    <span>·</span>
                    <span className={unlocked ? 'text-[#0D6E52]' : ''}>
                      {unlocked ? 'Diraih' : 'Terkunci'}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#13221C] truncate">{ach.title}</h3>
                  <p className="text-xs text-[#4B5E56] line-clamp-1">{ach.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
