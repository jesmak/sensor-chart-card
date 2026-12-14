import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Point } from "../src/data";
import type { HomeAssistant } from "../src/hass";
import { SensorChartCard, path, pixels } from "../src/sensor-chart-card";
import type { SensorChartCardConfig } from "../src/types";

const type = "custom:sensor-chart-card";
const entities = [{ entity: "sensor.dust" }];

const card = (config: unknown) => {
    const element = document.createElement("sensor-chart-card") as SensorChartCard;
    element.setConfig(config as SensorChartCardConfig);
    return element;
};

afterEach(() => document.body.replaceChildren());

describe("setConfig", () => {
    it("takes a line whose sensor is still to be picked, as the editor adds one", () => {
        expect(() => card({ type, entities: [{ entity: "" }] })).not.toThrow();
    });

    it("refuses no lines, and settings that aren't what they should be", () => {
        for (const bad of [
            { entities: [] },
            { entities: [{}] },
            { entities: [{ entity: "sensor.dust", factor: 0 }] },
            { limits: [{ name: "High" }] },
            { soft_min: 10, soft_max: 5 },
            { hard_max: "150" },
            { chart_rows: 4 },
            { hours_to_show: 0 },
            { layout: "lines" },
            { period: "week" },
            { entities: [{ entity: "sensor.dust", forecast: true }] },
            { entities: [{ entity: "sensor.dust", forecast: { hours_back: -1 } }] },
        ]) {
            expect(() => card({ type, entities, ...bad }), JSON.stringify(bad)).toThrow();
        }
    });
});

describe("the card's height", () => {
    it("follows the chart's rows, and the layout tab can't change it", () => {
        for (const [chart_rows, rows] of [
            [0.5, 2],
            [1, 3],
            [undefined, 4],
            [3, 5],
        ]) {
            expect(card({ type, entities, chart_rows }).getGridOptions()).toMatchObject({ rows, min_rows: rows, max_rows: rows });
        }
    });

    it("gives the values layout a row at the least, as its values leave no room for half of one", () => {
        expect(card({ type, entities, layout: "values", chart_rows: 0.5 }).getGridOptions()).toMatchObject({ rows: 3 });
    });

    it("takes whole rows in a sections view for a chart height in pixels, and what its parts need elsewhere", () => {
        const kiosk = card({ type, entities, chart_height: 154 });
        expect(kiosk.getCardSize()).toBe((32 + 32 + 8 + 154 + 18 - 1) / 50);
        kiosk.layout = "grid";
        expect(kiosk.getGridOptions()).toMatchObject({ rows: 4 });
    });
});

describe("fetching", () => {
    const hass = (callWS: unknown) =>
        ({ states: { "sensor.dust": { entity_id: "sensor.dust", state: "4", attributes: {} } }, language: "en", callWS }) as HomeAssistant;

    const shown = async (config: object, callWS: unknown) => {
        const element = card({ type, entities, ...config });
        element.hass = hass(callWS);
        document.body.append(element);
        await element.updateComplete;
        await vi.waitFor(() => expect(element.shadowRoot!.textContent).not.toContain("Loading"));
        return element;
    };

    it("asks the statistics for a day, and the raw history only for a sensor that has none", async () => {
        const callWS = vi.fn(async (message: Record<string, unknown>) =>
            message.type === "recorder/statistics_during_period" ? {} : { "sensor.dust": [{ s: "4", lu: Date.now() / 1000 - 60 }] },
        );
        await shown({}, callWS);
        expect(callWS.mock.calls.map(([message]) => message.type)).toEqual([
            "recorder/statistics_during_period",
            "history/history_during_period",
        ]);
        expect(callWS.mock.calls[0]![0]).toMatchObject({ period: "5minute", statistic_ids: ["sensor.dust"] });
    });

    it("asks one sensor drawn twice only once, and nothing for a forecast", async () => {
        const callWS = vi.fn(async () => ({ "sensor.dust": [{ start: Date.now() - 600_000, mean: 4 }] }));
        const lines = [
            ...entities,
            { entity: "sensor.dust", faint: true },
            { entity: "sensor.dust", forecast: { entity: "sensor.later" } },
        ];
        await shown({ entities: lines }, callWS);
        expect(callWS).toHaveBeenCalledTimes(1);
        expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ statistic_ids: ["sensor.dust"] }));
    });

    it("says there is no data when the recorder fails, rather than loading forever", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const element = await shown({}, vi.fn().mockRejectedValue(new Error("starting")));
        expect(element.shadowRoot!.textContent).toContain("No data");
    });
});

