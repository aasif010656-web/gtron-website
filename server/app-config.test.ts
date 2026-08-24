import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("GTRON app configuration", () => {
  it("exposes the configured application title in the document head", () => {
    const html = readFileSync(
      resolve(import.meta.dirname, "../client/index.html"),
      "utf8"
    );
    expect(html).toContain("<title>GTRON — Home Technology Catalogue</title>");
  });
});
