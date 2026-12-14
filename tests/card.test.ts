import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Point } from "../src/data";
import type { HomeAssistant } from "../src/hass";
import { SensorChartCard, path } from "../src/sensor-chart-card";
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
        ]) {
            expect(() => card({ type, entities, ...bad }), JSON.stringify(bad)).toThrow();
        }
    });
});

describe("the card's height", () => {
    it("follows the chart's rows, and the layout tab can't change it", () => {
        for (const [chart_rows, rows] of [
            [1, 3],
            [undefined, 4],
            [3, 5],
        ]) {
            expect(card({ type, entities, chart_rows }).getGridOptions()).toMatchObject({ rows, min_rows: rows, max_rows: rows });
        }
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
        const lines = [...entities, { entity: "sensor.dust", faint: true }, { entity: "sensor.later", attribute: "forecast" }];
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
