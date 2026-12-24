export type PracticeMode = "daily" | "interview" | "toeic" | "debate";

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface WordMistake {
  word: string;
  correctedWord?: string;
  ipa: string;
  issueType: "pronunciation" | "grammar" | "vocabulary";
  tipVi: string;
}

export interface CoachingFeedback {
  grammarTip: string;
  pronunciationTip: string;
  betterPhrasing: string;
}

export interface TurnScoring {
  accuracyScore: number;
  fluencyScore: number;
  overallScore: number;
  praise: string;
}

export interface TurnFeedback {
  userCorrection: string;
  coaching: CoachingFeedback;
  scoring: TurnScoring;
  wordMistakes?: WordMistake[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  translation?: string;
  timestamp: number;
  feedback?: TurnFeedback;
  failed?: boolean; // the AI never answered this turn
  audioDuration?: number;
}

export interface UserStats {
  streakDays: number;
  lastActiveDate: string;
  totalXp: number;
  turnsCompletedToday: number;
  dailyGoal: number;
  accuracyScores: number[];
  fluencyScores: number[];
  level: number;
  levelTitle: string;
  totalWordsSpoken: number;
  totalTurnsCompleted: number;
}

export interface HintOption {
  english: string;
  vietnamese: string;
  keyVocabulary: string;
}

export interface TopicScenario {
  topicTitle: string;
  topicTitleVi: string;
  scenarioVi: string;
  starterQuestion: string;
  starterQuestionVi: string;
}

export interface VoiceSettings {
  speechRate: number; // 0.8, 1.0, 1.2
  autoPlayVoice: boolean;
  voiceGender: "female" | "male" | "default";
  showTranslationsByDefault: boolean;
}
