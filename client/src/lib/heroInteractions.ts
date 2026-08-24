export type HeroTheme = "light" | "dark";

export function clearProductModelUrl(currentUrl: string): string {
  const url = new URL(currentUrl);
  url.searchParams.delete("model");
  return url.toString();
}

export function getBulbAriaLabel(theme: HeroTheme): string {
  return theme === "dark"
    ? "Turn on the ceiling bulb and switch to light theme"
    : "Turn off the ceiling bulb and switch to dark theme";
}

export const HERO_TV_BLINK_DURATION_MS = 2600;
export const HERO_BULB_GLOW_DURATION_MS = 520;

export const HERO_BULB_HINT = "Tap bulb: switch theme";
export const HERO_TV_HINT = "Tap TV: GTRON blink";
