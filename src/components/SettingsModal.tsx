import React from "react";
import { Sliders, Volume2, Gauge, RefreshCw, Trash2, X, Sparkles } from "lucide-react";
import { VoiceSettings } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  settings: VoiceSettings;
  onUpdateSettings: (settings: VoiceSettings) => void;
  onResetConversation: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onResetConversation,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
              <Sliders className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-heading font-bold text-white text-base sm:text-lg">
                Cài đặt & Tùy chọn giọng đọc
              </h3>
              <p className="text-xs text-slate-400">
                Điều chỉnh âm thanh & trải nghiệm học tập
              </p>
            </div>
          </div>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4">
          {/* Speech Rate */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <span>Tốc độ đọc của AI (Speech Rate)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Chậm (0.8x)", val: 0.8 },
                { label: "Tự nhiên (0.95x)", val: 0.95 },
                { label: "Nhanh (1.15x)", val: 1.15 },
              ].map((rate) => {
                const isSelected = Math.abs(settings.speechRate - rate.val) < 0.05;
                return (
                  <button
                    key={rate.val}
                    id={`speech-rate-btn-${rate.val}`}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, speechRate: rate.val })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-indigo-950/60 border-indigo-500 text-cyan-300 ring-2 ring-indigo-500/30"
                        : "bg-slate-850/70 border-slate-850 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                  >
                    {rate.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto Play AI Voice */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-850/60 border border-slate-800">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <div>
                <div className="text-xs font-bold text-white">Tự động phát giọng đọc của AI</div>
                <div className="text-[11px] text-slate-400">Tự động đọc to mỗi khi SpeakE phản hồi</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="toggle-auto-play-voice"
                type="checkbox"
                checked={settings.autoPlayVoice}
                onChange={(e) => onUpdateSettings({ ...settings, autoPlayVoice: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Reset Conversation */}
          <div className="pt-2 border-t border-slate-800">
            <button
              id="reset-conversation-btn"
              type="button"
              onClick={() => {
                if (window.confirm("Bạn có chắc muốn xóa lịch sử trò chuyện và bắt đầu phiên mới?")) {
                  onResetConversation();
                  onClose();
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-rose-500/30 bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Bắt đầu cuộc trò chuyện mới (Reset Chat)</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            id="close-settings-footer-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
