import AsyncStorage from "@react-native-async-storage/async-storage";

export type AppThemeMode = "light" | "dark";

export interface AppSettings {
  theme: AppThemeMode;
  criesEnabled: boolean;
}

const SETTINGS_KEY = "@rotom_dex_settings";

// Keys used across the app so "Clear Saved Data" can reset them cleanly
const ALL_APP_STORAGE_KEYS = [
  "@rotom_dex_favorites",
  "@rotom_dex_collection",
  "@rotom_dex_team",
  "@rotom_dex_team_name",
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  criesEnabled: true,
};

export const getSettings = async (): Promise<AppSettings> => {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      criesEnabled:
        typeof parsed.criesEnabled === "boolean" ? parsed.criesEnabled : true,
    };
  } catch (error) {
    console.error("Error reading settings:", error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (
  updated: Partial<AppSettings>,
): Promise<AppSettings> => {
  try {
    const current = await getSettings();
    const next: AppSettings = { ...current, ...updated };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    return next;
  } catch (error) {
    console.error("Error saving settings:", error);
    return DEFAULT_SETTINGS;
  }
};

export const clearAllSavedData = async (): Promise<void> => {
  await AsyncStorage.multiRemove(ALL_APP_STORAGE_KEYS);
};
