import { describe, expect, it } from "vitest";
import { resolveRelyingParty } from "@/lib/auth/webauthn";

const productionEnv = {
  envRpID: "lifeos-diary.vercel.app",
  envOrigin: "https://lifeos-diary.vercel.app",
};

describe("resolveRelyingParty", () => {
  it("uses the request host when the configured id is a sibling vercel.app site", () => {
    expect(
      resolveRelyingParty({
        ...productionEnv,
        forwardedHost: "mysahar.vercel.app",
        forwardedProto: "https",
      }),
    ).toEqual({
      rpID: "mysahar.vercel.app",
      origin: "https://mysahar.vercel.app",
    });
  });

  it("keeps the configured id on the host it was created for", () => {
    expect(
      resolveRelyingParty({
        ...productionEnv,
        forwardedHost: "lifeos-diary.vercel.app",
        forwardedProto: "https",
      }),
    ).toEqual({
      rpID: "lifeos-diary.vercel.app",
      origin: "https://lifeos-diary.vercel.app",
    });
  });

  it("gives each extra vercel host its own id", () => {
    expect(
      resolveRelyingParty({
        ...productionEnv,
        hostHeader: "mydiary-chi.vercel.app",
        forwardedProto: "https",
      }).rpID,
    ).toBe("mydiary-chi.vercel.app");
  });

  it("does not treat vercel.app itself as a shared parent", () => {
    expect(
      resolveRelyingParty({
        envRpID: "vercel.app",
        envOrigin: "https://vercel.app",
        forwardedHost: "mysahar.vercel.app",
        forwardedProto: "https",
      }).rpID,
    ).toBe("mysahar.vercel.app");
  });

  it("uses localhost from the request in dev", () => {
    expect(
      resolveRelyingParty({
        envRpID: "localhost",
        envOrigin: "http://localhost:3000",
        hostHeader: "localhost:3000",
      }),
    ).toEqual({ rpID: "localhost", origin: "http://localhost:3000" });
  });

  it("falls back to the configured id when the host is an address", () => {
    expect(
      resolveRelyingParty({
        envRpID: "localhost",
        envOrigin: "http://localhost:3000",
        hostHeader: "127.0.0.1:3000",
      }),
    ).toEqual({ rpID: "localhost", origin: "http://localhost:3000" });
  });
});
