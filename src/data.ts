/** The chart's points: where they are fetched from, and how the recorder's rows and an attribute's list become them. */
import type { HistoryRow, StatisticRow } from "./hass";
import type { Period, PeriodOption, Statistic } from "./types";

/** A time in milliseconds and the value then, or null where the line breaks. */
export type Point = [time: number, value: number | null];

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The most points of raw history drawn. More than a line has pixels shows nothing more. */
export const MOST_RAW_POINTS = 600;

/**
 * The period for a time span, coarse enough to keep a line at a few hundred points. A sensor that reports every second
 * has tens of thousands of raw readings a day, so raw history is only for the shortest spans.
 */
export function periodFor(hours: number, option: PeriodOption = "auto"): Period {
    if (option !== "auto") return option;
    if (hours <= 6) return "raw";
    if (hours <= 48) return "5minute";
    return hours <= 14 * 24 ? "hour" : "day";
}

/** How long a period lasts. Raw history has none. */
export function lengthOf(period: Period): number {
    return { raw: 0, "5minute": 5 * MINUTE, hour: HOUR, day: DAY }[period];
}

/** The statistics as points in the middle of their periods. The line breaks where more than one period is missing. */
export function statisticPoints(rows: StatisticRow[], period: Period, statistic: Statistic, factor: number): Point[] {
    const length = lengthOf(period);
    const points: Point[] = [];
    let previous: number | undefined;
    for (const row of rows) {
        const value = row[statistic] ?? row.mean ?? row.state;
        if (value === null || value === undefined) continue;
        if (previous !== undefined && row.start - previous > 2.5 * length) points.push([previous + length, null]);
        points.push([row.start + length / 2, value * factor]);
        previous = row.start;
    }
    return points;
}

/**
 * Raw history as points. A state that isn't a number, such as unavailable, breaks the line. The first row is the state
 * before the window, so it is drawn from the window's start.
 */
export function historyPoints(rows: HistoryRow[], start: number, factor: number): Point[] {
    const points = rows.map((row): Point => [Math.max(start, (row.lc ?? row.lu) * 1000), numberOf(row.s, factor)]);
    return thin(points, MOST_RAW_POINTS);
}

/** A state as a number, or null for one that isn't. */
export function numberOf(state: unknown, factor = 1): number | null {
    if (state === null || state === undefined || String(state).trim() === "") return null;
    const value = Number(state);
    return Number.isFinite(value) ? value * factor : null;
}

/**
 * Points cut to about `most`, keeping the lowest and the highest of each stretch, so no peak is lost, and the breaks. The
 * first and the last are kept too, so the line starts and ends where the readings do.
 */
export function thin(points: Point[], most: number): Point[] {
    if (points.length <= most) return points;
    const size = Math.ceil(points.length / (most / 2));
    const ends = [0, points.length - 1];
    const kept: Point[] = [];
    for (let from = 0; from < points.length; from += size) {
        let low = -1;
        let high = -1;
        let gap = -1;
        for (let i = from; i < Math.min(from + size, points.length); i++) {
            const value = points[i]![1];
            if (value === null) {
                gap = i;
                continue;
            }
            if (low < 0 || value < points[low]![1]!) low = i;
            if (high < 0 || value > points[high]![1]!) high = i;
        }
        for (const i of [...new Set([low, high, gap, ...ends.filter((end) => end >= from && end < from + size)])]
            .filter((index) => index >= 0)
            .sort((a, b) => a - b))
            kept.push(points[i]!);
    }
    return kept;
}

const TIME_KEYS = ["time", "datetime", "start", "timestamp"];

/** The keys of a list's objects that hold numbers other than times, the one drawn by default first: `value`, or else the first there is. */
export function numberKeys(list: unknown): string[] {
    if (!Array.isArray(list)) return [];
    const keys = new Set<string>();
    for (const item of list) {
        if (item === null || typeof item !== "object" || Array.isArray(item)) continue;
        for (const [key, value] of Object.entries(item)) {
            if (!TIME_KEYS.includes(key) && key !== "end" && typeof value !== "boolean" && numberOf(value) !== null) keys.add(key);
        }
    }
    return [...keys].sort((a, b) => Number(b === "value") - Number(a === "value"));
}

/** An attribute's list as points in time order: `[time, value]` pairs, or objects with a time and a number under `key`. */
export function listPoints(list: unknown, factor: number, key = numberKeys(list)[0] ?? "value"): Point[] {
    if (!Array.isArray(list)) return [];
    const points: Point[] = [];
    for (const item of list) {
        if (item === null || typeof item !== "object") continue;
        const row = item as Record<string, unknown>;
        const at = Array.isArray(item) ? item[0] : row[TIME_KEYS.find((name) => name in row) ?? ""];
        const time = typeof at === "number" ? (at < 1e11 ? at * 1000 : at) : Date.parse(String(at));
        if (Number.isFinite(time)) points.push([time, numberOf(Array.isArray(item) ? item[1] : row[key], factor)]);
    }
    return points.sort((a, b) => a[0] - b[0]);
}

/** The point with a value nearest a time, none further off than `reach`. */
export function nearest(points: Point[], time: number, reach: number): Point | undefined {
    let best: Point | undefined;
    for (const point of points) {
        if (point[1] === null || Math.abs(point[0] - time) > reach) continue;
        if (!best || Math.abs(point[0] - time) < Math.abs(best[0] - time)) best = point;
    }
    return best;
}

/** The value that raw readings hold at a time, or nothing in a break and past the last of them. */
export function heldAt(points: Point[], time: number): Point | undefined {
    const next = points.findIndex(([at]) => at > time);
    const value = points[next < 0 ? points.length - 1 : next - 1]?.[1];
    return value == null || (next < 0 && points.at(-1)![0] < time) ? undefined : [time, value];
}

/** The value at a time on the straight line between the points around it, or nothing outside them and in a break. */
export function valueAt(points: Point[], time: number): Point | undefined {
    const next = points.findIndex(([at]) => at >= time);
    if (next < 0) return undefined;
    const [end, high] = points[next]!;
    if (end === time) return high === null ? undefined : [time, high];
    const [start, low] = points[next - 1] ?? [0, null];
    return low === null || high === null ? undefined : [time, low + ((high - low) * (time - start)) / (end - start)];
}

/** The points within a span, cut on the lines that cross its ends. A list's points may be days apart. */
export function within(points: Point[], start: number, end: number): Point[] {
    const inside = points.filter(([time]) => time > start && time < end);
    return [valueAt(points, start), ...inside, valueAt(points, end)].filter((point) => point !== undefined);
}

/** The highest point with a value. */
export function peakOf(points: Point[]): Point | undefined {
    return points.reduce<Point | undefined>(
        (best, point) => (point[1] !== null && (!best || point[1] > best[1]!) ? point : best),
        undefined,
    );
}

/** The last point with a value. */
export function lastOf(points: Point[]): Point | undefined {
    return points.filter((point) => point[1] !== null).at(-1);
}
