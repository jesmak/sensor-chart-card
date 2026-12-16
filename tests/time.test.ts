import { describe, expect, it } from "vitest";

import { dayStart, formatTime } from "../src/time";

describe("dayStart", () => {
    const start = (at: string, zone?: string, days?: number) => new Date(dayStart(Date.parse(at), zone, days)).toISOString();

    it("is the zone's own midnight, and the browser's without a zone", () => {
        expect(start("2026-12-16T23:30:00Z", "Europe/London")).toBe("2026-12-16T00:00:00.000Z");
        expect(start("2026-12-16T23:30:00Z", "Europe/Helsinki")).toBe("2026-12-16T22:00:00.000Z");
        expect(start("2026-12-16T23:30:00Z")).toBe("2026-12-16T22:00:00.000Z");
    });

    it("is right on the days the clocks change, and over a month's end", () => {
        expect(start("2026-03-29T12:00:00Z", "Europe/Helsinki")).toBe("2026-03-28T22:00:00.000Z");
        expect(start("2026-03-29T12:00:00Z", "Europe/Helsinki", 1)).toBe("2026-03-29T21:00:00.000Z");
        expect(start("2026-10-25T12:00:00Z", "Europe/Helsinki")).toBe("2026-10-24T21:00:00.000Z");
        expect(start("2026-12-31T12:00:00Z", "Europe/Helsinki", 1)).toBe("2026-12-31T22:00:00.000Z");
    });
});

describe("formatTime", () => {
    it("writes the time in the zone", () => {
        const written = (zone?: string) =>
            formatTime(Date.parse("2026-12-16T10:00:00Z"), "fi", zone, { hour: "numeric", minute: "2-digit" });
        expect(written("Europe/London")).toBe("10.00");
        expect(written()).toBe("12.00");
    });
});
