/** The chart's two scales: the values' range and its round numbers, and the times under the plot. */
import { moment, wall } from "./time";
import type { LimitConfig } from "./types";

export interface ScaleOptions {
    soft_min?: number;
    soft_max?: number;
    hard_min?: number;
    hard_max?: number;
}

export interface Scale {
    min: number;
    max: number;
    ticks: number[];
}

/** The room left between the highest or lowest value and the plot's edge, as a share of the values' range. */
const HEADROOM = 0.08;

/** A round step that divides a range into at most `parts`. */
export function roundStep(range: number, parts: number): number {
    const raw = range / parts;
    const power = 10 ** Math.floor(Math.log10(raw));
    // The tolerance keeps a step that is exactly round from going up to the next for a floating-point error.
    return [1, 2, 2.5, 5, 10].map((step) => step * power).find((step) => step >= raw * (1 - 1e-9))!;
}

/**
 * The range that holds the values. It starts at zero when they are near it, unless a soft end is nearer, always reaches a
 * soft end, and never goes past a hard one.
 */
export function scaleOf(values: number[], options: ScaleOptions, parts: number): Scale {
    const { soft_min, soft_max, hard_min, hard_max } = options;
    const held = values.map((value) => Math.min(hard_max ?? Infinity, Math.max(hard_min ?? -Infinity, value)));
    const reached = [...held, ...[soft_min, soft_max].filter((value) => value !== undefined)];
    let min = reached.length ? Math.min(...reached) : 0;
    let max = reached.length ? Math.max(...reached) : 1;
    if (min > 0 && min !== soft_min && min <= max / 2) min = 0;
    else if (max < 0 && max !== soft_max && max >= min / 2) max = 0;
    if (min === max) {
        const room = Math.abs(min) * 0.1 || 1;
        if (min !== 0) min -= room;
        max += room;
    }
    const room = (max - min) * HEADROOM;
    // An end at zero or at a soft setting that no value passes stays exactly there.
    if (min !== 0 && min !== soft_min) min -= room;
    if (max !== 0 && max !== soft_max) max += room;
    min = Math.max(min, hard_min ?? -Infinity);
    max = Math.min(max, hard_max ?? Infinity);
    if (max <= min) {
        // Every value, or a soft end, is past a hard end. The hard end holds.
        if (hard_max !== undefined && max === hard_max) min = max - (Math.abs(max) || 1);
        else max = min + (Math.abs(min) || 1);
    }
    const step = roundStep(max - min, parts);
    const ticks: number[] = [];
    for (let n = Math.ceil(min / step - 1e-9); n * step <= max + step * 1e-9; n++) ticks.push(Number((n * step).toPrecision(12)));
    return { min, max, ticks };
}

/** The limits in order, as a config may have them in any. */
export function sortedLimits(limits: LimitConfig[] | undefined): LimitConfig[] {
    return [...(limits ?? [])].sort((a, b) => a.value - b.value);
}

/** The index of the limit a value has reached, or -1 under the lowest. */
export function levelOf(value: number, limits: LimitConfig[]): number {
    return limits.filter((limit) => value >= limit.value).length - 1;
}

/** Whether the scale shows a limit, its ends included. */
export function inScale(scale: Scale, { value }: LimitConfig): boolean {
    return value >= scale.min && value <= scale.max;
}

/** The nearest limit beyond the scale, when none is in view: the next one up, or else the last one under it. */
export function limitBeyond(scale: Scale, limits: LimitConfig[]): { limit: LimitConfig; above: boolean } | undefined {
    if (limits.some((limit) => inScale(scale, limit))) return undefined;
    const above = limits.find((limit) => limit.value > scale.max);
    if (above) return { limit: above, above: true };
    const below = limits.at(-1);
    return below && { limit: below, above: false };
}

/** What a time under the plot is written as. */
export type TimeUnit = "hour" | "day" | "month";

const HOUR = 3_600_000;
const TIME_STEPS: { unit: TimeUnit; count: number; length: number }[] = [
    ...[1, 2, 3, 4, 6, 12].map((count) => ({ unit: "hour" as const, count, length: count * HOUR })),
    ...[1, 2, 7, 14].map((count) => ({ unit: "day" as const, count, length: count * 24 * HOUR })),
    ...[1, 2, 3, 6, 12].map((count) => ({ unit: "month" as const, count, length: count * 30 * 24 * HOUR })),
];