describe("fetching again", () => {
    const failing = () => Promise.reject(new Error("starting"));
    const working = async () => ({ "sensor.dust": [{ start: Date.now() - 600_000, mean: 4 }] });
    const minutes = (count: number) => vi.advanceTimersByTimeAsync(count * 60_000);
    let element: ReturnType<typeof card>;

    const shown = async (config: object, callWS: unknown) => {
        element = card({ type, entities, ...config });
        element.hass = { states: {}, language: "en", callWS } as unknown as HomeAssistant;
        document.body.append(element);
        await vi.advanceTimersByTimeAsync(10);
    };

    beforeEach(() => {
        vi.useFakeTimers();
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
    });
    afterEach(() => {
        element.remove();
        vi.useRealTimers();
    });

    it("is every 5 minutes, and every 30 for daily values", async () => {
        for (const [config, every] of [
            [{}, 5],
            [{ period: "day" }, 30],
        ] as const) {
            const callWS = vi.fn(working);
            await shown(config, callWS);
            await minutes(every - 1);
            expect(callWS).toHaveBeenCalledTimes(1);
            await minutes(1);
            expect(callWS).toHaveBeenCalledTimes(2);
            element.remove();
        }
    });

    it("is a minute after a failure, and the failure goes away", async () => {
        const callWS = vi.fn<() => Promise<unknown>>(working).mockImplementationOnce(failing);
        await shown({}, callWS);
        expect(element.shadowRoot!.textContent).toContain("No data");
        await minutes(1);
        expect(callWS).toHaveBeenCalledTimes(2);
        expect((element as unknown as { failed: boolean }).failed).toBe(false);
    });

    it("is at once when the card is shown again after a long time, and not after a short one", async () => {
        const callWS = vi.fn(working);
        await shown({}, callWS);
        for (const [away, calls] of [
            [2, 1],
            [20, 2],
        ] as const) {
            element.remove();
            await minutes(away);
            document.body.append(element);
            await vi.advanceTimersByTimeAsync(10);
            expect(callWS).toHaveBeenCalledTimes(calls);
        }
    });
});

describe("the popup", () => {
    it("reserves the width of each number of digits, sign and limit the line has", async () => {
        const now = Date.now();
        const values = [6, 6.4, 12, 9158, -3, 40];
        const callWS = async () => ({ "sensor.dust": values.map((mean, i) => ({ start: now - (values.length - i) * 300_000, mean })) });
        const element = card({ type, entities, unit: "ms", decimals: 1, color_by_limits: true, limits: [{ value: 30, name: "High" }] });
        element.hass = { states: {}, language: "en", callWS } as unknown as HomeAssistant;
        document.body.append(element);
        await vi.waitFor(() => expect(element.shadowRoot!.textContent).not.toContain("Loading"));
        (element as unknown as { hover: number }).hover = now - 450_000;
        await element.updateComplete;
        const reserved = [...element.shadowRoot!.querySelectorAll(".widest div b")].map((value) => value.textContent);
        expect(reserved).toEqual(["6.0 ms", "12.0 ms", "9,158.0 ms · High", "-3.0 ms", "40.0 ms · High"]);
        element.remove();
    });
});

describe("the line under the title", () => {
    it("counts the reading now in today's highest, as the statistics come behind it", async () => {
        const callWS = async () => ({ "sensor.dust": [{ start: new Date().setHours(0, 0, 0, 0), max: 8.2 }] });
        const lines = [{ entity: "sensor.dust", statistic: "max" }];
        const limits = [{ value: 20, name: "Fair" }];
        const element = card({ type, entities: lines, period: "day", color_by_limits: true, base_name: "Good", limits });
        element.hass = { states: { "sensor.dust": { state: "9", attributes: {} } }, language: "en", callWS } as unknown as HomeAssistant;
        document.body.append(element);
        await vi.waitFor(() => expect(element.shadowRoot!.querySelector(".sub")!.textContent).toContain("at most 9 today"));
    });
});

describe("path", () => {
    it("lifts the pen at a break, and draws a point on its own as a dot", () => {
        const same = (value: number) => value;
        expect(
            path(
                [
                    [0, 1],
                    [1, 2],
                    [2, null],
                    [3, 4],
                    [4, null],
                ],
                same,
                same,
            ),
        ).toBe("M0.0 1.0L1.0 2.0M3.0 4.0h0.01");
    });

    it("holds a raw reading level until the next one or a break", () => {
        const points: Point[] = [
            [0, 1],
            [5, 2],
            [8, null],
            [9, 4],
        ];
        const same = (value: number) => value;
        expect(path(points, same, same, true)).toBe("M0.0 1.0H5.0L5.0 2.0H8.0M9.0 4.0h0.01");
    });
});

