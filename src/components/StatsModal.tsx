import React from "react";
import { Flame, Sparkles, Award, Target, TrendingUp, BarChart2, X, CheckCircle, Zap } from "lucide-react";
import { UserStats } from "../types";
import { calculateLevel } from "../utils/storage";

interface StatsModalProps {
  isOpen: boolean;
  stats: UserStats;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, stats, onClose }) => {
  if (!isOpen) return null;

  const levelInfo = calculateLevel(stats.totalXp);
  const xpPercent = Math.min(100, Math.round((levelInfo.currentLevelXp / levelInfo.nextLevelXp) * 100));

  const avgAccuracy =
    stats.accuracyScores.length > 0
      ? Math.round(stats.accuracyScores.reduce((a, b) => a + b, 0) / stats.accuracyScores.length)
      : 0;

  const avgFluency =
    stats.fluencyScores.length > 0
      ? Math.round(stats.fluencyScores.reduce((a, b) => a + b, 0) / stats.fluencyScores.length)
      : 0;

  const dailyProgress = Math.min(100, Math.round((stats.turnsCompletedToday / stats.dailyGoal) * 100));

  const BADGES = [
    { title: "First Step", desc: "Nói lượt đầu tiên", unlocked: stats.totalTurnsCompleted >= 1, icon: "🌱" },
    { title: "3-Day Streak", desc: "Luyện tập 3 ngày liền", unlocked: stats.streakDays >= 3, icon: "🔥" },
    { title: "Fluent Voice", desc: "Đạt độ lưu loát > 85", unlocked: avgFluency >= 85, icon: "⚡" },
    { title: "Word Master", desc: "Nói trên 100 từ tiếng Anh", unlocked: stats.totalWordsSpoken >= 100, icon: "👑" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-cyan-400 border border-indigo-500/20">
              <BarChart2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading font-bold text-white text-lg">
                Thành tích & Tiến độ học tập 🏆
              </h3>
              <p className="text-xs text-slate-400">
                Ghi nhận nỗ lực luyện nói tiếng Anh mỗi ngày của bạn
              </p>
            </div>
          </div>
          <button
            id="close-stats-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-4">
          {/* Level Progress Card */}
          <div className="bg-gradient-to-br from-indigo-950/60 to-slate-850 p-4 rounded-2xl border border-indigo-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎖️</span>
                <div>
                  <h4 className="font-heading font-bold text-white text-base">
                    Cấp {levelInfo.level}: {levelInfo.levelTitle}
                  </h4>
                  <p className="text-xs text-indigo-300">Tổng điểm tích lũy: {stats.totalXp} XP</p>
                </div>
              </div>
              <span className="text-xs font-bold text-cyan-400 bg-cyan-950/50 px-2 py-1 rounded-lg border border-cyan-500/30">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-700"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>

          {/* Daily Goal & Streak Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-850/80 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold mb-1">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Chuỗi liên tiếp</span>
              </div>
              <div className="text-2xl font-heading font-extrabold text-white">
                {stats.streakDays} <span className="text-xs font-medium text-slate-400">ngày 🔥</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Nói tiếng Anh mỗi ngày để giữ chuỗi!</p>
            </div>

            <div className="bg-slate-850/80 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold mb-1">
                <Target className="w-4 h-4 text-emerald-400" />
                <span>Mục tiêu hôm nay</span>
              </div>
              <div className="text-2xl font-heading font-extrabold text-white">
                {stats.turnsCompletedToday}/{stats.dailyGoal}{" "}
                <span className="text-xs font-medium text-slate-400">lượt</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${dailyProgress}%` }} />
              </div>
            </div>
          </div>

          {/* Average Speaking Performance */}
          <div className="bg-slate-850/80 p-4 rounded-2xl border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Chỉ số giọng nói trung bình</span>
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-xs text-slate-400 block mb-1">Độ chính xác (Accuracy)</span>
                <span className="text-2xl font-heading font-bold text-indigo-300">{stats.accuracyScores.length > 0 ? `${avgAccuracy}%` : "–"}</span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-xs text-slate-400 block mb-1">Độ trôi chảy (Fluency)</span>
                <span className="text-2xl font-heading font-bold text-cyan-300">{stats.fluencyScores.length > 0 ? `${avgFluency}%` : "–"}</span>
              </div>
            </div>
            <div className="mt-3 text-center text-xs text-slate-400">
              Tổng số từ đã nói: <strong className="text-white">{stats.totalWordsSpoken} từ</strong>
            </div>
          </div>

          {/* Badges / Huy hiệu */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Huy hiệu đạt được</span>
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {BADGES.map((badge, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all ${
                    badge.unlocked
                      ? "bg-slate-850/90 border-slate-700 text-white"
                      : "bg-slate-900/40 border-slate-850 text-slate-500 opacity-60"
                  }`}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <h5 className="font-bold text-xs flex items-center gap-1">
                      {badge.title}
                      {badge.unlocked && <CheckCircle className="w-3 h-3 text-emerald-400 inline" />}
                    </h5>
                    <p className="text-[10px] text-slate-400">{badge.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            id="close-stats-footer-btn"
            onClick={onClose}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 rounded-xl text-xs font-bold text-white transition-all cursor-pointer"
          >
            Tiếp tục luyện nói
          </button>
        </div>
      </div>
    </div>
  );
};
