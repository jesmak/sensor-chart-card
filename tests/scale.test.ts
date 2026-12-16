import { describe, expect, it } from "vitest";

import {
    columnsOf,
    crosses,
    inScale,
    levelOf,
    limitBeyond,
    roundStep,
    scaleOf,
    sortedLimits,
    spread,
    timeTicks,
    wrappedWidth,
} from "../src/scale";

describe("scaleOf", () => {
    it("starts at zero when the values are near it, and follows them when they aren't", () => {
        expect(scaleOf([4, 90], {}, 4).min).toBe(0);
        const indoor = scaleOf([20, 23], {}, 4);
        expect(indoor.min).toBeGreaterThan(19);
        expect(indoor.max).toBeLessThan(24);
    });

    it("reaches a soft end exactly, and goes past it when a value does", () => {
        expect(scaleOf([4, 9], { soft_min: -20, soft_max: 100 }, 4)).toMatchObject({ min: -20, max: 100 });
        expect(scaleOf([4, 140], { soft_max: 100 }, 4).max).toBeGreaterThan(140);
    });

    it("starts at a soft minimum rather than at zero, until a value is under it", () => {
        expect(scaleOf([12, 22], { soft_min: 10 }, 4).min).toBe(10);
        expect(scaleOf([4, 90], { soft_min: 10 }, 4).min).toBe(0);
        expect(scaleOf([-22, -12], { soft_max: -10 }, 4).max).toBe(-10);
    });

    it("never goes past a hard end, for a false reading or a soft end", () => {
        expect(scaleOf([5, 2_690_760], { hard_max: 150 }, 4)).toMatchObject({ min: 0, max: 150 });
        expect(scaleOf([5], { soft_max: 500, hard_max: 150 }, 4).max).toBeLessThanOrEqual(150);
        expect(scaleOf([-40, 5], { hard_min: -10 }, 4).min).toBe(-10);
    });

    it("has a range for no values, for equal ones and for ones all past a hard end", () => {
        for (const [values, options] of [
            [[], {}],
            [[0, 0], {}],
            [[7, 7], {}],
            [[-7], {}],
            [[900], { hard_max: 150 }],
            [[-5], { hard_min: 0 }],
        ] as const) {
            const { min, max, ticks } = scaleOf([...values], options, 4);
            expect(max, JSON.stringify(values)).toBeGreaterThan(min);
            expect(ticks.length).toBeGreaterThan(0);
            expect(ticks.length).toBeLessThanOrEqual(5);
        }
    });

    it("puts its numbers on round steps without floating-point tails", () => {
        expect(scaleOf([0, 0.28], {}, 4).ticks).toEqual([0, 0.1, 0.2, 0.3]);
        expect(roundStep(100, 4)).toBe(25);
    });
});

describe("limits", () => {
    const limits = sortedLimits([{ value: 50 }, { value: 20 }, { value: 100 }]);

    it("are reached at their value, not past it", () => {
        expect([19.9, 20, 99, 100].map((value) => levelOf(value, limits))).toEqual([-1, 0, 1, 2]);
    });

    it("are in the scale at its very ends", () => {
        const scale = scaleOf([12, 22], { soft_max: 50 }, 4);
        expect(limits.filter((limit) => inScale(scale, limit))).toEqual([{ value: 20 }, { value: 50 }]);
    });

    it("name the nearest one beyond the scale only while none is in view", () => {
        const scale = (min: number, max: number) => ({ min, max, ticks: [] });
        expect(limitBeyond(scale(0, 10), limits)).toEqual({ limit: { value: 20 }, above: true });
        expect(limitBeyond(scale(0, 30), limits)).toBeUndefined();
        expect(limitBeyond(scale(120, 150), limits)).toEqual({ limit: { value: 100 }, above: false });
        expect(limitBeyond(scale(0, 10), [])).toBeUndefined();
    });
});

describe("timeTicks", () => {
    const time = (text: string) => new Date(text).getTime();

    it("gives whole hours, midnights or the firsts of months by the span", () => {
        const now = time("2026-12-14T17:20:00");
        expect(timeTicks(now - 24 * 3_600_000, now, 6)).toMatchObject({ unit: "hour" });
        const month = timeTicks(now - 30 * 86_400_000, now, 6);
        expect(month.unit).toBe("day");
        for (const at of month.times) expect(new Date(at).getHours()).toBe(0);
        const quarter = timeTicks(now - 90 * 86_400_000, now, 4);
        expect(quarter.times.map((at) => [new Date(at).getMonth() + 1, new Date(at).getDate()])).toEqual([
            [10, 1],
            [11, 1],
            [12, 1],
        ]);
    });

    it("stays at midnight over the change from summer time", () => {
        const { times } = timeTicks(time("2026-10-23T12:00:00"), time("2026-10-28T12:00:00"), 6);
        expect(times).toHaveLength(5);
        for (const at of times) expect(new Date(at).getHours()).toBe(0);
    });

    it("gives the same hours on both sides of a lost and a repeated hour", () => {
        for (const day of ["2026-03-29", "2026-10-25"]) {
            const { times } = timeTicks(time(`${day}T00:00:00`), time(`${day}T23:00:00`), 8);
            expect(times.map((at) => new Date(at).getHours())).toEqual([0, day === "2026-03-29" ? 4 : 3, 6, 9, 12, 15, 18, 21]);
        }
        const { times } = timeTicks(time("2026-03-29T00:00:00"), time("2026-03-29T06:00:00"), 8);
        expect(times.map((at) => new Date(at).getHours())).toEqual([0, 1, 2, 4, 5, 6]);
    });

    it("counts midnights and months in the zone given", () => {
        const start = Date.parse("2026-10-20T12:00:00Z");
        const days = timeTicks(start, start + 4 * 86_400_000, 6, "America/New_York").times;
        expect(days.map((at) => new Date(at).toISOString())).toEqual(["21", "22", "23", "24"].map((day) => `2026-10-${day}T04:00:00.000Z`));
        const months = timeTicks(start, start + 120 * 86_400_000, 4, "Asia/Kolkata").times;
        expect(months.map((at) => new Date(at).toISOString())).toContain("2026-10-31T18:30:00.000Z");
    });
});

