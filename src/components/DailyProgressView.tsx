import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Flame, Target, BookOpen, Trophy, XCircle } from 'lucide-react';
import { getTotalCurriculumPages } from '../data/iqroCurriculum';
import type { DailyLogRecord, ExamAttemptRecord, LearnerProfile } from '../types/iqro';
import {
  buildWeeklyReportSeries,
  formatSecondsMMSS,
  getLocalDateKey,
} from '../utils/iqroLogic';

interface DailyProgressViewProps {
  profile: LearnerProfile;
  dailyLogs: DailyLogRecord[];
  examAttempts: ExamAttemptRecord[];
}

export function DailyProgressView({
  profile,
  dailyLogs,
  examAttempts,
}: DailyProgressViewProps) {
  const today = getLocalDateKey();
  const todayLog = dailyLogs.find((l) => l.date === today);
  const pagesToday = todayLog?.pagesCompleted ?? 0;
  const goalPct = Math.min(100, Math.round((pagesToday / Math.max(1, profile.dailyGoalPages)) * 100));
  const totalCurriculumPages = getTotalCurriculumPages();
  const weeklySeries = buildWeeklyReportSeries(dailyLogs, today, 7);

  const sortedLogs = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#13221C]">
          Progres Harian
        </h1>
        <span className="text-xs font-mono-tabular font-semibold text-[#4B5E56]">
          {today}
        </span>
      </div>

      {/* 4 Word-Game Stat Tiles */}
      <section aria-label="Ringkasan progres hari ini" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border-2 border-[#D6E2DA] border-b-4 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5B7067]">
            <span>Target</span>
            <Target className="w-4 h-4 text-[#0D6E52]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#13221C]">
            {pagesToday}/{profile.dailyGoalPages}
          </p>
          <div className="mt-2.5 h-2 rounded-full bg-[#E8EFEA] overflow-hidden">
            <div
              className="h-full bg-[#0D6E52] transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border-2 border-[#D6E2DA] border-b-4 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5B7067]">
            <span>Streak</span>
            <Flame className="w-4 h-4 text-[#B47B17]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#0D6E52]">
            {profile.currentStreak} <span className="text-sm font-semibold text-[#5B7067]">hari</span>
          </p>
          <p className="mt-1 text-xs font-mono-tabular text-[#5B7067]">
            Rekor {profile.longestStreak}h
          </p>
        </div>

        <div className="bg-white border-2 border-[#D6E2DA] border-b-4 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5B7067]">
            <span>Halaman</span>
            <BookOpen className="w-4 h-4 text-[#0D6E52]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#13221C]">
            {profile.completedPages.length}/{totalCurriculumPages}
          </p>
          <p className="mt-1 text-xs font-mono-tabular text-[#5B7067]">
            {profile.totalAudioPlays}× audio
          </p>
        </div>

        <div className="bg-white border-2 border-[#D6E2DA] border-b-4 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5B7067]">
            <span>Level</span>
            <Trophy className="w-4 h-4 text-[#B47B17]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#13221C]">
            Jilid {profile.unlockedLevel}
          </p>
          <p className="mt-1 text-xs font-mono-tabular text-[#5B7067]">
            {profile.passedLevels.length}/6 lulus · {profile.totalStudyMinutes}m
          </p>
        </div>
      </section>

      {/* 7-Day Activity Chart */}
      <section className="bg-white border-2 border-[#D6E2DA] rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-extrabold text-[#13221C]">
            Aktivitas 7 Hari
          </h2>
          <div className="flex items-center gap-4 text-xs font-medium text-[#4B5E56]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#0D6E52] inline-block" aria-hidden="true" />
              Halaman
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#B47B17] inline-block" aria-hidden="true" />
              Menit
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklySeries} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
              <XAxis dataKey="dayLabel" tick={{ fontSize: 12, fill: '#4B5E56' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#4B5E56' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #D6E2DA',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="pagesCompleted" name="Halaman" fill="#0D6E52" radius={[5, 5, 0, 0]} maxBarSize={28} />
              <Bar dataKey="studyMinutes" name="Menit" fill="#B47B17" radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Two-Column Compact Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily Activity Log Table */}
        <section className="bg-white border-2 border-[#D6E2DA] rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-[#13221C]">Catatan Harian</h2>

          {sortedLogs.length === 0 ? (
            <p className="mt-4 text-sm text-[#5B7067] py-6 text-center border-2 border-dashed border-[#DDE5DF] rounded-xl">
              Belum ada aktivitas.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#E6ECE8] text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                    <th className="py-2 pr-3">Tanggal</th>
                    <th className="py-2 px-2 text-right">Hal</th>
                    <th className="py-2 px-2 text-right">Audio</th>
                    <th className="py-2 px-2 text-right">Menit</th>
                    <th className="py-2 pl-2 text-right">Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F4F1] font-mono-tabular text-xs sm:text-sm">
                  {sortedLogs.slice(0, 10).map((log) => (
                    <tr key={log.date}>
                      <td className="py-2.5 pr-3 font-semibold text-[#13221C]">{log.date}</td>
                      <td className="py-2.5 px-2 text-right text-[#0D6E52] font-bold">
                        {log.pagesCompleted}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[#394D45]">{log.audioListened}</td>
                      <td className="py-2.5 px-2 text-right text-[#394D45]">{log.studyMinutes}m</td>
                      <td className="py-2.5 pl-2 text-right text-[#394D45]">Jilid {log.lastLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Exam Audit History */}
        <section className="bg-white border-2 border-[#D6E2DA] rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-[#13221C]">Riwayat Ujian</h2>

          {examAttempts.length === 0 ? (
            <p className="mt-4 text-sm text-[#5B7067] py-6 text-center border-2 border-dashed border-[#DDE5DF] rounded-xl">
              Belum ada ujian.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#E6ECE8] text-xs font-bold uppercase tracking-wider text-[#5B7067]">
                    <th className="py-2 pr-3">Level</th>
                    <th className="py-2 px-2">Hasil</th>
                    <th className="py-2 px-2 text-right">Skor</th>
                    <th className="py-2 px-2 text-right">Salah</th>
                    <th className="py-2 pl-2 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F4F1] text-xs sm:text-sm">
                  {examAttempts.slice(0, 10).map((att) => (
                    <tr key={att.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#13221C] whitespace-nowrap">
                        Jilid {att.level}
                      </td>
                      <td className="py-2.5 px-2">
                        {att.passed ? (
                          <span className="inline-flex items-center gap-1 text-[#0D6E52] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Lulus</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#B91C1C] font-bold">
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Habis</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular font-semibold text-[#13221C]">
                        {att.correctAnswers}/{att.totalQuestions}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono-tabular text-[#4B5E56]">
                        {att.wrongAttempts}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono-tabular text-[#4B5E56]">
                        {formatSecondsMMSS(att.timeSpentSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
