import { describe, expect, it } from "vitest";

import { configOf, entitySchema, formData, limitsSchema, lineData, lineOf, topSchema } from "../src/editor";

const type = "custom:sensor-chart-card";
const entities = [{ entity: "sensor.dust" }];

describe("the editor's fields", () => {
    const names = (schema: unknown[]) => schema.map((field) => (field as { name: string }).name);

    it("have a period's value only when the data isn't every reading", () => {
        const text = (key: string) => key;
        expect(names(entitySchema({ entity: "sensor.dust" }, [], false, text))).toContain("statistic");
        expect(names(entitySchema({ entity: "sensor.dust" }, [], true, text))).not.toContain("statistic");
    });

    it("have the name under the limits only when the limits colour the line", () => {
        const config = { type, entities, limits: [{ value: 20 }] };
        expect(names(limitsSchema(config))).not.toContain("base_name");
        expect(names(limitsSchema({ ...config, color_by_limits: true }))).toContain("base_name");
    });

    it("have the icon's colour only where a limit gives it one", () => {
        const config = { type, entities, limits: [{ value: 20 }], color_by_limits: true };
        const offered = (change: object) => names(topSchema({ ...config, ...change }, (key) => key)).includes("icon_color");
        expect(offered({})).toBe(true);
        for (const change of [
            { icon: "" },
            { color_by_limits: false },
            { limits: [] },
            { entities: [...entities, { entity: "sensor.pollen" }] },
        ]) {
            expect(offered(change), JSON.stringify(change)).toBe(false);
        }
    });
});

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

    it("shows the default icon, and keeps a cleared one as none", () => {
        const data = formData({ type, entities });
        expect(data.icon).toBe("mdi:chart-line");
        expect(configOf({ ...data, icon: undefined }, entities)).toEqual({ type, entities, icon: "" });
        expect(configOf(formData({ type, entities, icon: "" }), entities)).toEqual({ type, entities, icon: "" });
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
