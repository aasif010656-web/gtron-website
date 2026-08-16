import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const publicDirectory = resolve(import.meta.dirname, "../public");

describe("GTRON installable web-app configuration", () => {
  it("declares standalone installation metadata and transparent icon assets", () => {
    const manifest = JSON.parse(readFileSync(resolve(publicDirectory, "manifest.webmanifest"), "utf8"));

    expect(manifest.display).toBe("standalone");
    expect(manifest.short_name).toBe("GTRON");
    expect(manifest.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ sizes: "192x192", src: "/manus-storage/gtron-icon-192_ea086d4d.png" }),
        expect.objectContaining({ sizes: "512x512", src: "/manus-storage/gtron-icon-512_5a6a54f5.png" }),
      ]),
    );
  });
});
