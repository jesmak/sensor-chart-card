/**
 * A dashboard card that draws sensors as lines over time: their history or statistics or a list in an attribute, and
 * limits that can colour the line. How the values and the limits are shown is the layout: zones, values or names.
 */
import { LitElement, css, html, nothing, svg, unsafeCSS } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import "./editor";
import { GestureDetector, isTappable } from "./actions";
import type { Gesture } from "./actions";
import {
    heldAt,
    historyPoints,
    lastOf,
    lengthOf,
    listPoints,
    nearest,
    numberOf,
    peakOf,
    periodFor,
    statisticPoints,
    valueAt,
    within,
} from "./data";
import type { Point } from "./data";
import { formatNumber } from "./format";
import type { NumberFormat } from "./format";
import type { HistoryRow, HomeAssistant, StatisticRow } from "./hass";
import { idsInfo, lookHeader, lookMessage, lookPlot, lookTip, nothingToShow, problem } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import { columnsOf, crosses, inScale, levelOf, limitBeyond, scaleOf, sortedLimits, spread, timeTicks, wrappedWidth } from "./scale";
import { dayStart, formatTime, moment } from "./time";
import type { Scale } from "./scale";
import { LAYOUTS, PERIODS, STATISTICS, coloredByLimits, iconOf, mainEntityOf } from "./types";
import type { EntityConfig, Layout, LimitConfig, Period, SensorChartCardConfig } from "./types";

/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

