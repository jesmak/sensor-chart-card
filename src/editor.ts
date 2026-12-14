/**
 * The card's visual editor: its layout, title and icon, then the lines, each opening its settings under it, then the time,
 * the chart, its limits and its scale, and the interactions. The chart's height in pixels is set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { numberKeys } from "./data";
import {
    Typing,
    dropdown,
    editorHelperStyle,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    interactionsSection,
    layoutField,
    typedOnly,
} from "./editor-parts";
import type { ItemRow, Text } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { LAYOUTS, PERIODS, STATISTICS } from "./types";
import type { EntityConfig, LimitConfig, SensorChartCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const DOMAINS = ["sensor", "number", "input_number", "counter"];
const SCALE_ENDS = ["soft_min", "soft_max", "hard_min", "hard_max"];

const number = (options: Record<string, unknown> = {}) => ({ number: { mode: "box", step: "any", ...options } });

/** The layout, the title and the icon. */
function topSchema(text: Text): unknown[] {
    return [layoutField(LAYOUTS, text), { name: "title", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }];
}

/** A line's settings, and its forecast's once that is on. The value to draw is asked only when the list has several. */
function entitySchema({ forecast }: EntityConfig, values: string[], text: Text): unknown[] {
    return [
        { name: "entity", required: true, selector: { entity: { filter: { domain: DOMAINS } } } },
        { name: "name", selector: { text: {} } },
        { name: "color", selector: { ui_color: {} } },
        { name: "factor", selector: number() },
        dropdown("statistic", STATISTICS, text),
        { name: "faint", selector: { boolean: {} } },
        { name: "forecast", selector: { boolean: {} } },
        ...(forecast
            ? [
                  { name: "forecast_entity", selector: { entity: {} } },
                  {
                      name: "forecast_attribute",
                      selector: { attribute: {} },
                      context: { filter_entity: forecast.entity ? "forecast_entity" : "entity" },
                  },
                  ...(values.length > 1
                      ? [{ name: "forecast_value", required: true, selector: { select: { mode: "dropdown", options: values } } }]
                      : []),
                  { name: "forecast_hours_ahead", selector: number({ min: 0, unit_of_measurement: "h" }) },
                  { name: "forecast_hours_back", selector: number({ min: 0, unit_of_measurement: "h" }) },
                  { name: "forecast_factor", selector: number() },
              ]
            : []),
    ];
}

/** The time and the chart, down to whether the limits colour the line. The limits' list comes after it. */
function chartSchema(config: SensorChartCardConfig, text: Text): unknown[] {
    // The values over the chart leave no room for half a row.
    const rows = [...(config.layout === "values" ? [] : ["0.5"]), "1", "2", "3"];
    const options = rows.map((value) => ({ value, label: text(`editor.chart_rows_${value === "0.5" ? "half" : value}`) }));
    return [
        { name: "hours_to_show", selector: number({ min: 1, step: 1, unit_of_measurement: "h" }) },
        dropdown("period", PERIODS, text),
        { name: "chart_rows", required: true, selector: { select: { mode: "dropdown", options } } },
        { name: "unit", selector: { text: {} } },
        { name: "decimals", selector: number({ min: 0, max: 6, step: 1 }) },
        {
            type: "expandable",
            name: "scale",
            flatten: true,
            schema: SCALE_ENDS.map((name) => ({ name, selector: number() })),
        },
        {
            name: "limits",
            selector: {
                object: {
                    multiple: true,
                    label_field: "name",
                    description_field: "value",
                    fields: {
                        value: { label: text("editor.limit_value"), required: true, selector: number() },
                        name: { label: text("editor.name"), selector: { text: {} } },
                        color: { label: text("editor.color"), selector: { ui_color: {} } },
                    },
                },
            },
        },
    ];
}

