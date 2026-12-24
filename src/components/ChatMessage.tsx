import React, { useState } from "react";
import { Volume2, Sparkles, CheckCircle2, ChevronDown, ChevronUp, Copy, Check, BookOpen, Mic2, AlertCircle, RefreshCw } from "lucide-react";
import { ChatMessage as ChatMessageType } from "../types";
import { speakText } from "../utils/audio";
import { PronunciationHighlightedText } from "./PronunciationHighlightedText";

interface ChatMessageProps {
  message: ChatMessageType;
  isPlayingAudio: boolean;
  onPlayVoice: (text: string, id: string) => void;
  onRetry: (text: string) => void;
  speechRate: number;
}

export const ChatMessageItem: React.FC<ChatMessageProps> = ({
  message,
  isPlayingAudio,
  onPlayVoice,
  onRetry,
  speechRate,
}) => {
  const isAI = message.role === "assistant";
  const [showTranslation, setShowTranslation] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopyCorrection = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 70) return "text-indigo-300 border-indigo-500/40 bg-indigo-500/10";
    return "text-amber-400 border-amber-500/40 bg-amber-500/10";
  };

  if (isAI) {
    return (
      <div className="flex items-start gap-2.5 sm:gap-3.5 my-3 animate-fade-in group">
        {/* Mascot Avatar */}
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex-shrink-0 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-500/20">
          🤖
        </div>

        <div className="flex-1 max-w-[85%] sm:max-w-[78%]">
          {/* Main Bubble */}
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl rounded-tl-sm p-3.5 sm:p-4 text-slate-100 shadow-sm">
            <p className="text-sm sm:text-base leading-relaxed font-medium select-text">
              {message.text}
            </p>

            {/* Translation preview if toggled */}
            {showTranslation && message.translation && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-700/60 text-xs sm:text-sm text-cyan-300/90 italic bg-cyan-950/20 px-2.5 py-1.5 rounded-lg">
                🇻🇳 {message.translation}
              </div>
            )}

            {/* Bottom Actions for AI Message */}
            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-700/50">
              <button
                id={`replay-ai-msg-${message.id}`}
                onClick={() => onPlayVoice(message.text, message.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  isPlayingAudio
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse"
                    : "bg-slate-700/60 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
                title="Nghe phát âm chuẩn của SpeakE"
              >
                {isPlayingAudio ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                    <span>Đang đọc...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Nghe lại (Replay)</span>
                  </>
                )}
              </button>

              {message.translation && (
                <button
                  id={`translate-ai-msg-${message.id}`}
                  onClick={() => setShowTranslation(!showTranslation)}
                  className="px-2 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-cyan-300 hover:bg-slate-700/40 transition-colors"
                >
                  {showTranslation ? "Ẩn dịch" : "🇻🇳 Dịch nghĩa"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User Message with Rich Feedback Coaching Card
  return (
    <div className="flex flex-col items-end my-3 animate-fade-in">
      {/* User Chat Bubble with interactive pronunciation error highlights */}
      <div className="flex items-start justify-end gap-2 max-w-[90%] sm:max-w-[85%]">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-2xl rounded-tr-sm p-3.5 sm:p-4 shadow-md shadow-indigo-900/30">
          <div className="flex items-center gap-1.5 text-[11px] text-indigo-200 font-semibold mb-1.5">
            <Mic2 className="w-3 h-3 text-cyan-300" />
            <span>Bạn đã nói:</span>
          </div>
          <div className="text-sm sm:text-base leading-relaxed font-medium">
            <PronunciationHighlightedText
              text={message.text}
              wordMistakes={message.feedback?.wordMistakes}
              speechRate={speechRate}
            />
          </div>
        </div>
      </div>

      {message.failed && (
        <button
          type="button"
          onClick={() => onRetry(message.text)}
          className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-white cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Chưa gửi được. Bấm để thử lại</span>
        </button>
      )}

      {/* Turn Feedback & Coaching Card */}
      {message.feedback && (
        <div className="w-full max-w-[92%] sm:max-w-[88%] mt-2.5 bg-slate-850/90 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg shadow-black/20">
          {/* Feedback Header: Scores & Collapse Toggle */}
          <div
            onClick={() => setIsFeedbackOpen(!isFeedbackOpen)}
            className="flex items-center justify-between px-3.5 py-2.5 bg-slate-800/80 border-b border-slate-700/60 cursor-pointer hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Đánh giá & Coaching:</span>
              </span>

              {/* Accuracy & Fluency Score Badges */}
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${getScoreColor(
                  message.feedback.scoring.accuracyScore
                )}`}
              >
                Độ chính xác: {message.feedback.scoring.accuracyScore}/100
              </span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${getScoreColor(
                  message.feedback.scoring.fluencyScore
                )}`}
              >
                Độ lưu loát: {message.feedback.scoring.fluencyScore}/100
              </span>
            </div>

            <button
              id={`toggle-feedback-${message.id}`}
              className="text-slate-400 hover:text-white p-1"
              aria-label="Toggle feedback"
            >
              {isFeedbackOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Feedback Content */}
          {isFeedbackOpen && (
            <div className="p-3.5 sm:p-4 space-y-3 text-xs sm:text-sm">
              {/* Praise message */}
              {message.feedback.scoring.praise && (
                <div className="text-emerald-300 font-semibold bg-emerald-950/30 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                  <span>🎉</span>
                  <span>{message.feedback.scoring.praise}</span>
                </div>
              )}

              {/* Specific Word-by-Word Pronunciation Mistakes List */}
              {message.feedback.wordMistakes && message.feedback.wordMistakes.length > 0 && (
                <div className="bg-rose-950/30 border border-rose-500/30 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Chi tiết các từ phát âm chưa chuẩn:</span>
                    </span>
                    <span className="text-[10px] text-rose-300/80 font-medium">
                      ({message.feedback.wordMistakes.length} từ)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {message.feedback.wordMistakes.map((wm, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-slate-900/90 border border-rose-500/30 flex flex-col justify-between gap-1.5"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white text-xs">
                                {wm.correctedWord || wm.word}
                              </span>
                              {wm.correctedWord && wm.correctedWord !== wm.word && (
                                <span className="text-[10px] text-slate-400 line-through">
                                  ({wm.word})
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-cyan-300 font-semibold">
                              {wm.ipa.startsWith("/") ? wm.ipa : `/${wm.ipa}/`}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakText(wm.correctedWord || wm.word, { rate: speechRate })}
                            className="p-1.5 rounded-md bg-indigo-600/80 hover:bg-indigo-500 text-white transition-all flex items-center gap-1 text-[11px] cursor-pointer"
                            title="Nghe phát âm chuẩn"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-snug bg-rose-950/40 p-1.5 rounded border border-rose-500/20">
                          {wm.tipVi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Polished / Corrected Sentence */}
              <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Câu chuẩn chỉnh (Polished phrasing):</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      id={`listen-correction-${message.id}`}
                      onClick={() => speakText(message.feedback!.userCorrection, { rate: speechRate })}
                      className="p-1 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                      title="Nghe cách đọc câu này"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`copy-correction-${message.id}`}
                      onClick={() => handleCopyCorrection(message.feedback!.userCorrection)}
                      className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Sao chép câu chuẩn"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <p className="text-slate-100 font-semibold italic text-sm">
                  "{message.feedback.userCorrection}"
                </p>
              </div>

              {/* Grammar / Vocabulary Coaching Tip */}
              {message.feedback.coaching.grammarTip && (
                <div className="text-slate-300 bg-indigo-950/20 border border-indigo-500/20 p-2.5 rounded-xl">
                  <span className="text-[11px] font-bold text-indigo-300 block mb-0.5">
                    💡 Mẹo ngữ pháp & dùng từ:
                  </span>
                  <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                    {message.feedback.coaching.grammarTip}
                  </p>
                </div>
              )}

              {/* Pronunciation Spotlight with IPA */}
              {message.feedback.coaching.pronunciationTip && (
                <div className="text-slate-300 bg-amber-950/20 border border-amber-500/20 p-2.5 rounded-xl">
                  <span className="text-[11px] font-bold text-amber-300 block mb-0.5">
                    🗣️ Tiêu điểm phát âm (IPA & Mẹo người Việt):
                  </span>
                  <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                    {message.feedback.coaching.pronunciationTip}
                  </p>
                </div>
              )}

              {/* Better Native Phrasing */}
              {message.feedback.coaching.betterPhrasing && (
                <div className="text-slate-400 text-xs flex items-start gap-1.5 pt-1">
                  <BookOpen className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-300 font-medium">Cách nói tự nhiên hơn của người bản xứ: </strong>
                    <span className="text-cyan-200">"{message.feedback.coaching.betterPhrasing}"</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