console.info(
    `%c  SENSOR-CHART-CARD \n%c  ${__CARD_VERSION__}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "sensor-chart-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/sensor-chart-card",
    preview: true,
});

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How often the points are fetched again: daily ones seldom, the others as often as the 5-minute statistics change. */
const REFETCH_MS = 5 * MINUTE;
const REFETCH_DAY_MS = 30 * MINUTE;
/** After a failed fetch, as during Home Assistant's restart, the next try comes sooner. */
const RETRY_MS = MINUTE;

const DEFAULT_HOURS = 24;
const DEFAULT_ROWS = 2;
/** The lowest chart's rows. Its times are inside the plot, and the line under the title is left out. */
const HALF_ROW = 0.5;

/** The heights of the card's fixed parts, in pixels: both paddings, the header, the line or the values under it, and the axis. */
const PADDING_PX = { wide: 32, narrow: 24 };
const HEADER_PX = 32;
const SUB_PX = 14;
const VALUES_PX = 42;
const VALUES_GAP_PX = 12;
const PLOT_GAP_PX = 8;
/** The names' column: its distance from the plot, a name's mark, the gap from the longest name to the values, and its largest share. */
const NAMES_START_PX = 6;
const MARK_PX = 15;
const NAME_GAP_PX = 12;
const NAMES_SHARE = 0.4;
const LEGEND_GAP_PX = 10;
const LEGEND_PADDING_PX = 10;
const AXIS_PX = 18;
/** Under this card width the padding is 12 px rather than 16. */
const NARROW_PX = 400;

/** A scale number's plate, a legend line and a name at the plot's right, in pixels. */
const PLATE_PX = 16;
/** A limit's plate beside its text, and about what a character of the text takes. */
const LIMIT_PLATE_PX = 16;
const CHARACTER_PX = 6;
/** The least room between a zone's edge and a grid line. */
const EDGE_CLEAR_PX = 8;
const NAME_PX = 14;
/** The least room between two times under the plot, for a label of the longest kind. */
const TIME_PX = 62;
/** The times' height inside the lowest chart, with the gap under them. */
const AXIS_IN_PX = 18;
const TIP_GAP = 10;
/** Under this plot height a message has its icon beside its text rather than over it. */
const MESSAGE_PX = 60;

/** The lines' colours in order, for a light and a dark card. They tell neighbours apart with every kind of colour vision. */
const COLORS_LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#6a4ce2"];
const COLORS_DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#9887ef"];
/** The limits' colours in order, from the lowest, and the colour under them all. */
const LIMIT_COLORS = ["#ffd23a", "#ff9233", "#f0525f", "#a874f5"];
const BASE_COLOR = "var(--success-color, #43a047)";
/** The colour of the reading and the icon, from the limit the reading is over. */
const LEVEL_MIX = "color-mix(in srgb, var(--level) 75%, var(--primary-text-color))";

/** A line with all that drawing it takes. */
interface Line {
    config: EntityConfig;
    name: string;
    color: string;
    points: Point[];
    /** The sensor's reading now, or what a list has for now. A list with nothing for now leaves it to the entity's state. */
    value: number | null;
    /** Raw readings, each of which holds until the next one. */
    held: boolean;
}

/** A colour from the editor's picker is a name of Home Assistant's, such as `deep-purple`, and one in YAML any CSS colour. */
function cssColor(color: string): string {
    return /^[a-z-]+$/.test(color) ? `var(--${color}-color, ${color})` : color;
}

/** A time of two digits throughout on each weekday, as wide as any the popup shows. */
const WIDEST_TIMES = [22, 23, 24, 25, 26, 27, 28].map((day) => ({ year: 2026, month: 12, day, hour: 22, minute: 58 }));

const isNumber = (value: unknown) => typeof value === "number" && Number.isFinite(value);

@customElement("sensor-chart-card")
export class SensorChartCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: SensorChartCardConfig;
    /** The fetched points by sensor, and what they were fetched for. */
    @state() private rows = new Map<string, { history?: HistoryRow[]; statistics?: StatisticRow[] }>();
    @state() private rowsFor = "";
    @state() private failed = false;
    /** The time drawn as now, moved on every minute. */
    @state() private now = Date.now();
    @state() private plotWidth = 0;
    @state() private plotHeight = 0;
    @state() private legendHeight = 0;
    /** The legend's width, as wrapped text would otherwise take all the room it may. */
    @state() private legendWidth = 0;
    /** The widest value in the names' column, where the values all start at the same place. */
    @state() private endWidth = 0;
    /** The names' column, as wide as what it holds up to its share of the chart. */
    @state() private namesWidth = 0;
    /** The room the popup has, and its width, which keeps it inside that. */
    @state() private frameWidth = 0;
    @state() private tipWidth = 0;
    @state() private narrow = false;
    /** The widths of the readings above the chart that fit, as a grid's columns, and how many they are. */
    @state() private columns = "";
    @state() private readingsShown = Infinity;
    /** The time the pointer is at, moved to the nearest point. */
    @state() private hover?: number;
    /** The fetched rows as points, made once for each fetch, as raw history can have tens of thousands of rows. */
    private readonly points = new Map<string, Point[]>();
    /** The popup's hidden widest values, made again only when what they are made of changes, not as the pointer moves. */
    private widestMade?: { keys: unknown[]; block: TemplateResult };
    private tried = "";
    private fetchedAt = 0;
    private fetching = false;
    private timer?: number;
    private readonly gestures = new Map<string, GestureDetector>();
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());

    public static getConfigElement(): HTMLElement {
        return document.createElement("sensor-chart-card-editor");
    }

    /** The first sensor that has statistics and a unit, or one still to be picked. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const found = Object.values(hass?.states ?? {}).find(
            (entity) =>
                entity?.entity_id.startsWith("sensor.") &&
                entity.attributes.state_class === "measurement" &&
                entity.attributes.unit_of_measurement &&
                numberOf(entity.state) !== null,
        );
        return { entities: [{ entity: found?.entity_id ?? "" }] };
    }

    public setConfig(config: SensorChartCardConfig): void {
        const refuse = (key: string): never => {
            throw new Error(translate(browserLanguage(), `common.${key}`));
        };
        const optional = (value: unknown, test: (value: number) => boolean) => value == null || (isNumber(value) && test(value as number));
        const oneOf = (value: unknown, values: readonly unknown[]) => value == null || values.includes(value);
        if (!config || !Array.isArray(config.entities) || !config.entities.length) refuse("invalid_entities");
        for (const entity of config.entities) {
            // A line whose sensor is still to be picked, as in the editor, is left out rather than refused.
            if (!entity || typeof entity.entity !== "string") refuse("invalid_entities");
            if (!optional(entity.factor, (factor) => factor !== 0) || !oneOf(entity.statistic, STATISTICS)) refuse("invalid_entities");
            const hours = (value: unknown) => optional(value, (hours) => hours >= 0);
            if (!hours(entity.hours_ahead) || !hours(entity.hours_back)) refuse("invalid_entities");
        }
        const limits = config.limits ?? [];
        if (!Array.isArray(limits) || limits.some((limit) => !isNumber(limit?.value))) refuse("invalid_limits");
        const scale = [config.soft_min, config.soft_max, config.hard_min, config.hard_max];
        const below = (low?: number, high?: number) => low == null || high == null || low < high;
        if (scale.some((end) => !optional(end, () => true))) refuse("invalid_scale");
        if (!below(config.soft_min, config.soft_max) || !below(config.hard_min, config.hard_max)) refuse("invalid_scale");
        if (
            !optional(config.hours_to_show, (hours) => hours > 0) ||
            !optional(config.decimals, (decimals) => decimals >= 0 && decimals <= 6) ||
            !optional(config.chart_rows, (rows) => [HALF_ROW, 1, 2, 3].includes(rows)) ||
            !optional(config.chart_height, (height) => height > 0) ||
            !oneOf(config.layout, LAYOUTS) ||
            !oneOf(config.period, PERIODS) ||
            !oneOf(config.icon_color, [true, false]) ||
            (config.icon != null && typeof config.icon !== "string")
        ) {
            refuse("invalid_configuration");
        }
        this.config = config;
    }

    private get layoutName(): Layout {
        return this.config?.layout ?? "zones";
    }

    private get hours(): number {
        return this.config?.hours_to_show ?? DEFAULT_HOURS;
    }

    private get period(): Period {
        return periodFor(this.hours, this.config?.period);
    }

    /** The lines with a sensor picked. */
    private get entities(): EntityConfig[] {
        return (this.config?.entities ?? []).filter((entity) => entity.entity);
    }

    /** The sensors whose history or statistics are fetched. A line drawn from an attribute needs neither. */
    private get measured(): string[] {
        return [...new Set(this.entities.filter((entity) => !entity.attribute).map((entity) => entity.entity))];
    }

    /** The one sensor whose reading stands at the title's right, if there is one. */
    private get mainEntity(): EntityConfig | undefined {
        return mainEntityOf(this.entities);
    }

    private get byLimits(): boolean {
        return !!this.config && coloredByLimits(this.config);
    }

    /** The sensors Home Assistant doesn't have. */
    private get missing(): string[] {
        return [...new Set(this.entities.map(({ entity }) => entity))].filter((id) => !this.hass!.states[id]);
    }

    /** The lines that go on past now. */
    private get aheadLines(): EntityConfig[] {
        return this.entities.filter((entity) => entity.attribute && entity.hours_ahead);
    }

    /** How far past now the chart reaches, for the line that goes the furthest. */
    private get hoursAhead(): number {
        return Math.max(0, ...this.aheadLines.map((entity) => entity.hours_ahead!));
    }

    /** The lines whose values the legend and the row over the chart show: the measured ones, or with none the others. */
    private valued(lines: Line[]): Line[] {
        const measured = lines.filter((line) => !line.config.attribute);
        return measured.length ? measured : lines;
    }

    private get hasValues(): boolean {
        return this.layoutName === "values" && !this.mainEntity;
    }

    /** Whether the line under the title is there. The config decides it, so it keeps its place while its text is missing. */
    private get hasSub(): boolean {
        if (this.layoutName === "values" || !this.mainEntity || this.low) return false;
        const named = !!this.config?.base_name || !!this.config?.limits?.some((limit) => limit.name);
        return (this.byLimits && named) || this.aheadLines.length > 0;
    }

    /** Whether the names layout has anything to name. One plain line has its name in the title. */
    private get hasNames(): boolean {
        return this.layoutName === "names" && (this.entities.length > 1 || !this.mainEntity || this.limits.length > 0);
    }

    /** The chart's height in rows. The values over the chart leave no room for half a row. */
    private get chartRows(): number {
        const rows = this.config?.chart_rows ?? DEFAULT_ROWS;
        return this.layoutName === "values" ? Math.max(1, rows) : rows;
    }

    private get low(): boolean {
        return this.config?.chart_height === undefined && this.chartRows === HALF_ROW;
    }

    /** The title set, as text, since YAML reads one like 2024 as a number. Undefined when none is set. */
    private get givenTitle(): string | undefined {
        const title = this.config?.title;
        return title == null ? undefined : String(title).trim();
    }

    /** Whether there is a title, an icon or a reading to show. A title that isn't set has a name in its place. */
    private get hasHeader(): boolean {
        return this.givenTitle !== "" || !!iconOf(this.config ?? {}) || !!this.mainEntity;
    }

    /** What the card's parts add up to around a chart height in pixels. */
    private partsPx(chart: number, padding: number): number {
        const under = this.hasValues ? VALUES_PX : this.hasSub ? SUB_PX : 0;
        return padding + (this.hasHeader ? HEADER_PX : 0) + under + PLOT_GAP_PX + chart + AXIS_PX;
    }

    /** The card's rows in a sections view. They count the wide padding at every width, so the width never changes them. */
    private get rowCount(): number {
        const chart = this.config?.chart_height;
        return chart === undefined ? Math.floor(this.chartRows + 2) : Math.ceil((this.partsPx(chart, PADDING_PX.wide) + 8) / 64);
    }

    /** The card's height in pixels: its rows', or outside a sections view with a chart height in pixels what its parts add up to. */
    private get heightPx(): number {
        const chart = this.config?.chart_height;
        if (chart === undefined || this.layout === "grid") return this.rowCount * 64 - 8;
        return this.partsPx(chart, this.narrow ? PADDING_PX.narrow : PADDING_PX.wide);
    }

    /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
    public getCardSize(): number {
        return (this.heightPx - 1) / 50;
    }

    public getGridOptions(): Record<string, unknown> {
        const rows = this.rowCount;
        // Four or more readings side by side need a section's whole width.
        const measured = this.entities.filter((entity) => !entity.attribute).length;
        const least = this.hasValues && (measured || this.entities.length) > 3 ? 12 : 9;
        return { columns: 12, min_columns: least, rows, min_rows: rows, max_rows: rows };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.timer = window.setInterval(() => {
            this.now = Date.now();
            this.refetch();
        }, MINUTE);
        // A card shown again, as on coming back to its view, may have been away for long.
        this.now = Date.now();
        this.refetch();
        // A popup opened by a tap stays until a tap somewhere else, as a finger lifted leaves the chart at once.
        document.addEventListener("pointerdown", this.tapElsewhere, true);
        // A card moved in edit mode is disconnected and connected again, and its observer starts over at the next render.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        document.removeEventListener("pointerdown", this.tapElsewhere, true);
        this.resizes?.disconnect();
        for (const gestures of this.gestures.values()) gestures.dispose();
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.language !== this.hass.language || old.locale !== this.hass.locale || old.themes !== this.hass.themes)
            return true;
        return this.entities.some(({ entity }) => old.states[entity] !== this.hass!.states[entity]);
    }

    /** Fetches the points again once they are old enough. The first fetch is the first update's. */
    private refetch(): void {
        if (!this.tried) return;
        const every = this.failed ? RETRY_MS : this.period === "day" ? REFETCH_DAY_MS : REFETCH_MS;
        // A new day's column is fetched when the day starts, not up to half an hour later.
        const newDay = this.period === "day" && dayStart(Date.now(), this.zone) !== dayStart(this.fetchedAt, this.zone);
        if (newDay || Date.now() - this.fetchedAt >= every - 1000) void this.fetchRows();
    }

    /** What the points are fetched for. Points fetched for something else are never drawn. */
    private get fetchKey(): string {
        return [this.measured.join(","), this.hours, this.period].join("|");
    }

    protected willUpdate(): void {
        if (this.hass && this.config && this.fetchKey !== this.tried) void this.fetchRows();
    }

    /** The measured sensors' statistics, or their raw history for a short span and for a sensor that has no statistics. */
    private async fetchRows(): Promise<void> {
        if (!this.hass || !this.config || this.fetching) return;
        const key = this.fetchKey;
        const { hass, measured, period } = this;
        this.tried = key;
        this.fetching = true;
        const now = Date.now();
        const start_time = new Date(now - this.hours * HOUR).toISOString();
        try {
            const rows: typeof this.rows = new Map();
            if (measured.length && period !== "raw") {
                const statistics = await hass.callWS<Record<string, StatisticRow[]>>({
                    type: "recorder/statistics_during_period",
                    start_time,
                    statistic_ids: measured,
                    period,
                    types: ["mean", "min", "max", "state"],
                });
                for (const [id, list] of Object.entries(statistics)) if (list.length) rows.set(id, { statistics: list });
            }
            const raw = measured.filter((id) => !rows.has(id));
            if (raw.length) {
                const history = await hass.callWS<Record<string, HistoryRow[]>>({
                    type: "history/history_during_period",
                    start_time,
                    end_time: new Date(now).toISOString(),
                    entity_ids: raw,
                    minimal_response: true,
                    no_attributes: true,
                    significant_changes_only: false,
                });
                for (const [id, list] of Object.entries(history)) rows.set(id, { history: list });
            }
            this.rows = rows;
            this.points.clear();
            this.rowsFor = key;
            this.now = now;
            this.failed = false;
        } catch (error) {
            // The points fetched before stay drawn, and the timer tries again.
            console.warn("sensor-chart-card: no history", error);
            this.failed = true;
        } finally {
            this.fetchedAt = now;
            this.fetching = false;
            // The settings changed while this was fetched, so what they ask for now is fetched at once.
            if (key !== this.fetchKey) this.requestUpdate();
        }
    }

    protected updated(changed: PropertyValues): void {
        // The pointer moving along the chart changes no size, once the popup is there to be measured.
        if (changed.size === 1 && changed.get("hover") !== undefined) return;
        for (const part of this.renderRoot.querySelectorAll("ha-card, .look-plot")) this.resizes?.observe(part);
        this.measure();
    }

    /** The plot's size, which the lines are drawn to, the legend's height, which they stay under, and the card's padding. */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const plot = card?.querySelector<HTMLElement>(".look-plot");
        if (!card?.offsetWidth) return;
        this.narrow = card.offsetWidth < NARROW_PX;
        if (!plot) return;
        this.plotWidth = plot.clientWidth;
        this.plotHeight = plot.clientHeight;
        const legend = plot.querySelector<HTMLElement>(".look-legend");
        this.legendHeight = legend?.offsetHeight ?? 0;
        if (legend) {
            // Each as wide as with its whole name, as a name already cut would only let the legend grow a pixel at a time.
            const items = [...legend.children].map((item) => {
                const name = item.querySelector<HTMLElement>(".cut")!;
                return (item as HTMLElement).offsetWidth - name.offsetWidth + name.querySelector("span")!.offsetWidth + 1;
            });
            this.legendWidth = wrappedWidth(items, LEGEND_GAP_PX, plot.clientWidth - 16 - LEGEND_PADDING_PX) + LEGEND_PADDING_PX;
        }
        const ends = [...card.querySelectorAll<HTMLElement>(".end-name b span")].map((value) => value.offsetWidth + 1);
        this.endWidth = Math.max(0, ...ends);
        const names = [...card.querySelectorAll<HTMLElement>(".end-name .cut span")].map((name) => name.offsetWidth + 1);
        const frame = card.querySelector<HTMLElement>(".frame")!.clientWidth;
        const content = NAMES_START_PX + MARK_PX + Math.max(0, ...names) + NAME_GAP_PX + this.endWidth;
        this.namesWidth = Math.min(content, Math.floor(frame * NAMES_SHARE));
        this.frameWidth = frame;
        // A name cut inside the plot has its whole text as its tooltip. A whole one has none, as the popup would be under it.
        for (const name of plot.querySelectorAll<HTMLElement>(".cut")) {
            const whole = name.scrollWidth > name.clientWidth ? name.textContent!.trim() : "";
            if (name.title !== whole) name.title = whole;
        }
        this.tipWidth = card.querySelector<HTMLElement>(".look-tip")?.offsetWidth ?? this.tipWidth;
        const values = card.querySelector<HTMLElement>(".readings");
        if (!values) return;
        // The text's own width, as the box's scrollWidth is never less than the column it was last given.
        const widths = [...values.children].map((reading) => ({
            name: reading.querySelector<HTMLElement>(".name span")!.offsetWidth + 1,
            value: reading.querySelector<HTMLElement>(".value")!.offsetWidth + 1,
        }));
        const columns = columnsOf(widths, values.clientWidth, VALUES_GAP_PX);
        this.columns = columns.map((width) => `${width}px`).join(" ");
        this.readingsShown = columns.length;
    }

    /** The start and the end of the time drawn. Days are drawn whole. */
    private get span(): [number, number] {
        const ahead = this.now + this.hoursAhead * HOUR;
        const start = this.now - this.hours * HOUR;
        if (this.period !== "day") return [start, ahead];
        return [dayStart(start, this.zone), Math.max(ahead, dayStart(this.now, this.zone, 1))];
    }

    private lines(): Line[] {
        const colors = this.hass!.themes?.darkMode ? COLORS_DARK : COLORS_LIGHT;
        const [start] = this.span;
        const lines: Line[] = [];
        let next = 0;
        for (const config of this.entities) {
            const entity = this.hass!.states[config.entity];
            const factor = config.factor ?? 1;
            // The paler line of the same sensor takes the colour of the line before it.
            const before = lines.at(-1);
            const shares = before && config.faint && before.config.entity === config.entity;
            // Beside a line coloured by the limits, a colour of its own would read as one of theirs.
            const plain = config.faint && this.byLimits;
            const color = config.color
                ? cssColor(config.color)
                : plain
                  ? "var(--secondary-text-color)"
                  : shares
                    ? before.color
                    : (colors[next++] ?? "var(--secondary-text-color)");
            const points = config.attribute ? this.listedPoints(config) : this.fetchedPoints(config, start);
            lines.push({
                config,
                name: config.name || this.entityName(config.entity),
                color,
                points,
                value: (config.attribute ? valueAt(points, this.now)?.[1] : undefined) ?? numberOf(entity?.state, factor),
                held: !config.attribute && !!this.rows.get(config.entity)?.history,
            });
        }
        return lines;
    }

    /** An attribute's list as points, cut to the hours the line is drawn for. */
    private listedPoints(config: EntityConfig): Point[] {
        const [start, end] = this.span;
        const from = config.hours_back === undefined ? start : Math.max(start, this.now - config.hours_back * HOUR);
        const to = config.hours_ahead === undefined ? end : this.now + config.hours_ahead * HOUR;
        const list = this.hass!.states[config.entity]?.attributes[config.attribute!];
        return within(listPoints(list, config.factor ?? 1, config.value || undefined), from, to);
    }

    /** A sensor's fetched rows as points, in the line's own units. */
    private fetchedPoints({ entity, factor = 1, statistic = "mean" }: EntityConfig, start: number): Point[] {
        const fetched = this.rowsFor === this.fetchKey ? this.rows.get(entity) : undefined;
        if (!fetched) return [];
        const key = [entity, factor, statistic].join("|");
        let points = this.points.get(key);
        if (!points) {
            points = fetched.statistics
                ? statisticPoints(fetched.statistics, this.period, statistic, factor)
                : fetched.history
                  ? historyPoints(fetched.history, start, factor)
                  : [];
            this.points.set(key, points);
        }
        // A reading holds until now, which moves on every minute between the fetches.
        const last = fetched.history ? points.at(-1) : undefined;
        return last && last[1] !== null ? [...points, [this.now, last[1]]] : points;
    }

    private entityName(id: string): string {
        const entity = this.hass!.states[id];
        // The ID itself is behind the header's info button.
        if (!entity) return this.text("common.missing_one");
        return (
            this.hass!.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]) || String(entity.attributes.friendly_name ?? id)
        );
    }

    /** The chart's unit: the one set, or the first sensor's own while its readings are drawn as they are. */
    private get unit(): string {
        if (this.config?.unit !== undefined) return this.config.unit;
        const plain = this.entities.find((entity) => (entity.factor ?? 1) === 1);
        return String((plain && this.hass!.states[plain.entity]?.attributes.unit_of_measurement) ?? "");
    }

    private get limits(): LimitConfig[] {
        return sortedLimits(this.config?.limits);
    }

    private limitColor(level: number): string {
        if (level < 0) return this.config?.base_color ? cssColor(this.config.base_color) : BASE_COLOR;
        const color = this.limits[level]?.color;
        return color ? cssColor(color) : LIMIT_COLORS[Math.min(level, LIMIT_COLORS.length - 1)]!;
    }

    private limitName(level: number): string {
        return (level < 0 ? this.config?.base_name : this.limits[level]?.name) ?? "";
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const trouble = this.trouble();
        if (trouble) {
            return html`<ha-card class="${this.narrow ? "narrow" : ""}" style="height: ${this.heightPx}px"
                ><div class="content">${this.troubleHeader()} ${trouble}</div></ha-card
            >`;
        }
        const lines = this.lines();
        const [start, end] = this.span;
        const drawn = lines.flatMap((line) => line.points.map((point) => point[1])).filter((value) => value !== null);
        const scale = scaleOf(drawn, this.config, this.plotHeight < 90 ? 2 : 4);
        const chart = this.config.chart_height;
        return html`<ha-card class="${this.narrow ? "narrow" : ""}" style="height: ${this.heightPx}px"
            ><div class="content">
                ${this.header(lines)} ${this.hasSub ? html`<div class="look-sub sub">${this.sub(lines, scale)}</div>` : nothing}
                ${this.hasValues ? html`<div class="readings" style="grid-template-columns: ${this.columns || "none"}">${this.valued(lines).map((line, index) => this.readingOf(line, scale, index < this.readingsShown))}</div>` : nothing}
                <div class="frame" style=${chart === undefined ? nothing : `flex: 0 0 ${chart}px`}>
                    <div
                        class="look-plot"
                        tabindex="0"
                        role="group"
                        aria-label=${this.spoken(lines, scale)}
                        @keydown=${(event: KeyboardEvent) => this.step(event, lines)}
                        @blur=${() => (this.hover = undefined)}
                        @pointermove=${(event: PointerEvent) => this.point(event, lines)}
                        @pointerdown=${(event: PointerEvent) => this.point(event, lines)}
                        @pointerleave=${(event: PointerEvent) => event.pointerType === "mouse" && (this.hover = undefined)}
                    >
                        ${this.low && drawn.length ? html`<div class="axis inside">${this.axis(start, end)}</div>` : nothing}
                        ${drawn.length ? (this.plotWidth ? this.plot(lines, scale, start, end) : nothing) : this.message()}
                    </div>
                    ${this.hasNames ? html`<div class="names-column" style="width: ${this.namesWidth}px">${this.names(lines, scale)}</div>` : nothing}
                    ${this.tip(lines, scale, start, end)}
                </div>
                ${this.low ? nothing : html`<div class="axis">${this.axis(start, end)}</div>`}
            </div></ha-card
        >`;
    }

    /** What keeps the card from showing anything: no sensor picked yet, or none of the picked ones there. */
    private trouble(): TemplateResult | undefined {
        if (!this.entities.length) return problem("setup", this.text("common.choose_sensors"));
        const { missing } = this;
        if (this.entities.some(({ entity }) => !missing.includes(entity))) return undefined;
        return problem("missing", this.missingText(missing), { ids: missing });
    }

    private missingText(ids: string[]): string {
        return ids.length === 1
            ? this.text("common.missing_one")
            : this.format("common.missing_other", { count: formatNumber(this.numberFormat, ids.length, 0, 0) });
    }

    private disc(): TemplateResult | typeof nothing {
        const icon = iconOf(this.config!);
        return icon ? html`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : nothing;
    }

    /** The icon and the title alone, while a problem keeps the card from showing any reading. */
    private troubleHeader(): TemplateResult | typeof nothing {
        const title = this.givenTitle ?? (this.mainEntity?.name || this.text("common.default_title"));
        if (!title && !iconOf(this.config!)) return nothing;
        return html`<div class="look-header">${this.disc()}<span class="look-title" title=${title}>${title}</span></div>`;
    }

    /** The icon, the title and the one sensor's reading. With nothing to hold, the row is left out and the chart has its room. */
    private header(lines: Line[]): TemplateResult | typeof nothing {
        if (!this.hasHeader) return nothing;
        const main = this.mainEntity;
        // The lines say which of them are missing, or a dash, and their IDs are behind this.
        const { missing } = this;
        const title =
            this.givenTitle ?? (main ? (lines.find((line) => line.config === main)?.name ?? "") : this.text("common.default_title"));
        const value = main ? (lines.find((line) => line.config === main)?.value ?? null) : null;
        const level = value !== null && this.byLimits ? `--level: ${this.limitColor(levelOf(value, this.limits))}` : "";
        // Mixed with the text's own colour as the reading is, as a yellow icon can't be told from a light card.
        const state = level ? `${level}${this.config!.icon_color === false ? "" : `; --look-state: ${LEVEL_MIX}`}` : nothing;
        return html`<div class="look-header" style=${state}>
            ${this.disc()}
            <span class="look-title" title=${title}>${title}</span>
            ${missing.length ? idsInfo(missing) : nothing}
            ${
                main
                    ? this.tappable(
                          main.entity,
                          html`<span style=${level}>${this.number(value)}</span>${this.unit ? html`<small>${this.unit}</small>` : nothing}`,
                          `main ${level ? "leveled" : ""}`,
                      )
                    : nothing
            }
        </div>`;
    }

    /** The line under the title: what the limits call the reading now, the day's highest so far, and the peak still ahead. */
    private sub(lines: Line[], scale: Scale): TemplateResult {
        const unit = this.unit ? ` ${this.unit}` : "";
        const parts: string[] = [];
        const main = lines.find((line) => line.config === this.mainEntity);
        let dot: TemplateResult | typeof nothing = nothing;
        if (this.byLimits && main && main.value !== null) {
            const level = levelOf(main.value, this.limits);
            dot = html`<i class="dot" style="background: ${this.limitColor(level)}"></i>`;
            if (this.limitName(level)) parts.push(this.limitName(level));
            // The statistics come an hour behind, so the reading now may be higher.
            const today = main.points.at(-1);
            if (
                this.period === "day" &&
                main.config.statistic === "max" &&
                today?.[1] != null &&
                today[0] >= dayStart(Date.now(), this.zone)
            ) {
                parts.push(this.format("common.today_highest", { value: this.number(Math.max(today[1], main.value), scale) + unit }));
            }
        }
        const peaks = lines
            .filter(({ config }) => this.aheadLines.includes(config))
            .flatMap(({ name, points }) => {
                const peak = peakOf(points.filter(([time]) => time > this.now));
                return peak ? [{ name, time: peak[0], value: peak[1]! }] : [];
            });
        if (peaks.length) {
            const { name, time, value } = peaks.reduce((best, peak) => (peak.value > best.value ? peak : best));
            parts.push(
                this.format("common.ahead_highest", { name, value: this.number(value, scale) + unit, time: this.time(time, "short") }),
            );
        }
        const said = parts.join(" · ");
        return html`${dot}<span title=${said}>${said}</span>`;
    }

    /** A sensor's name over its reading, which has a dot in the line's colour before it. One left out is still measured. */
    private readingOf(line: Line, scale: Scale, shown: boolean): TemplateResult {
        return this.tappable(
            line.config.entity,
            html`<span class="name" title=${line.name}><span>${line.name}</span></span>
                <span class="value"
                    ><i class="dot" style="background: ${line.color}"></i
                    >${this.number(line.value, scale)}${this.unit ? html`<small>${this.unit}</small>` : nothing}</span
                >`,
            shown ? "reading" : "reading left-out",
        );
    }

    /** Whether the limits colour the line. A fainter one, which goes with another, keeps its own colour. */
    private colored({ config }: Line): boolean {
        return this.byLimits && !config.faint;
    }

    private swatch(line: Line): TemplateResult {
        return html`<i
            class="swatch ${line.config.dashed ? "dashed" : ""} ${line.config.faint ? "faint" : ""}"
            style="--line: ${line.color}"
        ></i>`;
    }

    /** The plot's text while there is nothing to draw, and none until the recorder has answered. */
    private message(): TemplateResult | typeof nothing {
        const beside = this.plotHeight < MESSAGE_PX;
        if (this.failed) return problem("unavailable", this.text("common.fetch_failed"), { beside });
        if (this.rowsFor !== this.fetchKey && this.measured.length) return nothing;
        return nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside });
    }

    /** Everything inside the plot: the zones or the limits, the grid, the lines, and the plates over them. */
    private plot(lines: Line[], scale: Scale, start: number, end: number): TemplateResult {
        const width = this.plotWidth;
        const height = this.plotHeight;
        // The plates stay over the times inside the plot.
        const floor = this.low ? height - AXIS_IN_PX : height;
        const limits = this.limits;
        const inView = limits.map((limit, level) => ({ ...limit, level })).filter((limit) => inScale(scale, limit));
        const legend = this.layoutName === "zones" && !this.mainEntity;
        const zones = this.layoutName === "zones" && inView.length > 0;
        const top = legend ? Math.min(height * 0.45, this.legendHeight + 5) : 2;
        const x = (time: number) => ((time - start) / (end - start)) * width;
        const y = (value: number) => height - 2 - ((value - scale.min) / (scale.max - scale.min)) * (height - 2 - top);
        const across = (value: number, kind: string, style = "") =>
            svg`<line class=${kind} style=${style} x1="0" x2=${width} y1=${y(value)} y2=${y(value)} />`;
        // A grid line right beside a zone's edge would look like a misplaced edge.
        const grid = scale.ticks.filter((tick) => !zones || inView.every(({ value }) => Math.abs(y(value) - y(tick)) >= EDGE_CLEAR_PX));
        const { byLimits } = this;
        const drawn = lines.map((line) => pixels(line.points, x, y, line.held));
        // Right before now, so the ground of what is ahead starts where the measured line ends.
        const ahead = end > this.now && this.hoursAhead > 0 ? x(this.now) : undefined;
        const nowLine = this.config!.now_line !== false;
        const ground = this.config!.future_background !== false;
        const zoned = zones ? this.zonePlates(inView, y, floor, legend ? this.legendHeight + 5 : 1, drawn) : undefined;
        return html`<svg width=${width} height=${height} aria-hidden="true">
                <defs>
                    <clipPath id="within"><rect x="0" y=${top - 1} width=${width} height=${height - top + 1} /></clipPath>
                    ${byLimits ? this.gradient(y, height) : nothing}
                </defs>
                ${zones ? this.zones(y, width, height, scale) : nothing} ${grid.map((tick) => across(tick, "grid"))}
                ${this.times(start, end).times.map((time) => svg`<line class="grid time" x1=${x(time)} x2=${x(time)} y1="0" y2=${height} />`)}
                ${inView.map(({ value, level }) => across(value, zones ? "edge" : "limit", `--line: ${this.limitColor(level)}`))}
                ${
                    ahead === undefined
                        ? nothing
                        : svg`${ground ? svg`<rect class="ahead" x=${ahead} y="0" width=${width - ahead} height=${height} />` : nothing}
                              ${nowLine ? svg`<line class="now" x1=${ahead} x2=${ahead} y1="0" y2=${height} />` : nothing}`
                }
                <g clip-path="url(#within)">
                    ${[...lines]
                        // The paler lines go under the others, and the first line over all.
                        .reverse()
                        .sort((a, b) => Number(!!b.config.faint) - Number(!!a.config.faint))
                        .map(
                            (line) =>
                                svg`<path
                                class="line ${line.config.dashed ? "dashed" : ""} ${line.config.faint ? "faint" : ""}"
                                stroke=${byLimits && this.colored(line) ? "url(#by-limits)" : line.color}
                                d=${path(line.points, x, y, line.held)}
                            />`,
                        )}
                </g>
                ${this.hover === undefined ? nothing : svg`<line class="pointer" x1=${x(this.hover)} x2=${x(this.hover)} y1="0" y2=${height} />`}
            </svg>
            ${this.scalePlates(scale, grid, inView, y, floor, top, zoned?.side === "left" ? zoned.tops : [])} ${zoned?.plates}
            ${this.layoutName === "names" ? nothing : this.beyond(scale, limits, legend, floor, y, drawn)}
            ${legend ? html`<div class="look-plate look-legend" style=${this.legendWidth ? `width: ${this.legendWidth}px` : nothing}>${this.valued(lines).map((line, index, all) => this.legendItem(line, scale, index === all.length - 1))}</div>` : nothing}`;
    }

    /** A line's name and value. The last one has the unit, which is everyone's. */
    private legendItem(line: Line, scale: Scale, last: boolean): TemplateResult {
        return this.tappable(
            line.config.entity,
            html`<i class="dot" style="background: ${line.color}"></i><span class="cut"><span>${line.name}</span></span
                ><b>${this.number(line.value, scale)}${last && this.unit ? ` ${this.unit}` : ""}</b>`,
            "item",
        );
    }

    /** A colour for each height of the plot, changing sharply at each limit, for a line coloured by the limits. */
    private gradient(y: (value: number) => number, height: number): TemplateResult {
        const at = (value: number) => Math.min(1, Math.max(0, y(value) / height));
        const limits = this.limits;
        const stops = limits
            .map(
                (limit, level) => svg`<stop offset=${at(limit.value)} stop-color=${this.limitColor(level)} />
                <stop offset=${at(limit.value)} stop-color=${this.limitColor(level - 1)} />`,
            )
            .reverse();
        return svg`<linearGradient id="by-limits" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2=${height}>${stops}</linearGradient>` as TemplateResult;
    }

    /** The limits as bands of colour, from the plot's top to its bottom. */
    private zones(y: (value: number) => number, width: number, height: number, scale: Scale): TemplateResult[] {
        const limits = this.limits;
        const edge = (level: number) => (level < 0 || limits[level]!.value <= scale.min ? height : y(limits[level]!.value));
        const roof = (level: number) => (level >= limits.length || limits[level]!.value >= scale.max ? 0 : y(limits[level]!.value));
        return [-1, ...limits.keys()].flatMap((level) => {
            const bottom = edge(level);
            const top = roof(level + 1);
            if ((level >= 0 && limits[level]!.value >= scale.max) || bottom <= top) return [];
            return [
                svg`<rect class="zone ${level < 0 ? "base" : ""}" style="--line: ${this.limitColor(level)}" x="0" y=${top} width=${width} height=${bottom - top} />` as TemplateResult,
            ];
        });
    }

    /** The side of the plot where the lines pass behind fewer of the plates, the usual one when there is no difference. */
    private freerSide(
        usual: "left" | "right",
        plates: { text: string; top: number }[],
        drawn: ReturnType<typeof pixels>[],
    ): "left" | "right" {
        const crossed = (side: "left" | "right") =>
            plates.reduce((sum, { text, top }) => {
                const width = Math.min(LIMIT_PLATE_PX + text.length * CHARACTER_PX, this.plotWidth - 6);
                const left = side === "left" ? 3 : this.plotWidth - 3 - width;
                return sum + drawn.filter((line) => crosses(line, { left, right: left + width, top, bottom: top + PLATE_PX })).length;
            }, 0);
        const other = usual === "left" ? "right" : "left";
        return crossed(other) < crossed(usual) ? other : usual;
    }

    /** Each zone's name and number over its lower edge, the lower zone's first where two don't fit, with where they went. */
    private zonePlates(
        inView: (LimitConfig & { level: number })[],
        y: (value: number) => number,
        height: number,
        roof: number,
        drawn: ReturnType<typeof pixels>[],
    ): { side: "left" | "right"; tops: number[]; plates: TemplateResult[] } {
        let last = Infinity;
        const placed = inView.flatMap(({ value, name, level }) => {
            const top = Math.max(roof, y(value) - PLATE_PX);
            if (last - top < PLATE_PX || top + PLATE_PX > height) return [];
            last = top;
            const number = `${this.limitNumber(value)}${!name && this.unit ? ` ${this.unit}` : ""}`;
            return [{ level, top, name, number, text: `${name ?? ""} ${number}` }];
        });
        const side = this.freerSide("left", placed, drawn);
        return {
            side,
            tops: placed.map(({ top }) => top),
            plates: placed.map(({ level, top, name, number }) =>
                this.limitPlate(this.limitDot(level), name, number, `${side}: 3px; top: ${top}px`),
            ),
        };
    }

    private limitDot(level: number): TemplateResult {
        return html`<i class="dot" style="background: ${this.limitColor(level)}"></i>`;
    }

    /** A limit's name and number. A name too long for the plot is cut, the number never. */
    private limitPlate(mark: TemplateResult, name: string | undefined, number: string, style: string): TemplateResult {
        return html`<span class="look-plate limit-plate" style=${style}
            >${mark} ${name ? html`<span class="cut">${name}</span> ` : nothing}<span class="whole">${number}</span></span
        >`;
    }

    /**
     * The scale's numbers under the grid's lines, the unit once at the top, and with the values layout the limits' numbers.
     * A number gives way to a plate already at the left, whose top is in `taken`.
     */
    private scalePlates(
        scale: Scale,
        grid: number[],
        inView: (LimitConfig & { level: number })[],
        y: (value: number) => number,
        height: number,
        roof: number,
        taken: number[],
    ): TemplateResult[] {
        const marked = this.layoutName === "values" ? inView : [];
        const placed: { tick: number; top: number }[] = [];
        for (const tick of grid) {
            const under = y(tick) + 2;
            // In the lowest chart a number a little short of room sits on its line, as it may be the only one.
            const top = this.low && under - (height - PLATE_PX) <= PLATE_PX / 2 ? Math.min(under, height - PLATE_PX) : under;
            const last = placed.at(-1);
            if (top < roof - 2 || top + PLATE_PX > height || (last && last.top - top < PLATE_PX)) continue;
            if (marked.some(({ value }) => Math.abs(y(value) - y(tick)) < PLATE_PX)) continue;
            if (taken.some((other) => Math.abs(other - top) < PLATE_PX)) continue;
            placed.push({ tick, top });
        }
        let last = Infinity;
        const limits = marked.flatMap(({ value, level }) => {
            const top = Math.min(height - PLATE_PX, Math.max(1, y(value) - PLATE_PX / 2));
            if (last - top < PLATE_PX) return [];
            last = top;
            return [this.limitPlate(this.limitDot(level), undefined, this.limitNumber(value), `right: 3px; top: ${top}px`)];
        });
        return [
            ...placed.map(
                ({ tick, top }, index) =>
                    html`<span class="look-plate" style="left: 3px; top: ${top}px"
                        >${this.tick(tick, scale)}${index === placed.length - 1 && this.unit ? ` ${this.unit}` : ""}</span
                    >`,
            ),
            ...limits,
        ];
    }

    /** With no limit in view, the nearest one's name and number, at the edge it is beyond. */
    private beyond(
        scale: Scale,
        limits: LimitConfig[],
        legend: boolean,
        floor: number,
        y: (value: number) => number,
        drawn: ReturnType<typeof pixels>[],
    ): TemplateResult | typeof nothing {
        const found = limitBeyond(scale, limits);
        if (!found) return nothing;
        const { limit, above } = found;
        // A legend has the top's right corner, so the limit goes under it.
        const top = above ? (legend ? this.legendHeight + 6 : 3) : floor - 3 - PLATE_PX;
        if (top < 0 || top + PLATE_PX > floor) return nothing;
        const number = this.limitNumber(limit.value);
        const text = `${limit.name ? `${limit.name} ` : ""}${number}`;
        // The scale's numbers are at the left.
        const taken = scale.ticks.some((tick) => Math.abs(y(tick) + 2 - top) < PLATE_PX);
        const side = taken ? "right" : this.freerSide("right", [{ text, top }], drawn);
        const mark = html`<i class="beyond ${above ? "" : "below"}" style="--line: ${this.limitColor(limits.indexOf(limit))}"></i>`;
        return this.limitPlate(mark, limit.name, number, `${side}: 3px; top: ${top}px`);
    }

    /** The names and values at the plot's right, each at its line's end or its limit's height where there is room. */
    private names(lines: Line[], scale: Scale): TemplateResult[] {
        const height = this.plotHeight;
        const y = (value: number) => height - 2 - ((value - scale.min) / (scale.max - scale.min)) * (height - 4);
        // Every name has the same room, so the values after them start at the same place.
        const room = Math.max(0, this.namesWidth - NAMES_START_PX - MARK_PX - NAME_GAP_PX - this.endWidth);
        const items: { at: number; content: TemplateResult; entity?: string; title: string }[] = [];
        const add = (value: number, name: string, said: string, mark: TemplateResult, entity?: string) => {
            const at = Math.min(height, Math.max(0, y(value))) - NAME_PX / 2;
            items.push({
                at,
                entity,
                title: `${name} ${said}`,
                content: html`<span class="mark">${mark}</span><span class="cut" style="width: ${room}px"><span>${name}</span></span
                    ><b><span>${said}</span></b>`,
            });
        };
        for (const line of lines) {
            const last = lastOf(line.points)?.[1];
            if (last != null && (lines.length > 1 || !this.mainEntity)) {
                // Lines of one sensor, such as a day's highest and its mean, have their own last values, not the reading now.
                const value = this.mainEntity || line.config.attribute ? last : line.value;
                const byLimits = this.colored(line);
                const color = byLimits ? this.limitColor(levelOf(last, this.limits)) : line.color;
                add(last, line.name, this.number(value, scale), this.swatch({ ...line, color }), line.config.entity);
            }
        }
        const beyond = limitBeyond(scale, this.limits)?.limit;
        this.limits.forEach((limit, level) => {
            const visible = limit.value >= scale.min && limit.value <= scale.max;
            if (!visible && limit !== beyond) return;
            const mark = visible
                ? html`<i class="dot" style="background: ${this.limitColor(level)}"></i>`
                : html`<i class="beyond ${limit.value > scale.max ? "" : "below"}" style="--line: ${this.limitColor(level)}"></i>`;
            add(limit.value, limit.name ?? "", this.limitNumber(limit.value), mark);
        });
        // More names than the plot has room for are cut from the end, the limits first.
        const shown = items.slice(0, Math.max(1, Math.floor(height / NAME_PX)));
        const tops = spread(
            shown.map((item) => item.at),
            NAME_PX,
            height,
        );
        return shown.map(
            (item, index) =>
                html`<div class="at-end" style="top: ${tops[index]}px" title=${item.title}>
                    ${item.entity ? this.tappable(item.entity, item.content, "end-name") : html`<div class="end-name">${item.content}</div>`}
                </div>`,
        );
    }

    private times(start: number, end: number): ReturnType<typeof timeTicks> {
        return timeTicks(start, end, Math.max(2, Math.floor(this.plotWidth / TIME_PX)), this.zone);
    }

    /** The times under the plot. One too near an end to be whole is left out. */
    private axis(start: number, end: number): TemplateResult[] {
        if (!this.plotWidth) return [];
        const { unit, times } = this.times(start, end);
        const format = unit === "hour" ? "clock" : unit === "month" ? "month" : end - start <= 8 * DAY ? "weekday" : "date";
        return times.flatMap((time) => {
            const at = ((time - start) / (end - start)) * this.plotWidth + 1;
            const label = this.time(time, format);
            const half = label.length * 3;
            return at < half || at > this.plotWidth - half ? [] : [html`<span style="left: ${at}px">${label}</span>`];
        });
    }

    /** The points the pointer is nearest, one for each line that has one there. */
    private at(time: number, lines: Line[]): { line: Line; point: Point }[] {
        const [start, end] = this.span;
        const reach = Math.max(lengthOf(this.period), (end - start) / 60);
        return lines.flatMap((line) => {
            const { points } = line;
            const at = line.held ? heldAt : line.config.attribute ? valueAt : undefined;
            const point = at ? at(points, time) : nearest(points, time, reach);
            return point ? [{ line, point }] : [];
        });
    }

    private point(event: PointerEvent, lines: Line[]): void {
        const plot = event.currentTarget as HTMLElement;
        const box = plot.getBoundingClientRect();
        const [start, end] = this.span;
        // The share of the drawn width, as a dialog's opening scale shrinks what is drawn.
        const time = start + ((event.clientX - box.left) / box.width) * (end - start);
        // A line from an attribute has a value at any time, so the pointer's line goes to the others' points.
        const all = this.at(time, lines);
        const measured = all.filter(({ line }) => !line.config.attribute);
        const found = (measured.length ? measured : all).map(({ point }) => point[0]);
        this.hover = found.length ? found.reduce((best, at) => (Math.abs(at - time) < Math.abs(best - time) ? at : best)) : undefined;
    }

    /** The arrow keys go from point to point, starting from the latest, and Home and End to the first and the last. */
    private step(event: KeyboardEvent, lines: Line[]): void {
        // The legend's names inside the plot have keys of their own.
        if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        const measured = lines.filter((line) => !line.config.attribute && line.points.length);
        const [start, end] = this.span;
        const times = (measured.length ? measured : lines)
            .flatMap(({ points }) => points.filter(([time, value]) => value !== null && time >= start && time <= end).map(([time]) => time))
            .sort((a, b) => a - b);
        if (!times.length) return;
        event.preventDefault();
        const now = this.hover;
        const earlier = () => times.filter((time) => time < now!).at(-1) ?? times[0];
        const later = () => times.find((time) => time > now!) ?? times.at(-1);
        if (event.key === "Home") this.hover = times[0];
        else if (event.key === "End" || now === undefined) this.hover = times.at(-1);
        else this.hover = event.key === "ArrowLeft" ? earlier() : later();
    }

    /** The chart in words: its lines, or while a point is chosen its time and the values there. */
    private spoken(lines: Line[], scale: Scale): string {
        if (this.hover === undefined) return lines.map(({ name }) => name).join(", ");
        const unit = this.unit ? ` ${this.unit}` : "";
        const values = this.at(this.hover, lines).map(({ line, point }) => `${line.name} ${this.number(point[1], scale)}${unit}`);
        return [this.time(this.hover, this.period === "day" ? "day" : "full"), ...values].join(", ");
    }

    /** The popup beside the pointer's line, on the side with more room: the time, and every line's value then. */
    private tip(lines: Line[], scale: Scale, start: number, end: number): TemplateResult | typeof nothing {
        if (this.hover === undefined) return nothing;
        const found = this.at(this.hover, lines);
        if (!found.length) return nothing;
        const x = ((this.hover - start) / (end - start)) * this.plotWidth;
        const beside = x < this.plotWidth / 2 ? x + TIP_GAP : x - TIP_GAP - this.tipWidth;
        const left = Math.max(0, Math.min(beside, this.frameWidth - this.tipWidth));
        const unit = this.unit ? ` ${this.unit}` : "";
        return html`<div class="look-tip" role="tooltip" style="left: ${left}px">
            <b>${this.time(this.hover, this.period === "day" ? "day" : "full")}</b>
            ${found.map(({ line, point }) => {
                const level = levelOf(point[1]!, this.limits);
                const colored = this.colored(line);
                const name = colored ? this.limitName(level) : "";
                return html`<div>
                    <span>${this.swatch(colored ? { ...line, color: this.limitColor(level) } : line)}${line.name}</span>
                    <b>${this.number(point[1], scale)}${unit}${name ? ` · ${name}` : ""}</b>
                </div>`;
            })}
            ${this.widestBlock(lines, scale)}
        </div>`;
    }

    /** The times and values the popup is kept as wide as, hidden. Raw history can have tens of thousands of points to go through. */
    private widestBlock(lines: Line[], scale: Scale): TemplateResult {
        // The lines are made of these, and the values' decimals follow the scale's range.
        const keys = [this.hass, this.config, this.rows, this.now, scale.max - scale.min];
        if (this.widestMade?.keys.every((key, index) => key === keys[index])) return this.widestMade.block;
        const block = html`<div class="widest" aria-hidden="true">
            ${WIDEST_TIMES.map((time) => html`<b>${this.time(moment(time, this.zone), this.period === "day" ? "day" : "full")}</b>`)}
            ${lines.map((line) =>
                this.widest(line, scale).map((value) => html`<div><span>${this.swatch(line)}${line.name}</span><b>${value}</b></div>`),
            )}
        </div>`;
        this.widestMade = { keys, block };
        return block;
    }

    /**
     * The popup's values that could be the widest of a line's, one for each limit and number of digits. The popup is as
     * wide as they need all the time, so it doesn't change its width as the pointer moves.
     */
    private widest(line: Line, scale: Scale): string[] {
        const limits = this.limits;
        const colored = this.colored(line);
        const found = new Map<string, string>();
        for (const [, value] of line.points) {
            if (value === null) continue;
            const level = colored ? levelOf(value, limits) : -1;
            const key = `${level} ${value < 0} ${Math.floor(Math.log10(Math.max(1, Math.abs(value))))}`;
            if (found.has(key)) continue;
            const name = colored ? this.limitName(level) : "";
            found.set(key, `${this.number(value, scale, true)}${this.unit ? ` ${this.unit}` : ""}${name ? ` · ${name}` : ""}`);
        }
        return [...found.values()];
    }

    private readonly tapElsewhere = (event: PointerEvent): void => {
        const plot = this.renderRoot.querySelector(".look-plot");
        if (this.hover !== undefined && plot && !event.composedPath().includes(plot)) this.hover = undefined;
    };

    /** A part that stands for an entity, which takes tap, hold and double tap, or the part alone with no action. */
    private tappable(entity: string, content: TemplateResult, part: string): TemplateResult {
        if (!isTappable(this.config!)) return html`<div class=${part}>${content}</div>`;
        const gestures = this.gesturesFor(entity);
        return html`<div
            class="${part} tap"
            role="button"
            tabindex="0"
            @pointerdown=${(event: PointerEvent) => gestures.pointerDown(event)}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event: KeyboardEvent) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), gestures.click())}
        >
            ${content}
        </div>`;
    }

    private gesturesFor(entity: string): GestureDetector {
        let detector = this.gestures.get(entity);
        if (!detector) {
            detector = new GestureDetector(
                () => this.config,
                (gesture) => this.act(entity, gesture),
            );
            this.gestures.set(entity, detector);
        }
        return detector;
    }

    private act(entity: string, gesture: Gesture): void {
        const { tap_action, hold_action, double_tap_action } = this.config ?? {};
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
                bubbles: true,
                composed: true,
            }),
        );
    }

    private get language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    /** The zone chosen in the user's profile. Daily statistics are of Home Assistant's own days, so they are drawn in its zone. */
    private get zone(): string | undefined {
        return this.period === "day" || this.hass?.locale?.time_zone === "server" ? this.hass?.config?.time_zone : undefined;
    }

    private get numberFormat(): NumberFormat {
        return { language: this.language, number_format: this.hass?.locale?.number_format };
    }

    private text(key: string): string {
        return translate(this.language, key);
    }

    private format(key: string, values: Record<string, string>): string {
        return this.text(key).replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? "");
    }

    /**
     * A number with as many decimals as tell the chart's values apart, or as many as the config sets. Without a scale, as
     * for the reading beside the title, its own size decides.
     */
    private number(value: number | null, scale?: Scale, allDecimals = false): string {
        if (value === null) return "–";
        const range = scale ? scale.max - scale.min : Math.abs(value);
        const fitting = !scale && Number.isInteger(value) ? 0 : range >= 100 ? 0 : range >= 5 ? 1 : range >= 0.5 ? 2 : 3;
        const digits = this.config?.decimals ?? (Math.abs(value) < 10 ? Math.max(1, fitting) : fitting);
        const least = this.config?.decimals ?? (allDecimals ? digits : 0);
        return formatNumber(this.numberFormat, value, least, digits);
    }

    /** A limit's number, with the decimals it was given. */
    private limitNumber(value: number): string {
        return formatNumber(this.numberFormat, value, 0, 6);
    }

    /** A number on the scale, all of them with as many decimals as the one that needs the most. */
    private tick(value: number, scale: Scale): string {
        const digits = Math.max(...scale.ticks.map((tick) => String(tick).split(".")[1]?.length ?? 0));
        return formatNumber(this.numberFormat, value, digits, digits);
    }

    private time(at: number, format: "clock" | "weekday" | "date" | "month" | "day" | "full" | "short"): string {
        const chosen = this.hass?.locale?.time_format;
        const clock: Intl.DateTimeFormatOptions = {
            hour: "numeric",
            minute: "2-digit",
            ...(chosen === "12" || chosen === "24" ? { hour12: chosen === "12" } : {}),
        };
        const date: Intl.DateTimeFormatOptions = { day: "numeric", month: "numeric" };
        const options: Record<typeof format, Intl.DateTimeFormatOptions> = {
            clock,
            weekday: { weekday: "short", ...date },
            date,
            month: { month: "short" },
            day: { weekday: "short", ...date },
            full: { weekday: "short", ...date, ...clock },
            short: { weekday: "short", ...clock },
        };
        return formatTime(at, this.language, this.zone, options[format]);
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookMessage,
            lookPlot,
            lookTip,
            css`
                :host {
                    display: block;
                }

                ha-card {
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    transition: none;
                }

                /*
                 * The padding is 16 px with the card's border, and 12 px on a narrow card. The border is taken off in the
                 * margin, as a panel view and some themes set its width to a 0 without a unit. That makes the sum invalid,
                 * which leaves a margin at 0 but would leave the padding at 0 too.
                 */
                .content {
                    box-sizing: border-box;
                    flex: 1 1 auto;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                    margin: calc(0px - var(--ha-card-border-width, 1px));
                    padding: 16px;
                }

                .narrow .content {
                    padding: 12px;
                }

                small {
                    font-size: 13px;
                    color: var(--secondary-text-color);
                    margin-inline-start: 3px;
                }

                /* The lit area is drawn around the part, as far past its content on both sides, and takes no room. */
                .tap {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    outline: none;
                }

                .tap::after {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: var(--lit, 0 -4px);
                    border-radius: 4px;
                }

                .tap:focus-visible::after {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -1px;
                }

                @media (hover: hover) {
                    .tap:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                .main {
                    --lit: -1px -6px;
                    flex: none;
                    font-size: 24px;
                    line-height: 30px;
                    white-space: nowrap;
                }

                /* Mixed with the text's own colour, as a yellow can't be read on a light card. */
                .main.leveled span {
                    color: ${unsafeCSS(LEVEL_MIX)};
                }

                .sub {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 16px;
                }

                .sub span,
                .cut {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .dot {
                    flex: none;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                }

                .sub .dot {
                    width: 8px;
                    height: 8px;
                }

                .swatch {
                    flex: none;
                    display: inline-block;
                    width: 10px;
                    height: 3px;
                    border-radius: 2px;
                    margin-inline-end: 5px;
                    vertical-align: middle;
                    background: var(--line);
                }

                .swatch.dashed {
                    background: repeating-linear-gradient(90deg, var(--line) 0 3px, transparent 3px 5px);
                }

                .swatch.faint {
                    opacity: 0.55;
                }

                .readings {
                    position: relative;
                    flex: none;
                    display: grid;
                    grid-auto-flow: column;
                    gap: 12px;
                    margin-top: 6px;
                    height: 36px;
                }

                /* As wide as its text, not its column, so the lit area is even around it. */
                .reading {
                    --lit: -3px -5px;
                    width: max-content;
                    max-width: 100%;
                }

                .reading .name {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* Takes no room, and can still be measured for when the card is wider. */
                .reading.left-out {
                    position: absolute;
                    visibility: hidden;
                }

                /* As wide as its text, so the card can measure it. */
                .reading .value {
                    display: flex;
                    align-items: center;
                    width: max-content;
                    font-size: 16px;
                    line-height: 20px;
                    white-space: nowrap;
                }

                .reading .dot {
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 6px;
                }

                .reading small {
                    font-size: 11px;
                    margin-inline-start: 2px;
                }

                .frame {
                    position: relative;
                    flex: 1 1 0;
                    min-height: 0;
                    margin-top: 8px;
                    display: flex;
                }

                .look-plot {
                    flex: 1;
                    min-width: 0;
                    touch-action: pan-y;
                    outline: none;
                }

                .look-plot:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                svg {
                    position: absolute;
                    inset: 0;
                }

                .grid,
                .limit,
                .now,
                .pointer {
                    stroke: var(--secondary-text-color);
                    stroke-opacity: 0.16;
                }

                .grid.time {
                    stroke-opacity: 0.1;
                }

                .limit {
                    stroke: var(--line);
                    stroke-opacity: 0.8;
                    stroke-dasharray: 4 4;
                }

                .edge {
                    stroke: var(--line);
                    stroke-opacity: 0.45;
                }

                .now,
                .pointer {
                    stroke: var(--primary-text-color);
                    stroke-opacity: 0.5;
                }

                .ahead {
                    fill: var(--secondary-text-color);
                    fill-opacity: 0.07;
                }

                .zone {
                    fill: var(--line);
                    fill-opacity: 0.15;
                }

                .zone.base {
                    fill-opacity: 0.09;
                }

                .line {
                    fill: none;
                    stroke-width: 2;
                    stroke-linejoin: round;
                    stroke-linecap: round;
                }

                .line.dashed {
                    stroke-dasharray: 5 4;
                    stroke-linecap: butt;
                }

                .line.faint {
                    stroke-width: 1.5;
                    stroke-opacity: 0.6;
                }

                /* Takes the pointer for a cut name's tooltip. The plot still gets its moves, as the plate is inside it. */
                .limit-plate {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    box-sizing: border-box;
                    max-width: calc(100% - 6px);
                    pointer-events: auto;
                    color: var(--primary-text-color);
                }

                .limit-plate .whole {
                    flex: none;
                }

                .beyond {
                    flex: none;
                    width: 8px;
                    height: 7px;
                    background: var(--line);
                    clip-path: polygon(50% 0, 100% 100%, 0 100%);
                }

                .beyond.below {
                    transform: rotate(180deg);
                }

                .look-plate.look-legend {
                    top: 3px;
                    right: 3px;
                    flex-wrap: wrap;
                    gap: 0 10px;
                    box-sizing: border-box;
                    max-width: calc(100% - 16px);
                    pointer-events: auto;
                }

                .item {
                    display: flex;
                    align-items: center;
                    max-width: 100%;
                }

                .item .dot {
                    margin-inline-end: 5px;
                }

                .look-legend b,
                .end-name b {
                    font-weight: 500;
                    color: var(--primary-text-color);
                    margin-inline-start: 4px;
                }

                .names-column {
                    position: relative;
                    flex: none;
                }

                .at-end {
                    position: absolute;
                    left: 6px;
                    right: 0;
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                .end-name {
                    display: flex;
                    align-items: center;
                    width: max-content;
                }

                .end-name .mark {
                    flex: none;
                    display: flex;
                    align-items: center;
                    width: 15px;
                }

                .end-name b {
                    flex: none;
                    margin-inline-start: 12px;
                }

                .axis {
                    position: relative;
                    flex: none;
                    height: 18px;
                    box-sizing: border-box;
                    padding-top: 4px;
                    font-size: 10.5px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                /* Under the lines, as plates over them would hide what runs along the plot's bottom. */
                .axis.inside {
                    position: absolute;
                    inset: auto 0 2px;
                    height: 15px;
                    padding: 0;
                    pointer-events: none;
                }

                .axis span {
                    position: absolute;
                    transform: translateX(-50%);
                    white-space: nowrap;
                }

                .look-tip {
                    top: 6px;
                    max-width: 100%;
                    font-variant-numeric: tabular-nums;
                }

                /* Takes the width of the widest readings, and no height. */
                .look-tip .widest {
                    display: block;
                    height: 0;
                    overflow: hidden;
                    visibility: hidden;
                }

                .look-tip .widest > b {
                    display: block;
                }

                .look-tip span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .look-tip b {
                    font-weight: 500;
                }

                .look-tip div {
                    display: flex;
                    justify-content: space-between;
                    gap: 12px;
                    color: var(--secondary-text-color);
                }

                .look-tip div b {
                    color: var(--primary-text-color);
                }
            `,
        ];
    }
}