describe("spread", () => {
    it("leaves apart names alone, and moves overlapping ones apart inside the plot", () => {
        expect(spread([10, 60], 14, 100)).toEqual([10, 60]);
        const placed = spread([95, 93, 94], 14, 100);
        const order = [...placed].sort((a, b) => a - b);
        expect(order).toEqual([58, 72, 86]);
        expect(placed[1]).toBe(58);
    });
});

describe("columnsOf", () => {
    it("leaves out the last readings whose values don't fit, and never the first", () => {
        const reading = { name: 80, value: 60 };
        const five = [reading, reading, reading, reading, reading];
        expect(columnsOf(five, 5 * 60 + 4 * 12, 12)).toHaveLength(5);
        expect(columnsOf(five, 5 * 60 + 4 * 12 - 1, 12)).toHaveLength(4);
        expect(columnsOf(five, 214, 12)).toEqual([63, 63, 63]);
        expect(columnsOf(five, 40, 12)).toHaveLength(1);
    });

    it("gives equal widths while every reading fits its share", () => {
        expect(
            columnsOf(
                [
                    { name: 40, value: 60 },
                    { name: 90, value: 30 },
                ],
                212,
                12,
            ),
        ).toEqual([100, 100]);
    });

    it("keeps readings together when there is far more room than they need", () => {
        expect(
            columnsOf(
                [
                    { name: 40, value: 70 },
                    { name: 25, value: 70 },
                ],
                466,
                12,
            ),
        ).toEqual([90, 90]);
    });

    it("gives each what it needs when the longest name doesn't fit an equal share", () => {
        expect(
            columnsOf(
                [
                    { name: 130, value: 60 },
                    { name: 20, value: 30 },
                ],
                212,
                12,
            ),
        ).toEqual([150, 50]);
    });

    it("keeps the distances even when names have to be cut anyway", () => {
        const snow = [90, 70, 70, 60, 60].map((name) => ({ name, value: 48 }));
        expect(new Set(columnsOf(snow, 350, 12))).toEqual(new Set([60]));
    });

    it("cuts the longest names when a value needs more than its share, and never a value", () => {
        const widths = columnsOf(
            [
                { name: 120, value: 45 },
                { name: 80, value: 45 },
                { name: 30, value: 70 },
            ],
            204,
            12,
        );
        expect(widths).toEqual([55, 55, 70]);
    });
});

describe("crosses", () => {
    const box = { left: 10, right: 50, top: 20, bottom: 36 };

    it("finds a line that passes through with no point inside, and a step's upright", () => {
        expect(
            crosses(
                [
                    [0, 0],
                    [60, 60],
                ],
                box,
            ),
        ).toBe(true);
        expect(
            crosses(
                [
                    [30, 0],
                    [30, 60],
                ],
                box,
            ),
        ).toBe(true);
    });

    it("finds nothing for a line over, beside or broken at the box", () => {
        expect(
            crosses(
                [
                    [0, 10],
                    [60, 19],
                ],
                box,
            ),
        ).toBe(false);
        expect(
            crosses(
                [
                    [51, 0],
                    [80, 60],
                ],
                box,
            ),
        ).toBe(false);
        expect(crosses([[0, 28], null, [60, 28]], box)).toBe(false);
    });
});

describe("wrappedWidth", () => {
    it("is the items' own width on one line", () => {
        expect(wrappedWidth([60, 50], 10, 300)).toBe(120);
    });

    it("is the narrowest that takes no more lines than the room does", () => {
        // Two lines either way, as 100 + 60 and 70 + 60 + 50 fit a narrower one than 100 + 60 + 70 and 60 + 50.
        expect(wrappedWidth([100, 60, 70, 60, 50], 10, 260)).toBe(200);
    });

    it("never exceeds the room", () => {
        expect(wrappedWidth([300, 50], 10, 200)).toBe(200);
    });
});
