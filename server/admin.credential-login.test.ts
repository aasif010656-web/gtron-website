import { describe, expect, it } from "vitest";
import { isValidGtronAdminCredentials } from "./routers";
import { sdk } from "./_core/sdk";

describe("GTRON credential admin access", () => {
  it.skipIf(
    !process.env.GTRON_ADMIN_USERNAME || !process.env.GTRON_ADMIN_PASSWORD
  )("accepts the managed administrator secret pair", () => {
    const username = process.env.GTRON_ADMIN_USERNAME;
    const password = process.env.GTRON_ADMIN_PASSWORD;
    expect(username).toBeTruthy();
    expect(password).toBeTruthy();
    expect(
      isValidGtronAdminCredentials({
        username: username ?? "",
        password: password ?? "",
      })
    ).toBe(true);
  });

  it("rejects invalid credentials", () => {
    expect(
      isValidGtronAdminCredentials({
        username: "not-the-admin",
        password: "not-the-password",
      })
    ).toBe(false);
  });

  it.skipIf(!process.env.JWT_SECRET)(
    "issues a session token accepted by the normal verifier",
    async () => {
      const token = await sdk.signSession({
        openId: "gtron-admin-local",
        appId: process.env.VITE_APP_ID ?? "gtron-test",
        name: "GTRON Administrator",
      });
      const session = await sdk.verifySession(token);
      expect(session?.openId).toBe("gtron-admin-local");
      expect(session?.name).toBe("GTRON Administrator");
    }
  );
});
