import { describe, expect, it } from "vitest";
import { HOME_TZ, getZones } from "./worldZones";

const ZONES = getZones();

describe("world clock zones", () => {
  it("starts with Toronto", () => {
    expect(ZONES[0].tz).toBe(HOME_TZ);
  });
  it("only uses time zones the browser knows", () => {
    for (const z of ZONES) expect(() => new Intl.DateTimeFormat("en", { timeZone: z.tz }), z.label).not.toThrow();
  });
  it("has no duplicate places", () => {
    expect(new Set(ZONES.map((z) => z.label)).size).toBe(ZONES.length);
  });
  it("covers every country", () => {
    expect(new Set(ZONES.map((z) => z.label.split(", ").pop())).size).toBeGreaterThanOrEqual(195);
  });
});

describe("every time zone", () => {
  it("includes every zone the runtime knows", () => {
    const canon = (tz: string) => new Intl.DateTimeFormat("en-US", { timeZone: tz }).resolvedOptions().timeZone;
    const have = new Set(ZONES.map((z) => canon(z.tz)));
    const missing = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("timeZone").filter((tz) => !have.has(canon(tz)));
    expect(missing).toEqual([]);
  });
});
