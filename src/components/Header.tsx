import React from "react";
import { Flame, Sparkles, SlidersHorizontal, BarChart3, MessageSquareText, ShieldAlert } from "lucide-react";
import { PracticeMode, DifficultyLevel, UserStats } from "../types";
import { calculateLevel } from "../utils/storage";
import { SpeakELogo } from "./SpeakELogo";

interface HeaderProps {
  mode: PracticeMode;
  difficulty: DifficultyLevel;
  stats: UserStats;
  onOpenModeSelector: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

const MODE_LABELS: Record<PracticeMode, { title: string; icon: string }> = {
  daily: { title: "Daily Chat", icon: "☕" },
  interview: { title: "Job Interview", icon: "💼" },
  toeic: { title: "TOEIC Speaking", icon: "🎓" },
  debate: { title: "Debate & Opinion", icon: "⚔️" },
};

const DIFFICULTY_LABELS: Record<DifficultyLevel, { title: string; color: string }> = {
  easy: { title: "Easy (A1-A2)", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  medium: { title: "Medium (B1-B2)", color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" },
  hard: { title: "Hard (C1-C2)", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
};

export const Header: React.FC<HeaderProps> = ({
  mode,
  difficulty,
  stats,
  onOpenModeSelector,
  onOpenStats,
  onOpenSettings,
}) => {
  const levelInfo = calculateLevel(stats.totalXp);
  const xpPercent = Math.min(100, Math.round((levelInfo.currentLevelXp / levelInfo.nextLevelXp) * 100));

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-3 sm:px-5 py-2.5">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Mode Switcher */}
        <div className="flex items-center gap-2.5">
          <SpeakELogo size="sm" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                SpeakE
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                AI Partner
              </span>
            </div>
            <button
              id="mode-selector-btn"
              onClick={onOpenModeSelector}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300 transition-colors"
            >
              <span>{MODE_LABELS[mode]?.icon}</span>
              <span className="font-medium truncate max-w-[100px] sm:max-w-[140px]">{MODE_LABELS[mode]?.title}</span>
              <span className="text-[10px] text-slate-500">▼</span>
            </button>
          </div>
        </div>

        {/* Gamification Stats: Streak & Level */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Daily Streak */}
          <button
            id="streak-btn"
            onClick={onOpenStats}
            title={`Chuỗi ${stats.streakDays} ngày luyện nói liên tiếp!`}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 hover:bg-amber-500/20 transition-all text-xs font-semibold"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
            <span>{stats.streakDays}d</span>
          </button>

          {/* Level / XP Pill */}
          <button
            id="level-stats-btn"
            onClick={onOpenStats}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-200 hover:bg-indigo-500/20 transition-all text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Lv.{levelInfo.level}</span>
            <div className="hidden sm:block w-10 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </button>

          {/* Settings button */}
          <button
            id="settings-btn"
            onClick={onOpenSettings}
            title="Cài đặt giọng đọc & tùy chọn"
            aria-label="Cài đặt"
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