/**
 * A line's path, lifted at each break. A point with breaks on both sides is a dot. With `held`, each value goes on level
 * to the next point's time, as a sensor's state does until it changes.
 */
export function path(points: Point[], x: (time: number) => number, y: (value: number) => number, held = false): string {
    let drawn = "";
    let pen = false;
    points.forEach(([time, value], index) => {
        if (held && pen) drawn += `H${x(time).toFixed(1)}`;
        if (value === null) {
            pen = false;
            return;
        }
        const alone = !pen && (held ? index === points.length - 1 : points[index + 1]?.[1] == null);
        drawn += `${pen ? "L" : "M"}${x(time).toFixed(1)} ${y(value).toFixed(1)}${alone ? "h0.01" : ""}`;
        pen = true;
    });
    return drawn;
}

/** A line's points in pixels, with null at each break and a corner where a held value changes. */
export function pixels(
    points: Point[],
    x: (time: number) => number,
    y: (value: number) => number,
    held: boolean,
): ([number, number] | null)[] {
    return points.flatMap(([time, value], index) => {
        const before = points[index - 1]?.[1];
        const corner: [number, number][] = held && before != null ? [[x(time), y(before)]] : [];
        return [...corner, value === null ? null : ([x(time), y(value)] as [number, number])];
    });
}

declare global {
    interface HTMLElementTagNameMap {
        "sensor-chart-card": SensorChartCard;
    }
}
