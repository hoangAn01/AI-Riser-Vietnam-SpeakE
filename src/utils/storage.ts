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

// The learner's own calendar day. The UTC day only changes at 7 a.m. in Vietnam.
export function getTodayDateString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Moves the stats on to today: a new day restarts the daily count and extends or breaks the streak.
function rollOverToToday(stats: UserStats): UserStats {
  const today = getTodayDateString();
  if (stats.lastActiveDate === today) return stats;

  const diffDays = Math.round((Date.parse(today) - Date.parse(stats.lastActiveDate)) / (1000 * 3600 * 24));
  let streakDays = stats.streakDays;
  if (diffDays === 1) streakDays += 1; // Consecutive day
  else if (diffDays > 1) streakDays = 1; // Streak broken

  return { ...stats, streakDays, lastActiveDate: today, turnsCompletedToday: 0 };
}

export function loadUserStats(): UserStats {
  const today = getTodayDateString();
  const defaultStats: UserStats = {
    streakDays: 1,
    lastActiveDate: today,
    totalXp: 50,
    turnsCompletedToday: 0,
    dailyGoal: 5,
    accuracyScores: [],
    fluencyScores: [],
    level: 1,
    levelTitle: LEVEL_TITLES[0],
    totalWordsSpoken: 0,
    totalTurnsCompleted: 0,
  };

  if (typeof window === "undefined") return defaultStats;

  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats;
    const parsed = JSON.parse(raw);

    const totalXp = parsed.totalXp ?? 50;
    const { level, levelTitle } = calculateLevel(totalXp);

    return rollOverToToday({
      streakDays: parsed.streakDays || 1,
      lastActiveDate: parsed.lastActiveDate || today,
      totalXp,
      turnsCompletedToday: parsed.turnsCompletedToday || 0,
      dailyGoal: parsed.dailyGoal || 5,
      accuracyScores: Array.isArray(parsed.accuracyScores) ? parsed.accuracyScores : [],
      fluencyScores: Array.isArray(parsed.fluencyScores) ? parsed.fluencyScores : [],
      level,
      levelTitle,
      totalWordsSpoken: parsed.totalWordsSpoken || 0,
      // Older saves have no turn counter. A turn earns about 32 XP on top of the 50 everyone starts with.
      totalTurnsCompleted: parsed.totalTurnsCompleted ?? Math.round((totalXp - 50) / 32),
    });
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
  previousStats: UserStats,
  accuracy: number,
  fluency: number,
  wordsSpoken: number
): { updatedStats: UserStats; gainedXp: number; leveledUp: boolean } {
  const currentStats = rollOverToToday(previousStats); // the app may have been open since yesterday
  const earnedXp = Math.round((accuracy + fluency) / 10) + 15; // ~30-35 XP per turn
  const newTotalXp = currentStats.totalXp + earnedXp;

  const oldLevelInfo = calculateLevel(currentStats.totalXp);
  const newLevelInfo = calculateLevel(newTotalXp);
  const leveledUp = newLevelInfo.level > oldLevelInfo.level;

  const updatedStats: UserStats = {
    ...currentStats,
    totalXp: newTotalXp,
    turnsCompletedToday: currentStats.turnsCompletedToday + 1,
    accuracyScores: [...currentStats.accuracyScores.slice(-19), accuracy],
    fluencyScores: [...currentStats.fluencyScores.slice(-19), fluency],
    level: newLevelInfo.level,
    levelTitle: newLevelInfo.levelTitle,
    totalWordsSpoken: currentStats.totalWordsSpoken + wordsSpoken,
    totalTurnsCompleted: currentStats.totalTurnsCompleted + 1,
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
