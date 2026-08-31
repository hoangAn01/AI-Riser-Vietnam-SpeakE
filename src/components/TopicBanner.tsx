import React from "react";
import { Sparkles, Dices, RefreshCw, Layers } from "lucide-react";
import { TopicScenario, PracticeMode, DifficultyLevel } from "../types";

interface TopicBannerProps {
  topic: TopicScenario | null;
  mode: PracticeMode;
  difficulty: DifficultyLevel;
  onRefreshTopic: () => void;
  isLoading: boolean;
}

export const TopicBanner: React.FC<TopicBannerProps> = ({
  topic,
  mode,
  difficulty,
  onRefreshTopic,
  isLoading,
}) => {
  if (!topic) return null;

  return (
    <div className="mx-3 sm:mx-0 my-3 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-cyan-950/50 border border-indigo-500/20 shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="p-2 rounded-xl bg-indigo-500/20 text-cyan-400 mt-0.5 flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
                Chủ đề luyện tập:
              </span>
              <span className="text-xs font-bold text-white bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                {topic.topicTitle}
              </span>
              <span className="text-xs text-indigo-300">({topic.topicTitleVi})</span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              👉 <strong className="text-slate-200">Tình huống:</strong> {topic.scenarioVi}
            </p>
          </div>
        </div>

        <button
          id="refresh-topic-banner-btn"
          onClick={onRefreshTopic}
          disabled={isLoading}
          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors disabled:opacity-40 flex-shrink-0"
          title="Đổi chủ đề ngẫu nhiên khác"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-cyan-400" : ""}`} />
        </button>
      </div>
    </div>
  );
};