describe("pixels", () => {
    const points: Point[] = [
        [0, 1],
        [5, 2],
        [8, null],
        [9, 4],
    ];
    const same = (value: number) => value;

    it("has a corner where a held reading ends, at a break too, and none after one", () => {
        expect(pixels(points, same, same, true)).toEqual([[0, 1], [5, 1], [5, 2], [8, 2], null, [9, 4]]);
    });

    it("goes straight from point to point when the readings aren't held", () => {
        expect(pixels(points, same, same, false)).toEqual([[0, 1], [5, 2], null, [9, 4]]);
    });
});

describe("a forecast", () => {
    const HOUR = 3_600_000;
    const now = Date.now();
    const list = [-5, -2, 1, 30, 60].map((hours) => ({ time: new Date(now + hours * HOUR).toISOString(), price: hours + 10, low: hours }));
    const state = (attributes: object) => ({ state: "40", attributes });
    const later = { entity: "sensor.later", attribute: "hours" };

    interface Drawn {
        name: string;
        points: Point[];
    }

    /** The drawn lines of the sensors given, whose measured lines end at 4 ten minutes ago. */
    const drawn = async (lines: object[], own: object = {}) => {
        const element = card({ type, entities: lines.map((line) => ({ entity: "sensor.dust", name: "Dust", factor: 0.1, ...line })) });
        element.hass = {
            states: { "sensor.dust": state(own), "sensor.later": state({ hours: list }) },
            language: "en",
            callWS: async () => ({ "sensor.dust": [{ start: now - 750_000, mean: 40 }] }),
        } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        await vi.waitFor(() => expect(element.shadowRoot!.textContent).not.toContain("Loading"));
        const inside = element as unknown as {
            lines(): Drawn[];
            at(time: number, lines: Drawn[]): { line: Drawn }[];
            span: [number, number];
            now: number;
        };
        const made = inside.lines();
        return {
            names: made.map(({ name }) => name),
            values: made[1]?.points.map(([, value]) => value),
            ahead: (inside.span[1] - inside.now) / HOUR,
            /** The lines the popup has a value for at a time. */
            at: (time: number) => inside.at(time, made).map(({ line }) => line.name),
        };
    };

    it("goes on from the measured line for a day, or for as long as it is set to", async () => {
        expect(await drawn([{ forecast: later }])).toMatchObject({ values: [4, 11], ahead: 24 });
        expect(await drawn([{ forecast: { ...later, hours_ahead: 48 } }])).toMatchObject({ values: [4, 11, 40], ahead: 48 });
    });

    it("is drawn over the measured line as far back as it is set to", async () => {
        expect((await drawn([{ forecast: { ...later, hours_back: 3 } }])).values).toEqual([8, 11]);
    });

    it("has only its own points in the popup, not the measured one it starts from", async () => {
        expect((await drawn([{ forecast: later }])).at(now - HOUR / 6)).toEqual(["Dust"]);
        expect((await drawn([{ forecast: { ...later, hours_back: 3 } }])).at(now - 2 * HOUR)).toEqual(["Forecast"]);
    });

    it("draws the number that is picked", async () => {
        expect((await drawn([{ forecast: { ...later, value: "low" } }])).values).toEqual([4, 1]);
    });

    it("is named by its line when there are several, and the longest sets how far the chart reaches", async () => {
        const both = await drawn([{ forecast: { ...later, hours_ahead: 48 } }, { name: "Pollen", forecast: later }]);
        expect(both).toMatchObject({ names: ["Dust", "Dust, forecast", "Pollen", "Pollen, forecast"], ahead: 48 });
    });

    it("is read from the line's own sensor with the line's factor when it has no entity of its own", async () => {
        expect((await drawn([{ forecast: { attribute: "hours" } }], { hours: list })).values).toEqual([4, 1.1]);
        expect((await drawn([{ forecast: { attribute: "hours", factor: 1 } }], { hours: list })).values).toEqual([4, 11]);
    });

    it("is not drawn, and takes no room, before its attribute is picked", async () => {
        expect(await drawn([{ forecast: {} }])).toMatchObject({ names: ["Dust"], ahead: 0 });
    });
});
