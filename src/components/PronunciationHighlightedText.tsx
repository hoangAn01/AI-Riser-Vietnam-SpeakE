import React, { useState, useRef, useEffect } from "react";
import { Volume2, Sparkles, X, AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { WordMistake } from "../types";
import { speakText } from "../utils/audio";

interface PronunciationHighlightedTextProps {
  text: string;
  wordMistakes?: WordMistake[];
  speechRate?: number;
  className?: string;
}

export const PronunciationHighlightedText: React.FC<PronunciationHighlightedTextProps> = ({
  text,
  wordMistakes = [],
  speechRate = 0.95,
  className = "",
}) => {
  const [activeMistake, setActiveMistake] = useState<{
    mistake: WordMistake;
    wordIndex: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close popup if clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveMistake(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!wordMistakes || wordMistakes.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Normalize map of mistakes by lowercase stripped word
  const mistakeMap = new Map<string, WordMistake>();
  wordMistakes.forEach((m) => {
    if (m.word) {
      const cleanKey = m.word.trim().toLowerCase().replace(/[^\w]/g, "");
      mistakeMap.set(cleanKey, m);
    }
  });

  // Tokenize text into words, whitespace, and punctuation
  const tokens = text.split(/(\s+|[.,!?;:"'()[\]{}]+)/g).filter(Boolean);

  const handleWordClick = (mistake: WordMistake, index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeMistake?.wordIndex === index) {
      setActiveMistake(null);
    } else {
      setActiveMistake({ mistake, wordIndex: index });
      // Play correct pronunciation automatically on tap for seamless learning
      const wordToSpeak = mistake.correctedWord || mistake.word;
      speakText(wordToSpeak, { rate: speechRate });
    }
  };

  const handlePronounce = (wordToSpeak: string, e: React.MouseEvent) => {
    e.stopPropagation();
    speakText(wordToSpeak, { rate: speechRate });
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <span className="leading-relaxed">
        {tokens.map((token, idx) => {
          const cleanToken = token.trim().toLowerCase().replace(/[^\w]/g, "");
          const mistake = cleanToken ? mistakeMap.get(cleanToken) : undefined;

          if (mistake) {
            const isSelected = activeMistake?.wordIndex === idx;
            return (
              <span key={idx} className="relative inline-block mx-0.5">
                <button
                  type="button"
                  id={`word-mistake-btn-${idx}`}
                  onClick={(e) => handleWordClick(mistake, idx, e)}
                  className={`relative group inline-flex items-center px-1.5 py-0.5 rounded-md font-semibold cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? "bg-rose-500 text-white shadow-lg shadow-rose-950/60 ring-2 ring-rose-300"
                      : "bg-rose-950/50 text-rose-200 border-b-2 border-dashed border-rose-500 hover:bg-rose-900/60 hover:text-white"
                  }`}
                  title="Nhấp để xem cách phát âm chuẩn và mẹo sửa"
                >
                  <span>{token}</span>
                  <span className="ml-1 text-[9px] opacity-75 font-mono">⚠️</span>
                </button>

                {/* Interactive Popup Tooltip */}
                {isSelected && (
                  <div
                    id={`mistake-popup-${idx}`}
                    className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-40 w-64 sm:w-72 bg-slate-900/95 backdrop-blur-md border border-rose-500/40 rounded-2xl p-3 shadow-2xl text-left text-slate-100 animate-fade-in"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {mistake.issueType === "pronunciation"
                            ? "🗣️ Lỗi phát âm"
                            : mistake.issueType === "grammar"
                            ? "📝 Ngữ pháp"
                            : "💡 Từ vựng"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMistake(null);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Word & IPA block */}
                    <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm">
                            {mistake.correctedWord || mistake.word}
                          </span>
                          {mistake.correctedWord && mistake.correctedWord !== mistake.word && (
                            <span className="text-[10px] text-slate-400 line-through">
                              ({mistake.word})
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-cyan-300 tracking-wide font-medium">
                          {mistake.ipa.startsWith("/") ? mistake.ipa : `/${mistake.ipa}/`}
                        </div>
                      </div>

                      <button
                        type="button"
                        id={`pronounce-btn-${idx}`}
                        onClick={(e) => handlePronounce(mistake.correctedWord || mistake.word, e)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                        title="Nghe mẫu phát âm chuẩn"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe</span>
                      </button>
                    </div>

                    {/* Tip explanation in Vietnamese */}
                    <div className="text-xs text-slate-300 leading-relaxed bg-rose-950/20 border border-rose-500/20 p-2 rounded-xl">
                      <span className="font-semibold text-rose-300 block mb-0.5">
                        👉 Mẹo luyện tập:
                      </span>
                      {mistake.tipVi}
                    </div>

                    {/* Pointer arrow */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-6 border-x-transparent border-t-6 border-t-slate-900" />
                  </div>
                )}
              </span>
            );
          }

          return <span key={idx}>{token}</span>;
        })}
      </span>

      {/* Helper notice if mistakes are present */}
      {wordMistakes.length > 0 && (
        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-rose-300/90 font-medium">
          <AlertCircle className="w-3 h-3 text-rose-400 flex-shrink-0" />
          <span>
            {wordMistakes.length} từ cần chỉnh phát âm (bấm vào từ gạch chân đỏ ⚠️ để nghe mẫu & xem mẹo)
          </span>
        </div>
      )}
    </div>
  );
};
