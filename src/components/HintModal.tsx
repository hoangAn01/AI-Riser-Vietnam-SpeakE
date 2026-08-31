import React from "react";
import { Lightbulb, Volume2, ArrowRight, X, Sparkles, Loader2, BookOpen } from "lucide-react";
import { HintOption } from "../types";
import { speakText } from "../utils/audio";

interface HintModalProps {
  isOpen: boolean;
  isLoading: boolean;
  hints: HintOption[];
  onClose: () => void;
  onSelectHint: (text: string) => void;
  speechRate: number;
}

export const HintModal: React.FC<HintModalProps> = ({
  isOpen,
  isLoading,
  hints,
  onClose,
  onSelectHint,
  speechRate,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-5 sm:p-6 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Lightbulb className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading font-bold text-white text-base sm:text-lg">
                Gợi ý mẫu câu trả lời (Speaking Hints)
              </h3>
              <p className="text-xs text-slate-400">
                Chọn 1 câu mẫu dưới đây để luyện đọc hoặc lấy ý tưởng trả lời
              </p>
            </div>
          </div>
          <button
            id="close-hint-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 overflow-y-auto flex-1 space-y-3">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
              <span className="text-sm font-medium">Đang tạo gợi ý câu trả lời tự nhiên...</span>
            </div>
          ) : hints.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              Không có gợi ý nào cho lượt này. Bạn có thể tự do chia sẻ suy nghĩ của mình!
            </div>
          ) : (
            hints.map((hint, idx) => (
              <div
                key={idx}
                className="bg-slate-850/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all group"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Lựa chọn {idx + 1}</span>
                  </div>
                  <button
                    id={`listen-hint-${idx}`}
                    onClick={() => speakText(hint.english, { rate: speechRate })}
                    className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                    title="Nghe mẫu phát âm"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-slate-100 font-semibold text-sm sm:text-base mb-1 leading-snug">
                  "{hint.english}"
                </p>

                <p className="text-xs text-slate-400 italic mb-2">
                  🇻🇳 {hint.vietnamese}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 gap-2">
                  <span className="text-[11px] text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded-md border border-indigo-500/20 truncate">
                    Từ khóa: {hint.keyVocabulary}
                  </span>

                  <button
                    id={`select-hint-${idx}`}
                    onClick={() => onSelectHint(hint.english)}
                    className="flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/50 px-2.5 py-1.5 rounded-xl border border-cyan-500/30 transition-colors"
                  >
                    <span>Luyện nói câu này</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            id="close-hints-footer-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
          >
            Đóng gợi ý
          </button>
        </div>
      </div>
    </div>
  );
};
