import React, { useState } from "react";
import { Mic, MicOff, Lightbulb, Dices, Keyboard, Send, Volume2, Sparkles, Loader2 } from "lucide-react";

interface VoiceControlsProps {
  isListening: boolean;
  isProcessing: boolean;
  isPlayingAudio: boolean;
  liveTranscript: string;
  onStartListening: () => void;
  onStopListening: () => void;
  onRequestHint: () => void;
  onRequestNewTopic: () => void;
  onReplayLastAI: () => void;
  onSendTypedText: (text: string) => void;
  isMicSupported: boolean;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  isListening,
  isProcessing,
  isPlayingAudio,
  liveTranscript,
  onStartListening,
  onStopListening,
  onRequestHint,
  onRequestNewTopic,
  onReplayLastAI,
  onSendTypedText,
  isMicSupported,
}) => {
  const [showTextInput, setShowTextInput] = useState(false);
  const [typedText, setTypedText] = useState("");

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim() || isProcessing) return;
    onSendTypedText(typedText.trim());
    setTypedText("");
    setShowTextInput(false);
  };

  return (
    <div className="sticky bottom-0 z-20 w-full bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/80 p-3 sm:p-4 shadow-2xl">
      <div className="max-w-3xl mx-auto flex flex-col items-center">
        {/* Live Interim Transcript Banner while listening */}
        {isListening && (
          <div className="w-full mb-3 px-4 py-2.5 rounded-2xl bg-indigo-950/70 border border-indigo-500/40 text-indigo-100 flex items-center justify-between gap-3 shadow-lg shadow-indigo-950/50 animate-fade-in">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="flex h-2.5 w-2.5 relative flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
              </span>
              <span className="text-xs sm:text-sm font-medium italic truncate">
                {liveTranscript ? `"${liveTranscript}"` : "Đang lắng nghe bạn nói tiếng Anh..."}
              </span>
            </div>
            {/* Audio Waveform visualizer bars */}
            <div className="flex items-center gap-1">
              <span className="w-1 h-3 bg-cyan-400 rounded-full animate-pulse"></span>
              <span className="w-1 h-5 bg-cyan-300 rounded-full animate-pulse delay-75"></span>
              <span className="w-1 h-4 bg-indigo-400 rounded-full animate-pulse delay-150"></span>
              <span className="w-1 h-6 bg-cyan-400 rounded-full animate-pulse delay-100"></span>
              <span className="w-1 h-3 bg-indigo-400 rounded-full animate-pulse"></span>
            </div>
          </div>
        )}

        {/* Typed Input Fallback Drawer */}
        {showTextInput ? (
          <form onSubmit={handleSendText} className="w-full flex items-center gap-2 mb-2 animate-fade-in">
            <input
              id="typed-input-field"
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Gõ câu trả lời bằng tiếng Anh của bạn..."
              disabled={isProcessing}
              autoFocus
              className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 focus:border-cyan-400 rounded-2xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
            <button
              id="submit-typed-text-btn"
              type="submit"
              disabled={!typedText.trim() || isProcessing}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Gửi</span>
            </button>
            <button
              id="cancel-typed-input-btn"
              type="button"
              onClick={() => setShowTextInput(false)}
              className="px-3 py-3 rounded-2xl bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors"
            >
              Đóng
            </button>
          </form>
        ) : null}

        {/* Main Control Toolbar */}
        <div className="w-full flex items-center justify-between sm:justify-center gap-3 sm:gap-6">
          {/* Hint Button */}
          <button
            id="hint-action-btn"
            type="button"
            onClick={onRequestHint}
            disabled={isProcessing || isListening}
            className="flex flex-col items-center gap-1 p-2 sm:px-3 rounded-2xl text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 transition-all disabled:opacity-40"
            title="Nhận gợi ý mẫu câu trả lời phù hợp ngữ cảnh"
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] font-semibold">Gợi ý</span>
          </button>

          {/* Center Main Speech / Mic Button */}
          <div className="relative flex flex-col items-center">
            {isListening ? (
              <button
                id="stop-mic-btn"
                type="button"
                onClick={onStopListening}
                className="relative z-10 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-xl shadow-rose-600/40 animate-pulse-mic active:scale-95 transition-all cursor-pointer"
                title="Chạm để dừng và gửi bản ghi âm"
              >
                <MicOff className="w-7 h-7 sm:w-8 sm:h-8" />
              </button>
            ) : isProcessing ? (
              <div className="relative z-10 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-slate-800 border-2 border-indigo-500 flex items-center justify-center shadow-xl text-indigo-400">
                <Loader2 className="w-7 h-7 animate-spin text-cyan-400" />
              </div>
            ) : (
              <button
                id="start-mic-btn"
                type="button"
                onClick={onStartListening}
                className="relative z-10 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 hover:from-indigo-500 hover:to-cyan-300 text-white flex items-center justify-center shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 active:scale-95 transition-all cursor-pointer group"
                title="Chạm để nói tiếng Anh"
              >
                <Mic className="w-7 h-7 sm:w-8 sm:h-8 group-hover:scale-110 transition-transform" />
              </button>
            )}

            {/* Label under mic */}
            <span className="text-[11px] font-bold mt-1.5 text-slate-300">
              {isListening ? (
                <span className="text-rose-400 animate-pulse">Chạm để dừng</span>
              ) : isProcessing ? (
                <span className="text-cyan-300">Đang chấm điểm...</span>
              ) : (
                <span>Chạm để nói</span>
              )}
            </span>
          </div>

          {/* New Topic Generator Button */}
          <button
            id="new-topic-btn"
            type="button"
            onClick={onRequestNewTopic}
            disabled={isProcessing || isListening}
            className="flex flex-col items-center gap-1 p-2 sm:px-3 rounded-2xl text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80 transition-all disabled:opacity-40"
            title="Đổi kịch bản & câu hỏi luyện nói mới"
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Dices className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] font-semibold">Đổi đề</span>
          </button>

          {/* Replay AI Voice */}
          <button
            id="replay-toolbar-btn"
            type="button"
            onClick={onReplayLastAI}
            disabled={isProcessing || isListening}
            className={`flex flex-col items-center gap-1 p-2 sm:px-3 rounded-2xl transition-all disabled:opacity-40 ${
              isPlayingAudio
                ? "text-cyan-300 bg-cyan-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/80"
            }`}
            title="Nghe lại câu nói gần nhất của AI"
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300">
              <Volume2 className={`w-4 h-4 sm:w-5 sm:h-5 ${isPlayingAudio ? "text-cyan-400 animate-bounce" : ""}`} />
            </div>
            <span className="text-[11px] font-semibold">Nghe lại</span>
          </button>

          {/* Keyboard fallback toggle */}
          <button
            id="toggle-keyboard-btn"
            type="button"
            onClick={() => setShowTextInput(!showTextInput)}
            className={`flex flex-col items-center gap-1 p-2 sm:px-3 rounded-2xl transition-all ${
              showTextInput
                ? "text-indigo-300 bg-indigo-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/80"
            }`}
            title="Chế độ nhập văn bản nếu không dùng micro"
          >
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300">
              <Keyboard className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] font-semibold">Gõ phím</span>
          </button>
        </div>
      </div>
    </div>
  );
};
