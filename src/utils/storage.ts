import { UserStats, VoiceSettings } from "../types";

const STATS_KEY = "speakpal_user_stats_v1";
const SETTINGS_KEY = "speakpal_settings_v1";

const LEVEL_TITLES = [
  "Beginner Speaker (Mầm non)",
  "Curious Learner (Tập tành)",
  "Confident Speaker (Tự tin)",
  "Fluent Explorer (Trôi chảy)",
  "Eloquent Master (Lưu loát)",
  "Native-like Legend (Xuất thần)",
];

export function calculateLevel(xp: number): { level: number; levelTitle: string; currentLevelXp: number; nextLevelXp: number } {
  // 100 XP per level escalating
  const level = Math.min(Math.floor(xp / 150) + 1, LEVEL_TITLES.length);
  const levelTitle = LEVEL_TITLES[level - 1] || LEVEL_TITLES[LEVEL_TITLES.length - 1];
  const currentLevelXp = xp % 150;
  const nextLevelXp = 150;
  return { level, levelTitle, currentLevelXp, nextLevelXp };
}

export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}

export function loadUserStats(): UserStats {
  const today = getTodayDateString();
  const defaultStats: UserStats = {
    streakDays: 1,
    lastActiveDate: today,
    totalXp: 50,
    turnsCompletedToday: 0,
    dailyGoal: 5,
    accuracyScores: [85],
    fluencyScores: [80],
    level: 1,
    levelTitle: LEVEL_TITLES[0],
    totalWordsSpoken: 0,
  };

  if (typeof window === "undefined") return defaultStats;

  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats;
    const parsed = JSON.parse(raw);

    // Check streak date
    let streakDays = parsed.streakDays || 1;
    let turnsToday = parsed.turnsCompletedToday || 0;
    const lastDate = parsed.lastActiveDate || today;

    if (lastDate !== today) {
      const last = new Date(lastDate);
      const current = new Date(today);
      const diffDays = Math.round((current.getTime() - last.getTime()) / (1000 * 3600 * 24));

      if (diffDays === 1) {
        // Consecutive day
        streakDays += 1;
      } else if (diffDays > 1) {
        // Streak broken
        streakDays = 1;
      }
      turnsToday = 0; // reset for new day
    }

    const { level, levelTitle } = calculateLevel(parsed.totalXp || 50);

    return {
      streakDays,
      lastActiveDate: today,
      totalXp: parsed.totalXp ?? 50,
      turnsCompletedToday: turnsToday,
      dailyGoal: parsed.dailyGoal || 5,
      accuracyScores: Array.isArray(parsed.accuracyScores) ? parsed.accuracyScores : [85],
      fluencyScores: Array.isArray(parsed.fluencyScores) ? parsed.fluencyScores : [80],
      level,
      levelTitle,
      totalWordsSpoken: parsed.totalWordsSpoken || 0,
    };
  } catch (e) {
    console.warn("Failed to load user stats from localStorage:", e);
    return defaultStats;
  }
}

export function saveUserStats(stats: UserStats): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.warn("Failed to save stats to localStorage:", e);
  }
}

export function recordCompletedTurn(
  currentStats: UserStats,
  accuracy: number,
  fluency: number,
  wordsSpoken: number
): { updatedStats: UserStats; gainedXp: number; leveledUp: boolean } {
  const earnedXp = Math.round((accuracy + fluency) / 10) + 15; // ~30-35 XP per turn
  const newTotalXp = currentStats.totalXp + earnedXp;

  const oldLevelInfo = calculateLevel(currentStats.totalXp);
  const newLevelInfo = calculateLevel(newTotalXp);
  const leveledUp = newLevelInfo.level > oldLevelInfo.level;

  const updatedStats: UserStats = {
    ...currentStats,
    lastActiveDate: getTodayDateString(),
    totalXp: newTotalXp,
    turnsCompletedToday: currentStats.turnsCompletedToday + 1,
    accuracyScores: [...currentStats.accuracyScores.slice(-19), accuracy],
    fluencyScores: [...currentStats.fluencyScores.slice(-19), fluency],
    level: newLevelInfo.level,
    levelTitle: newLevelInfo.levelTitle,
    totalWordsSpoken: currentStats.totalWordsSpoken + wordsSpoken,
  };

  saveUserStats(updatedStats);
  return { updatedStats, gainedXp: earnedXp, leveledUp };
}

export function loadSettings(): VoiceSettings {
  const defaultSettings: VoiceSettings = {
    speechRate: 0.95,
    autoPlayVoice: true,
    voiceGender: "default",
    showTranslationsByDefault: false,
  };

  if (typeof window === "undefined") return defaultSettings;

  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: VoiceSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn("Failed to save settings:", e);
  }
}