/** What only matters once there are limits, then the interactions. */
function limitsSchema(config: SensorChartCardConfig): unknown[] {
    return [
        ...(config.limits?.length
            ? [
                  { name: "color_by_limits", selector: { boolean: {} } },
                  { name: "base_name", selector: { text: {} } },
                  { name: "base_color", selector: { ui_color: {} } },
              ]
            : []),
        interactionsSection(),
    ];
}

const DEFAULTS: Record<string, unknown> = {
    layout: "zones",
    hours_to_show: 24,
    period: "auto",
    chart_rows: "2",
    color_by_limits: false,
};

const ENTITY_DEFAULTS: Record<string, unknown> = { statistic: "mean", factor: 1, faint: false };
const FORECAST_DEFAULTS: Record<string, unknown> = { hours_ahead: 24, hours_back: 0 };
const FORECAST = "forecast_";

const empty = (value: unknown) => value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length);

/** The settings without those that are empty or at their default, so the YAML stays as short as one written by hand. */
function tidy(data: Record<string, unknown>, defaults: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(Object.entries(data).filter(([key, value]) => !empty(value) && value !== defaults[key]));
}

/** The configuration as the forms' data, with the defaults in force shown. A dropdown's values are texts. */
export function formData(config: SensorChartCardConfig): Record<string, unknown> {
    // The configuration's own keys first, so a setting changed from its default is written after them.
    const data: Record<string, unknown> = { ...config, ...DEFAULTS, ...config };
    data.chart_rows = String(data.layout === "values" ? Math.max(1, Number(data.chart_rows)) : data.chart_rows);
    return data;
}

/** The forms' data as the configuration. */
export function configOf(data: Record<string, unknown>, entities: EntityConfig[]): SensorChartCardConfig {
    const config = tidy(data, DEFAULTS);
    if (config.chart_rows !== undefined) config.chart_rows = Number(config.chart_rows);
    // A limit just added has no value until one is typed.
    if (Array.isArray(config.limits)) {
        config.limits = (config.limits as LimitConfig[]).map((limit) => ({ ...limit, value: limit.value ?? 0 }));
    }
    // An empty title or unit in YAML means none, which is kept. One cleared in the form is unset.
    for (const key of ["title", "unit"]) if (data[key] === "") config[key] = "";
    return { ...config, entities } as unknown as SensorChartCardConfig;
}

/** The numbers in the list a line's forecast is read from, the one drawn by default first. */
function forecastValues({ entity, forecast }: EntityConfig, hass: HomeAssistant): string[] {
    return numberKeys(hass.states[forecast?.entity || entity]?.attributes[forecast?.attribute ?? ""]);
}

/** A line as its form's data: whether it has a forecast, and the forecast's settings beside the line's own. */
export function lineData(line: EntityConfig, values: string[] = []): Record<string, unknown> {
    const forecast = { ...line.forecast, ...FORECAST_DEFAULTS, value: values[0], ...line.forecast };
    return {
        ...line,
        ...ENTITY_DEFAULTS,
        ...line,
        forecast: !!line.forecast,
        ...(line.forecast ? Object.fromEntries(Object.entries(forecast).map(([key, value]) => [FORECAST + key, value])) : {}),
    };
}

/** The form's data as a line, its entity kept even while empty so a new line keeps its place. */
export function lineOf(data: Record<string, unknown>, values: string[] = []): EntityConfig {
    const isForecasts = ([key]: [string, unknown]) => key.startsWith(FORECAST);
    const entries = Object.entries(data);
    const forecast = Object.fromEntries(entries.filter(isForecasts).map(([key, value]) => [key.slice(FORECAST.length), value]));
    const line = Object.fromEntries(entries.filter((entry) => !isForecasts(entry)));
    line.forecast = data.forecast ? tidy(forecast, { ...FORECAST_DEFAULTS, value: values[0] }) : undefined;
    return { entity: "", ...tidy(line, ENTITY_DEFAULTS) };
}

