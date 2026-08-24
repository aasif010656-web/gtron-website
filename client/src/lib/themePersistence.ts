export type PersistedTheme = "light" | "dark";

export const THEME_MIGRATION_KEY = "gtron-theme-migration-v5";
export const ANDROID_THEME_MIGRATION_KEY = "gtron-android-theme-migration-v1";

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function resolveInitialTheme(
  storage: ThemeStorage | undefined,
  defaultTheme: PersistedTheme = "light",
  forceLightFirst = false,
): PersistedTheme {
  if (!storage) return defaultTheme;

  if (forceLightFirst && storage.getItem(ANDROID_THEME_MIGRATION_KEY) !== "1") {
    storage.removeItem("theme");
    storage.setItem(ANDROID_THEME_MIGRATION_KEY, "1");
    return defaultTheme;
  }

  const migrated = storage.getItem(THEME_MIGRATION_KEY) === "1";
  const stored = storage.getItem("theme");

  if (!migrated) {
    storage.setItem(THEME_MIGRATION_KEY, "1");
    storage.removeItem("theme");
    return defaultTheme;
  }

  return stored === "dark" || stored === "light" ? stored : defaultTheme;
}
