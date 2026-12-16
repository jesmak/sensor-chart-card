/** Days, months and clock times in a time zone, the browser's own when it is undefined. */

interface Wall {
    year: number;
    /** 1 to 12. */
    month: number;
    day: number;
    hour: number;
    minute: number;
}

/** A formatter is slow to make and every redraw writes many times, so each kind is made once. */
const made = new Map<string, Intl.DateTimeFormat>();

function formatter(language: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = `${language}|${JSON.stringify(options)}`;
    let format = made.get(key);
    if (!format) made.set(key, (format = new Intl.DateTimeFormat(language, options)));
    return format;
}

export function formatTime(at: number, language: string, zone: string | undefined, options: Intl.DateTimeFormatOptions): string {
    return formatter(language, { ...options, timeZone: zone }).format(at);
}

const CLOCK: Intl.DateTimeFormatOptions = {
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
};

export function wall(at: number, zone: string | undefined): Wall {
    const parts = formatter("en-US", { ...CLOCK, timeZone: zone }).formatToParts(at);
    const part = (type: string) => Number(parts.find((entry) => entry.type === type)!.value);
    return { year: part("year"), month: part("month"), day: part("day"), hour: part("hour"), minute: part("minute") };
}

const asUtc = ({ year, month, day, hour, minute }: Wall) => Date.UTC(year, month - 1, day, hour, minute);

/**
 * The moment a zone's clock shows the reading, which may go over its ends, such as hour 24 or month 13. Of an hour repeated
 * when summer time ends it is the first, and one skipped when it starts is an hour later.
 */
export function moment(reading: Wall, zone: string | undefined): number {
    const target = asUtc(reading);
    const offset = (at: number) => asUtc(wall(at, zone)) - at;
    // The offsets a day before and after differ only beside a clock change, where the one before gives both of the above.
    const before = target - offset(target - 24 * 3_600_000);
    if (asUtc(wall(before, zone)) === target) return before;
    const after = target - offset(target + 24 * 3_600_000);
    return asUtc(wall(after, zone)) === target ? after : before;
}

/** The midnight that starts the day a moment is in, or the one that many days after it. */
export function dayStart(at: number, zone: string | undefined, days = 0): number {
    const { year, month, day } = wall(at, zone);
    return moment({ year, month, day: day + days, hour: 0, minute: 0 }, zone);
}
