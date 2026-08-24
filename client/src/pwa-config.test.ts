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
        expect.objectContaining({ sizes: "192x192", src: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663882401738/YODWmnnMqzhPvnkn.png" }),
        expect.objectContaining({ sizes: "512x512", src: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663882401738/edAVWLFIyRTYPTVr.png" }),
      ]),
    );
  });
});