@customElement("sensor-chart-card-editor")
export class SensorChartCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: SensorChartCardConfig = { type: "custom:sensor-chart-card", entities: [] };
    /** The line whose settings are open, one at a time. */
    @state() private open?: number;
    private typing = new Typing(this, () => this.send());

    public setConfig(config: SensorChartCardConfig): void {
        this.config = { ...config, entities: [...(config.entities ?? [])] };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const text = (key: string) => this.text(key);
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(topSchema(text))} ${this.entityList()} ${form(chartSchema(this.config, text))}
            <div class="editor-helper">${this.text("editor.limits_note")}</div>
            ${form(limitsSchema(this.config))}`;
    }

    private entityList(): TemplateResult {
        const entities = this.config.entities;
        const text = (key: string) => this.text(key);
        const row = (entity: EntityConfig, index: number): ItemRow => {
            const open = this.open === index;
            const values = forecastValues(entity, this.hass!);
            const state = this.hass!.states[entity.entity];
            const name = state && this.hass!.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]);
            return {
                icon: entity.forecast ? "mdi:chart-timeline-variant-shimmer" : "mdi:chart-line",
                title: entity.name || name || entity.entity || this.text("editor.entity_missing"),
                sub: entity.entity,
                open,
                toggle: () => (this.open = open ? undefined : index),
                tools: editorTools(
                    index,
                    entities.length,
                    { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
                    (by) => this.moveEntity(index, by),
                    () => this.removeEntity(index),
                ),
                form: () =>
                    html`<ha-form
                        .hass=${this.hass}
                        .data=${lineData(entity, values)}
                        .schema=${entitySchema(entity, values, text)}
                        .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                        .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name)}
                        @value-changed=${(event: CustomEvent<{ value: Record<string, unknown> }>) => {
                            event.stopPropagation();
                            this.setEntity(index, event.detail.value);
                        }}
                    ></ha-form>`,
            };
        };
        return editorList(
            entities.map(row),
            { heading: this.text("editor.entities"), none: this.text("editor.entities_none"), add: this.text("editor.entity_add") },
            () => {
                this.open = entities.length;
                this.commit({ ...this.config, entities: [...entities, { entity: "" }] });
            },
        );
    }

    private setEntity(index: number, data: Record<string, unknown>): void {
        const entities = [...this.config.entities];
        const before = entities[index]!;
        const line = lineOf(data, forecastValues(before, this.hass!));
        const list = ({ entity, forecast }: EntityConfig) => `${forecast?.entity || entity} ${forecast?.attribute}`;
        // A value picked from one list means nothing in another.
        if (line.forecast && list(line) !== list(before)) delete line.forecast.value;
        entities[index] = line;
        const typed = ["name", "factor", "forecast_factor", "forecast_hours_ahead", "forecast_hours_back"];
        this.commit({ ...this.config, entities }, typedOnly(lineData(line), lineData(before), typed));
    }

    private moveEntity(index: number, by: number): void {
        const entities = [...this.config.entities];
        const target = index + by;
        if (target < 0 || target >= entities.length) return;
        [entities[index], entities[target]] = [entities[target]!, entities[index]!];
        if (this.open === index) this.open = target;
        else if (this.open === target) this.open = index;
        this.commit({ ...this.config, entities });
    }

    private removeEntity(index: number): void {
        const entities = this.config.entities.filter((_, i) => i !== index);
        if (this.open === index) this.open = undefined;
        else if (this.open !== undefined && this.open > index) this.open -= 1;
        this.commit({ ...this.config, entities });
    }

    private valueChanged(event: CustomEvent<{ value: Record<string, unknown> }>): void {
        // The lines are edited in their own list.
        const config = configOf(event.detail.value, this.config.entities);
        const typed = ["title", "unit", "base_name", "hours_to_show", "decimals", ...SCALE_ENDS];
        this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, typed));
    }

    private commit(config: SensorChartCardConfig, typed = false): void {
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
    }

    static styles = [editorListStyle, editorHelperStyle];
}

declare global {
    interface HTMLElementTagNameMap {
        "sensor-chart-card-editor": SensorChartCardEditor;
    }
}
