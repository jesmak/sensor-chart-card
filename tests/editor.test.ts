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

    it("keeps a line's attribute with its hours, and the value only when it isn't the list's first", () => {
        const line = { entity: "sensor.wind", attribute: "hours", value: "gust", hours_back: 0, hours_ahead: 48, dashed: true };
        const values = ["speed", "gust"];
        expect(lineOf(lineData(line, values), values)).toEqual(line);
        expect(lineOf({ ...lineData(line, values), value: "speed" }, values)).not.toHaveProperty("value");
    });

    it("drops what only an attribute has when there is none", () => {
        const data = lineData({ entity: "sensor.wind", attribute: "hours", value: "gust", hours_back: 3, hours_ahead: 48 });
        expect(lineOf({ ...data, attribute: undefined })).toEqual({ entity: "sensor.wind" });
    });
});
