import React, { useState } from "react";
import { MessageSquare, Briefcase, GraduationCap, Swords, Sparkles, Check, ChevronRight, X } from "lucide-react";
import { PracticeMode, DifficultyLevel } from "../types";
import { SpeakELogo } from "./SpeakELogo";

interface OnboardingModalProps {
  isOpen: boolean;
  currentMode: PracticeMode;
  currentDifficulty: DifficultyLevel;
  onSelect: (mode: PracticeMode, difficulty: DifficultyLevel) => void;
  onClose?: () => void;
  isInitial?: boolean;
}

interface ModeOption {
  id: PracticeMode;
  title: string;
  subtitle: string;
  descriptionVi: string;
  icon: React.ReactNode;
  tag: string;
  badgeColor: string;
}

const MODES: ModeOption[] = [
  {
    id: "daily",
    title: "Daily Chat",
    subtitle: "Trò chuyện đời thường",
    descriptionVi: "Thực hành giao tiếp tự nhiên về cuộc sống, sở thích, du lịch, ẩm thực với người bạn AI.",
    icon: <MessageSquare className="w-5 h-5 text-cyan-400" />,
    tag: "Phổ biến nhất",
    badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
  },
  {
    id: "interview",
    title: "Job Interview",
    subtitle: "Phỏng vấn xin việc",
    descriptionVi: "Luyện trả lời câu hỏi phỏng vấn chuẩn quốc tế: giới thiệu bản thân, điểm mạnh, xử lý tình huống.",
    icon: <Briefcase className="w-5 h-5 text-indigo-400" />,
    tag: "Chuyên nghiệp",
    badgeColor: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
  },
  {
    id: "toeic",
    title: "TOEIC Speaking",
    subtitle: "Luyện thi Speaking",
    descriptionVi: "Thực hành trả lời câu hỏi mô tả tranh, đưa ra giải pháp và bày tỏ ý kiến theo cấu trúc đề thi.",
    icon: <GraduationCap className="w-5 h-5 text-emerald-400" />,
    tag: "Luyện thi",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  },
  {
    id: "debate",
    title: "Debate & Opinion",
    subtitle: "Tranh luận & Phản biện",
    descriptionVi: "Bày tỏ quan điểm cá nhân, lập luận và phản biện các chủ đề xã hội, công nghệ, công việc.",
    icon: <Swords className="w-5 h-5 text-amber-400" />,
    tag: "Nâng cao phản xạ",
    badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  },
];

interface DifficultyOption {
  id: DifficultyLevel;
  title: string;
  level: string;
  descriptionVi: string;
  emoji: string;
}

const DIFFICULTIES: DifficultyOption[] = [
  {
    id: "easy",
    title: "Cơ bản (Easy)",
    level: "A1 - A2",
    descriptionVi: "Câu ngắn, từ vựng quen thuộc, AI nói chậm rãi và dễ hiểu.",
    emoji: "🐣",
  },
  {
    id: "medium",
    title: "Trung cấp (Medium)",
    level: "B1 - B2",
    descriptionVi: "Giao tiếp tự nhiên, thành ngữ thông dụng, tốc độ hội thoại chuẩn.",
    emoji: "🌿",
  },
  {
    id: "hard",
    title: "Nâng cao (Hard)",
    level: "C1 - C2",
    descriptionVi: "Từ vựng chuyên sâu, lập luận sắc bén, phản xạ nhanh và thử thách.",
    emoji: "🚀",
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  currentMode,
  currentDifficulty,
  onSelect,
  onClose,
  isInitial = false,
}) => {
  const [selectedMode, setSelectedMode] = useState<PracticeMode>(currentMode);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>(currentDifficulty);

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSelect(selectedMode, selectedDifficulty);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-5 sm:p-6 my-8">
        {/* Decorative ambient gradient */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <SpeakELogo size="lg" />
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-white">
                  {isInitial ? "Chào mừng đến với SpeakE! 🇻🇳" : "Tùy chỉnh luyện tập"}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Chọn chế độ và cấp độ phù hợp nhất với mục tiêu của bạn hôm nay.
              </p>
            </div>
          </div>
          {!isInitial && onClose && (
            <button
              id="close-onboarding-modal-btn"
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Practice Modes */}
        <div className="mb-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            1. Chọn chế độ luyện nói (Practice Mode)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MODES.map((mode) => {
              const isSelected = selectedMode === mode.id;
              return (
                <button
                  key={mode.id}
                  id={`mode-option-${mode.id}`}
                  type="button"
                  onClick={() => setSelectedMode(mode.id)}
                  className={`relative text-left p-3 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-950/50 border-indigo-500 ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-500/10"
                      : "bg-slate-850/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50">
                      {mode.icon}
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${mode.badgeColor}`}>
                      {mode.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-white text-sm flex items-center gap-1.5">
                      {mode.title}
                      {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                    </h3>
                    <p className="text-xs text-indigo-200/80 font-medium mb-1">{mode.subtitle}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {mode.descriptionVi}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            2. Chọn cấp độ của bạn (Difficulty)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((diff) => {
              const isSelected = selectedDifficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  id={`diff-option-${diff.id}`}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff.id)}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    isSelected
                      ? "bg-cyan-950/50 border-cyan-400 ring-2 ring-cyan-400/30 text-white"
                      : "bg-slate-850/60 border-slate-800 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <span className="text-xl block mb-1">{diff.emoji}</span>
                  <div className="text-xs font-bold font-heading">{diff.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{diff.level}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA Button */}
        <button
          id="confirm-onboarding-btn"
          type="button"
          onClick={handleSubmit}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-heading font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all cursor-pointer"
        >
          <span>Bắt đầu luyện nói ngay</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
