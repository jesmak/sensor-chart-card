import { describe, expect, it } from "vitest";

import { configOf, formData, tidyEntity } from "../src/editor";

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

    it("gives a limit just added a value, so the card takes it", () => {
        expect(configOf({ type, limits: [{}] }, entities).limits).toEqual([{ value: 0 }]);
    });

    it("keeps a space as the title, and leaves out a cleared one", () => {
        expect(configOf({ type, title: " " }, entities).title).toBe(" ");
        expect(configOf({ type, title: undefined }, entities)).not.toHaveProperty("title");
    });

    it("leaves a line's defaults out, and keeps its entity while empty", () => {
        expect(tidyEntity({ entity: "", statistic: "mean", factor: 1, faint: false, name: "" })).toEqual({ entity: "" });
        expect(tidyEntity({ entity: "sensor.dust", statistic: "max", factor: 0.1 })).toEqual({
            entity: "sensor.dust",
            statistic: "max",
            factor: 0.1,
        });
    });
});
