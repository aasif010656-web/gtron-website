import { describe, expect, it } from "vitest";

describe("GTRON app configuration", () => {
  it("exposes the configured application title", () => {
    expect(process.env.VITE_APP_TITLE).toBe("GTRON Website Preview");
  });
});
