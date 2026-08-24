import { describe, expect, it } from "vitest";
import { ANDROID_THEME_MIGRATION_KEY, THEME_MIGRATION_KEY, resolveInitialTheme, type ThemeStorage } from "./themePersistence";

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const storage: ThemeStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  return { storage, values };
}

describe("theme persistence", () => {
  it("resets a stale dark preference once for the v5 migration", () => {
    const { storage, values } = createStorage({ theme: "dark" });

    expect(resolveInitialTheme(storage)).toBe("light");
    expect(values.get(THEME_MIGRATION_KEY)).toBe("1");
    expect(values.has("theme")).toBe(false);
  });

  it("preserves a later bulb-selected theme for ordinary web launches", () => {
    const { storage } = createStorage({ [THEME_MIGRATION_KEY]: "1", theme: "dark" });

    expect(resolveInitialTheme(storage)).toBe("dark");
  });

  it("forces a light-first cold launch for the Android wrapper", () => {
    const { storage, values } = createStorage({ [THEME_MIGRATION_KEY]: "1", theme: "dark" });

    expect(resolveInitialTheme(storage, "light", true)).toBe("light");
    expect(values.get(ANDROID_THEME_MIGRATION_KEY)).toBe("1");
    values.set("theme", "dark");
    expect(resolveInitialTheme(storage, "light", true)).toBe("dark");
  });
});
