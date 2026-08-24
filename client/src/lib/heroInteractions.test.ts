import { describe, expect, it } from "vitest";
import { clearProductModelUrl, getBulbAriaLabel, HERO_BULB_GLOW_DURATION_MS, HERO_BULB_HINT, HERO_TV_BLINK_DURATION_MS, HERO_TV_HINT } from "./heroInteractions";

describe("hero interactions", () => {
  it("removes the product model from the URL when details close", () => {
    expect(clearProductModelUrl("https://gtron.example/?model=GT-100&source=catalogue")).toBe("https://gtron.example/?source=catalogue");
  });

  it("describes the correct bulb action for each theme", () => {
    expect(getBulbAriaLabel("light")).toContain("dark theme");
    expect(getBulbAriaLabel("dark")).toContain("light theme");
  });

  it("keeps the TV blink sequence short and intentional", () => {
    expect(HERO_TV_BLINK_DURATION_MS).toBe(2600);
  });

  it("keeps the bulb tap glow subtle and brief", () => {
    expect(HERO_BULB_GLOW_DURATION_MS).toBe(520);
    expect(HERO_BULB_GLOW_DURATION_MS).toBeLessThan(700);
  });

  it("exposes concise hints for the interactive hero controls", () => {
    expect(HERO_BULB_HINT.toLowerCase()).toContain("theme");
    expect(HERO_TV_HINT.toLowerCase()).toContain("blink");
  });
});
