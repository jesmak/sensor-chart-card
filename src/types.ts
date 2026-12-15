import type { ActionConfig } from "./hass";

/** How the values and the limits are shown: coloured zones, values under the title, or names at the lines' ends. */
export const LAYOUTS = ["zones", "values", "names"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** Where the points come from: chosen by the time span, the raw history, or the statistics of one period. */
export const PERIODS = ["auto", "raw", "5minute", "hour", "day"] as const;
export type PeriodOption = (typeof PERIODS)[number];
export type Period = Exclude<PeriodOption, "auto">;

export const STATISTICS = ["mean", "min", "max"] as const;
export type Statistic = (typeof STATISTICS)[number];

export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

/** One line of the chart. */
export interface EntityConfig {
    entity: string;
    name?: string;
    color?: string;
    /** What the readings are multiplied by, such as 0.1 for millimetres shown as centimetres. */
    factor?: number;
    /** Which of a period's values is drawn when the points come from the statistics. */
    statistic?: Statistic;
    /** Drawn thinner and paler, as a background to the others. */
    faint?: boolean;
    dashed?: boolean;
    /** An attribute with a list of times and values, drawn instead of the sensor's history. */
    attribute?: string;
    /** Which of the numbers in the list's items is drawn, when they have several. */
    value?: string;
    /** How far back from now the list is drawn, or as far as the chart goes. */
    hours_back?: number;
    /** How far past now the list is drawn, which the chart then reaches too. Not set, it is drawn as far as the chart reaches without it. */
    hours_ahead?: number;
}

export interface LimitConfig {
    value: number;
    name?: string;
    color?: string;
}

export interface SensorChartCardConfig extends ActionsConfig {
    type: string;
    layout?: Layout;
    title?: string;
    icon?: string;
    entities: EntityConfig[];
    hours_to_show?: number;
    period?: PeriodOption;
    unit?: string;
    decimals?: number;
    limits?: LimitConfig[];
    /** What values under the lowest limit are called, and their colour. */
    base_name?: string;
    base_color?: string;
    color_by_limits?: boolean;
    soft_min?: number;
    soft_max?: number;
    hard_min?: number;
    hard_max?: number;
    /** A line at now, and a ground of its own for what is after it. Both are on by default, and drawn only when a line goes past now. */
    now_line?: boolean;
    future_background?: boolean;
    chart_rows?: number;
    /** The chart's height in pixels, in YAML only. */
    chart_height?: number;
}
