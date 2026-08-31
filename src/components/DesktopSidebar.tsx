import React from "react";
import {
  Sparkles,
  Flame,
  Award,
  BookOpen,
  Volume2,
  RefreshCw,
  Zap,
  SlidersHorizontal,
  ChevronRight,
  HelpCircle,
} from "lucide-react";
import { PracticeMode, DifficultyLevel, TopicScenario, UserStats, VoiceSettings } from "../types";
import { calculateLevel } from "../utils/storage";
import { SpeakELogo } from "./SpeakELogo";

interface DesktopSidebarProps {
  mode: PracticeMode;
  difficulty: DifficultyLevel;
  topic: TopicScenario | null;
  stats: UserStats;
  voiceSettings: VoiceSettings;
  onSelectMode: (mode: PracticeMode) => void;
  onSelectDifficulty: (diff: DifficultyLevel) => void;
  onRefreshTopic: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
  isTopicLoading: boolean;
}

const MODES: { id: PracticeMode; title: string; subtitle: string; icon: string }[] = [
  { id: "daily", title: "Daily Chat", subtitle: "Giao tiếp hàng ngày", icon: "☕" },
  { id: "interview", title: "Job Interview", subtitle: "Phỏng vấn xin việc", icon: "💼" },
  { id: "toeic", title: "TOEIC Speaking", subtitle: "Luyện thi Speaking", icon: "🎓" },
  { id: "debate", title: "Debate & Opinion", subtitle: "Tranh luận & Phản biện", icon: "⚔️" },
];

const DIFFICULTIES: { id: DifficultyLevel; label: string; tag: string }[] = [
  { id: "easy", label: "Dễ", tag: "A1-A2" },
  { id: "medium", label: "Vừa", tag: "B1-B2" },
  { id: "hard", label: "Nâng cao", tag: "C1-C2" },
];

const PRONUNCIATION_TIPS_VI = [
  { sound: "Âm đuôi /s/, /z/, /t/, /d/", tip: "Người Việt hay quên bật âm cuối. Ví dụ: 'likes' /laɪks/, 'worked' /wɜːkt/." },
  { sound: "Âm /θ/ & /ð/ (Th)", tip: "Đặt đầu lưỡi giữa 2 hàm răng khi phát âm 'think' /θɪŋk/ hoặc 'this' /ðɪs/." },
  { sound: "Trọng âm từ (Word Stress)", tip: "Nhấn mạnh rõ âm tiết chính, hạ giọng âm phụ (e.g. de-VE-lop, COM-for-ta-ble)." },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  mode,
  difficulty,
  topic,
  stats,
  voiceSettings,
  onSelectMode,
  onSelectDifficulty,
  onRefreshTopic,
  onOpenStats,
  onOpenSettings,
  onUpdateVoiceSettings,
  isTopicLoading,
}) => {
  const levelInfo = calculateLevel(stats.totalXp);
  const xpPercent = Math.min(100, Math.round((levelInfo.currentLevelXp / levelInfo.nextLevelXp) * 100));

  return (
    <aside className="hidden lg:flex flex-col w-80 xl:w-96 bg-slate-900 border-r border-slate-800 p-4 overflow-y-auto space-y-4 flex-shrink-0 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <SpeakELogo size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-lg text-white tracking-tight">
                SpeakE
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                AI Coach
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Luyện nói tiếng Anh chuẩn cùng AI
            </p>
          </div>
        </div>

        <button
          id="desktop-settings-btn"
          type="button"
          onClick={onOpenSettings}
          title="Cài đặt"
          className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Gamification Progress Card */}
      <div
        onClick={onOpenStats}
        className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/30 shadow-md cursor-pointer hover:border-indigo-500/50 transition-all group"
      >
        {/* Top Header Row: Level Name & Streak Badge */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-xl bg-indigo-500/20 text-cyan-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                <span className="text-cyan-300 font-extrabold">Lv.{levelInfo.level}</span>
                <span className="text-slate-400">•</span>
                <span className="truncate">{levelInfo.levelTitle}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold shrink-0 whitespace-nowrap">
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{stats.streakDays} ngày</span>
          </div>
        </div>

        {/* XP Info Row */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
          <span>Tiến độ kinh nghiệm</span>
          <span className="font-mono text-cyan-300 font-semibold">
            {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
          </span>
        </div>

        {/* XP Progress Bar */}
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-2.5">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
            style={{ width: `${xpPercent}%` }}
          />
        </div>

        {/* Bottom Metrics Row */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1.5 border-t border-slate-800/80">
          <span className="truncate">{stats.totalTurnsCompleted} lượt nói • {stats.totalWordsSpoken} từ</span>
          <span className="text-cyan-400 font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center shrink-0 ml-2">
            Chi tiết <ChevronRight className="w-3 h-3 ml-0.5" />
          </span>
        </div>
      </div>

      {/* Mode Selector */}
      <div>
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
          <span>Chế độ luyện tập</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {MODES.map((m) => {
            const isSelected = mode === m.id;
            return (
              <button
                key={m.id}
                id={`desktop-mode-btn-${m.id}`}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600/90 text-white shadow-md shadow-indigo-900/40 font-semibold border border-indigo-400/30"
                    : "bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{m.icon}</span>
                  <div>
                    <div className="text-xs font-bold leading-tight">{m.title}</div>
                    <div className="text-[10px] opacity-80">{m.subtitle}</div>
                  </div>
                </div>
                {isSelected && <Zap className="w-3.5 h-3.5 text-cyan-300" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Level Selector */}
      <div>
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
          Độ khó (Level)
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {DIFFICULTIES.map((d) => {
            const isSelected = difficulty === d.id;
            return (
              <button
                key={d.id}
                id={`desktop-diff-btn-${d.id}`}
                type="button"
                onClick={() => onSelectDifficulty(d.id)}
                className={`py-2 px-2 rounded-xl text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20"
                    : "bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <div className="text-xs font-bold leading-tight">{d.label}</div>
                <div className="text-[10px] opacity-80 font-mono">{d.tag}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Topic Scenario Box */}
      {topic && (
        <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Chủ đề hiện tại</span>
            </span>
            <button
              type="button"
              onClick={onRefreshTopic}
              disabled={isTopicLoading}
              className="text-[11px] text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40"
              title="Đổi chủ đề ngẫu nhiên"
            >
              <RefreshCw className={`w-3 h-3 ${isTopicLoading ? "animate-spin text-cyan-400" : ""}`} />
              <span>Đổi đề</span>
            </button>
          </div>
          <div className="text-xs font-bold text-white">{topic.topicTitle}</div>
          <div className="text-[11px] text-slate-400 leading-snug">{topic.scenarioVi}</div>
        </div>
      )}

      {/* Vietnamese Learner Pronunciation Tips */}
      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
        <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>Mẹo phát âm cho người Việt</span>
        </div>
        <div className="space-y-1.5">
          {PRONUNCIATION_TIPS_VI.map((item, idx) => (
            <div key={idx} className="text-[11px] text-slate-300 bg-slate-900/90 p-2 rounded-lg border border-slate-800">
              <span className="font-bold text-cyan-300 block mb-0.5">{item.sound}</span>
              <span className="text-slate-400 leading-snug">{item.tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Audio Speed Fast Bar */}
      <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Tốc độ đọc AI:</span>
        </div>
        <div className="flex items-center gap-1">
          {[0.8, 0.95, 1.15].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => onUpdateVoiceSettings({ ...voiceSettings, speechRate: rate })}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                voiceSettings.speechRate === rate
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