/** Round times across a span, at most about `most` of them: whole hours, midnights or the firsts of months in the zone. */
export function timeTicks(start: number, end: number, most: number, zone?: string): { unit: TimeUnit; times: number[] } {
    const { unit, count } = TIME_STEPS.find((step) => (end - start) / step.length <= most + 0.5) ?? TIME_STEPS.at(-1)!;
    const first = { ...wall(start, zone), hour: 0, minute: 0 };
    if (unit === "month") Object.assign(first, { month: Math.floor((first.month - 1) / count) * count + 1, day: 1 });
    const times: number[] = [];
    // Each is counted from the first by the clock, so midnights stay at midnight over a change to or from summer time.
    for (let step = 0; ; step += count) {
        const at = moment({ ...first, [unit]: first[unit] + step }, zone);
        if (at > end) return { unit, times };
        // The hour skipped when summer time starts is the same moment as the next one.
        if (at >= start && at !== times.at(-1)) times.push(at);
    }
}

/** A place in the plot, in pixels. */
export interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

/** Whether a line passes through a box. Its points are in pixels from left to right, with null where it breaks. */
export function crosses(line: ([x: number, y: number] | null)[], box: Box): boolean {
    return line.some((to, index) => {
        if (!to) return false;
        const from = line[index - 1] ?? to;
        const left = Math.max(box.left, from[0]);
        const right = Math.min(box.right, to[0]);
        if (left > right) return false;
        const slope = (to[1] - from[1]) / (to[0] - from[0]);
        const ends = to[0] === from[0] ? [from[1], to[1]] : [left, right].map((x) => from[1] + (x - from[0]) * slope);
        return Math.max(...ends) >= box.top && Math.min(...ends) <= box.bottom;
    });
}

/** Places labels at their own heights where there is room, and moves them apart, inside the plot, where there isn't. */
export function spread(wanted: number[], height: number, room: number): number[] {
    const order = wanted.map((_, index) => index).sort((a, b) => wanted[a]! - wanted[b]!);
    const placed = [...wanted];
    let least = 0;
    for (const index of order) {
        placed[index] = Math.max(least, wanted[index]!);
        least = placed[index]! + height;
    }
    let most = room - height;
    for (const index of order.reverse()) {
        placed[index] = Math.min(most, placed[index]!);
        most = placed[index]! - height;
    }
    return placed;
}

/** The most a column is wider than what it holds, so readings with plenty of room stay together. */
const MOST_SPARE = 20;

/**
 * The widths of readings side by side, each a name over a value. They are equal while every reading fits an equal share,
 * so the readings start at even distances, but no wider than the widest reading and a little more. Otherwise each has the width it needs and
 * an even part of what is left over. Where even that is too much, names are
 * cut to equal shares, or only the longest names where a value needs more than its share. A value is never cut. The last
 * readings are left out, with no width, while the values alone don't fit.
 */
export function columnsOf(all: { name: number; value: number }[], room: number, gap: number): number[] {
    let readings = all;
    while (readings.length > 1 && readings.reduce((sum, { value }) => sum + value + gap, -gap) > room) readings = readings.slice(0, -1);
    const free = room - gap * (readings.length - 1);
    const share = Math.floor(free / readings.length);
    const needs = readings.map(({ name, value }) => Math.max(name, value));
    if (needs.every((need) => need <= share)) return readings.map(() => Math.min(share, Math.max(...needs) + MOST_SPARE));
    const total = needs.reduce((sum, need) => sum + need, 0);
    if (total <= free) return needs.map((need) => need + Math.min(MOST_SPARE, Math.floor((free - total) / needs.length)));
    if (readings.every(({ value }) => value <= share)) return readings.map(() => share);
    const widths = (longest: number) => readings.map(({ name, value }) => Math.max(value, Math.min(name, longest)));
    let longest = Math.max(0, ...needs);
    while (longest > 0 && widths(longest).reduce((sum, width) => sum + width, 0) > free) longest--;
    return widths(longest);
}

/** The narrowest width that holds a wrapping row of items on as few lines as the room allows. */
export function wrappedWidth(items: number[], gap: number, room: number): number {
    const linesAt = (width: number) => {
        let lines = 1;
        let used = 0;
        for (const item of items) {
            if (used > 0 && used + gap + item > width) {
                lines++;
                used = 0;
            }
            used += (used > 0 ? gap : 0) + item;
        }
        return lines;
    };
    let width = Math.min(
        room,
        items.reduce((sum, item) => sum + item + gap, -gap),
    );
    const fewest = linesAt(width);
    const widest = Math.max(...items);
    while (width - 1 >= widest && linesAt(width - 1) === fewest) width--;
    return width;
}
