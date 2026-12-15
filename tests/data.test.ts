import { describe, expect, it } from "vitest";

import { heldAt, historyPoints, listPoints, nearest, numberKeys, periodFor, statisticPoints, thin, valueAt, within } from "../src/data";
import type { Point } from "../src/data";

const HOUR = 3_600_000;

describe("periodFor", () => {
    it("gets coarser with the time span, and gives way to a period that is set", () => {
        expect([1, 6, 7, 48, 49, 336, 337, 2160].map((hours) => periodFor(hours))).toEqual(
            ["raw", "raw", "5minute", "5minute", "hour", "hour", "day", "day"], // prettier-ignore
        );
        expect(periodFor(2160, "hour")).toBe("hour");
    });
});

describe("statisticPoints", () => {
    it("puts the chosen value in the middle of its period, multiplied", () => {
        expect(statisticPoints([{ start: 0, mean: 10, min: 1, max: 50 }], "hour", "max", 0.1)).toEqual([[HOUR / 2, 5]]);
    });

    it("draws a running total by its state, as it has no mean", () => {
        expect(statisticPoints([{ start: 0, state: 7 }], "hour", "mean", 1)).toEqual([[HOUR / 2, 7]]);
    });

    it("breaks the line where periods are missing, but not for a single one", () => {
        const row = (hour: number) => ({ start: hour * HOUR, mean: 1 });
        expect(statisticPoints([row(0), row(2)], "hour", "mean", 1).filter(([, value]) => value === null)).toHaveLength(0);
        expect(statisticPoints([row(0), row(5)], "hour", "mean", 1).map(([, value]) => value)).toEqual([1, null, 1]);
    });
});

describe("historyPoints", () => {
    it("starts the state from before the window at the window's start, and breaks at one that isn't a number", () => {
        const rows = [
            { s: "4", lu: 1 },
            { s: "unavailable", lu: 20 },
            { s: "6", lu: 40, lc: 30 },
        ];
        expect(historyPoints(rows, 10_000, 2)).toEqual([
            [10_000, 8],
            [20_000, null],
            [30_000, 12],
        ]);
    });
});

describe("thin", () => {
    it("keeps a lone peak, a lone dip and a break among tens of thousands of points", () => {
        const points: Point[] = Array.from({ length: 80_000 }, (_, i) => [i, 5]);
        points[12_345] = [12_345, 900];
        points[50_001] = [50_001, -3];
        points[70_007] = [70_007, null];
        const kept = thin(points, 600);
        expect(kept.length).toBeLessThanOrEqual(603);
        for (const index of [12_345, 50_001, 70_007]) expect(kept).toContainEqual(points[index]);
        expect(kept.map(([time]) => time)).toEqual([...kept.map(([time]) => time)].sort((a, b) => a - b));
    });
});

describe("thin's ends", () => {
    it("are the first and the last reading, however ordinary", () => {
        const points: Point[] = Array.from({ length: 21_000 }, (_, i) => [i, Math.sin(i / 50)]);
        const kept = thin(points, 600);
        expect(kept[0]).toEqual(points[0]);
        expect(kept.at(-1)).toEqual(points.at(-1));
    });
});

describe("heldAt", () => {
    it("is the last reading before the time, and nothing in a break, before the first or after the last", () => {
        const points: Point[] = [
            [10, 1],
            [50, 2],
            [60, null],
            [70, 3],
            [90, 3],
        ];
        expect([5, 49, 50, 65, 90, 91].map((time) => heldAt(points, time)?.[1])).toEqual([undefined, 1, 2, undefined, 3, undefined]);
    });
});

describe("listPoints", () => {
    const at = Date.parse("2026-05-01T12:00:00Z");

    it("reads objects with a time or a datetime, pairs, and times in seconds, in time order", () => {
        const list = [{ datetime: "2026-05-01T13:00:00Z", value: "2" }, { time: "2026-05-01T12:00:00Z", value: 1 }, [at / 1000 + 7200, 3]];
        expect(listPoints(list, 1)).toEqual([
            [at, 1],
            [at + HOUR, 2],
            [at + 2 * HOUR, 3],
        ]);
    });

    it("is empty for anything but a list, and skips what has no time", () => {
        expect(listPoints(undefined, 1)).toEqual([]);
        expect(listPoints("12", 1)).toEqual([]);
        expect(listPoints([null, 5, { value: 3 }], 1)).toEqual([]);
    });

    it("finds the number under any name, and takes the one asked for when there are several", () => {
        const time = "2026-05-01T12:00:00Z";
        expect(listPoints([{ time, price: "4.5", final: true }], 1)).toEqual([[at, 4.5]]);
        const list = [{ time, gust: 9, text: "windy", value: 5 }];
        expect(numberKeys(list)).toEqual(["value", "gust"]);
        expect(listPoints(list, 1)).toEqual([[at, 5]]);
        expect(listPoints(list, 1, "gust")).toEqual([[at, 9]]);
    });

    it("doesn't take the time an item ends for its number", () => {
        expect(listPoints([{ start: at / 1000, end: at / 1000 + 3600, price: 4.5 }], 1)).toEqual([[at, 4.5]]);
    });
});

describe("nearest", () => {
    it("passes over breaks and anything out of reach", () => {
        const points: Point[] = [
            [0, 1],
            [10, null],
            [30, 3],
        ];
        expect(nearest(points, 12, 15)).toEqual([0, 1]);
        expect(nearest(points, 100, 15)).toBeUndefined();
    });
});

describe("a list whose points are far apart", () => {
    const points: Point[] = [
        [0, 10],
        [100, 20],
        [200, null],
        [300, 5],
    ];

    it("has a value between its points, but none outside them or in a break", () => {
        expect([0, 50, 100, 150, 200, 250, 300, 301, -1].map((time) => valueAt(points, time)?.[1])).toEqual([
            10,
            15,
            20,
            undefined,
            undefined,
            undefined,
            5,
            undefined,
            undefined,
        ]);
    });

    it("reaches from one end of the span to the other, also with no point inside it", () => {
        expect(within(points, 40, 60)).toEqual([
            [40, 14],
            [60, 16],
        ]);
        expect(within(points, 50, 250)).toEqual([
            [50, 15],
            [100, 20],
            [200, null],
        ]);
        expect(within(points, 400, 500)).toEqual([]);
    });
});
