import { describe, expect, it } from "vitest";

import { configOf, formData, lineData, lineOf } from "../src/editor";

const type = "custom:sensor-chart-card";
const entities = [{ entity: "sensor.dust" }];

describe("the editor's data", () => {
    it("comes back as the same configuration, with no defaults written out", () => {
        const plain = { type, entities };
        expect(configOf(formData(plain), entities)).toEqual(plain);
        const full = {
            type,
            entities,
            layout: "names" as const,
            chart_rows: 3,
            hard_max: 150,
            soft_min: 0,
            limits: [{ value: 20 }],
            chart_height: 154,
        };
        expect(configOf(formData(full), entities)).toEqual(full);
    });

    it("keeps half a row for the chart, except in the values layout, which has no room for it", () => {
        const low = { type, entities, chart_rows: 0.5 };
        expect(configOf(formData(low), entities)).toEqual(low);
        expect(configOf(formData({ ...low, layout: "values" }), entities)).toEqual({ ...low, layout: "values", chart_rows: 1 });
    });

    it("gives a limit just added a value, so the card takes it", () => {
        expect(configOf({ type, limits: [{}] }, entities).limits).toEqual([{ value: 0 }]);
    });

    it("keeps a space as the title, and leaves out a cleared one", () => {
        expect(configOf({ type, title: " " }, entities).title).toBe(" ");
        expect(configOf({ type, title: undefined }, entities)).not.toHaveProperty("title");
    });

    it("leaves a line's defaults out, and keeps its entity while empty", () => {
        expect(lineOf({ entity: "", statistic: "mean", factor: 1, faint: false, name: "" })).toEqual({ entity: "" });
        expect(lineOf({ entity: "sensor.dust", statistic: "max", factor: 0.1 })).toEqual({
            entity: "sensor.dust",
            statistic: "max",
            factor: 0.1,
        });
    });

    it("takes a line's forecast apart for the form and puts it back, without the defaults", () => {
        const forecast = { entity: "sensor.later", attribute: "hours", value: "gust", hours_back: 3 };
        const line = { entity: "sensor.wind", forecast, name: "Wind" };
        const data = lineData(line, ["speed", "gust"]);
        expect(data).toMatchObject({ forecast: true, forecast_attribute: "hours", forecast_hours_ahead: 24, forecast_value: "gust" });
        expect(lineOf(data, ["speed", "gust"])).toEqual(line);
        expect(lineOf({ ...data, forecast_value: "speed" }, ["speed", "gust"]).forecast).not.toHaveProperty("value");
    });

    it("keeps a forecast just turned on, and drops all of one turned off", () => {
        expect(lineOf({ ...lineData({ entity: "sensor.wind" }), forecast: true })).toEqual({ entity: "sensor.wind", forecast: {} });
        const on = lineData({ entity: "sensor.wind", forecast: { attribute: "hours" } });
        expect(lineOf({ ...on, forecast: false })).toEqual({ entity: "sensor.wind" });
    });
});
