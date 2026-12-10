import { describe, expect, it } from "vitest";
import { HOME_TZ, ZONES } from "./worldZones";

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
