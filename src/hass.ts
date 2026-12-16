/** The little of Home Assistant the card needs, so the unmaintained custom-card-helpers isn't a dependency. */

interface HassEntity {
    entity_id: string;
    state: string;
    attributes: Record<string, unknown>;
}

/** One row of `recorder/statistics_during_period`, its start in milliseconds. A running total has a state and no mean. */
export interface StatisticRow {
    start: number;
    mean?: number | null;
    min?: number | null;
    max?: number | null;
    state?: number | null;
}

/** One row of `history/history_during_period`: the state, and when it was last updated and changed, in seconds. */
export interface HistoryRow {
    s: string;
    lu: number;
    lc?: number;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    language?: string;
    /** The user's profile settings. `time_zone` is "local", the browser's, or "server". */
    locale?: { language?: string; time_format?: string; number_format?: string; time_zone?: string };
    config?: { time_zone?: string };
    themes?: { darkMode?: boolean };
    callWS<T>(message: Record<string, unknown>): Promise<T>;
    formatEntityName?(state: HassEntity, parts: unknown): string;
}

/** A tap, hold or double tap action, which Home Assistant's own handler reads. */
export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}
