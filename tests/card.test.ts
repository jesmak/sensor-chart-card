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

/** Waits for the card's first answer from the recorder to be drawn. */
async function fetched(element: SensorChartCard): Promise<void> {
    await element.updateComplete;
    await vi.waitFor(() => expect((element as unknown as { fetching: boolean }).fetching).toBe(false));
    await element.updateComplete;
}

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
            { icon_color: "yes" },
            { icon: 5 },
            { entities: [{ entity: "sensor.dust", attribute: "hours", hours_back: -1 }] },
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

    it("has the same rows at every width, though a narrow card's padding is smaller", () => {
        // 162 px needs a fifth row with the wide padding, and would fit in four with the narrow one.
        const kiosk = card({ type, entities, chart_height: 162 });
        for (const layout of [undefined, "grid"]) {
            for (const narrow of [false, true]) {
                Object.assign(kiosk, { layout, narrow });
                expect(kiosk.getGridOptions()).toMatchObject({ rows: 5 });
            }
        }
    });

    it("needs a section's whole width for four readings, whether or not they are of as many sensors", () => {
        const least = (lines: object[]) => card({ type, layout: "values", entities: lines }).getGridOptions().min_columns;
        const two = [...entities, { entity: "sensor.pollen" }];
        expect(least([...two, { entity: "sensor.dust", statistic: "max" }])).toBe(9);
        expect(least([...two, ...two.map((line) => ({ ...line, statistic: "max" }))])).toBe(12);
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
        await fetched(element);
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

    it("asks one sensor drawn twice only once, and nothing for an attribute", async () => {
        const callWS = vi.fn(async () => ({ "sensor.dust": [{ start: Date.now() - 600_000, mean: 4 }] }));
        const lines = [...entities, { entity: "sensor.dust", faint: true }, { entity: "sensor.later", attribute: "hours" }];
        await shown({ entities: lines }, callWS);
        expect(callWS).toHaveBeenCalledTimes(1);
        expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ statistic_ids: ["sensor.dust"] }));
    });

    it("draws a line from an attribute without fetching it, and keeps the measured sensor's reading beside the title", async () => {
        const callWS = vi.fn(async () => ({ "sensor.dust": [{ start: Date.now() - 600_000, mean: 4 }] }));
        const element = card({ type, entities: [...entities, { entity: "sensor.normal", attribute: "normal", dashed: true }] });
        const day = 24 * 3600_000;
        const normal = [-2, -1, 0, 1].map((days) => ({ time: new Date(Date.now() + days * day).toISOString(), value: 7 }));
        const { states, ...rest } = hass(callWS);
        element.hass = {
            ...rest,
            states: { ...states, "sensor.normal": { entity_id: "sensor.normal", state: "7", attributes: { normal } } },
        } as unknown as HomeAssistant;
        document.body.append(element);
        await fetched(element);
        expect(callWS).toHaveBeenCalledTimes(1);
        expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ statistic_ids: ["sensor.dust"] }));
        expect(element.shadowRoot!.querySelector(".main")!.textContent).toContain("4");
    });

    it("says what is wrong, rather than loading forever or claiming that there is no data", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const message = (element: SensorChartCard) => element.shadowRoot!.querySelector(".look-message-words")!.textContent;
        expect(message(await shown({}, vi.fn().mockRejectedValue(new Error("starting"))))).toContain("Couldn't get the data");
        expect(message(await shown({}, async () => ({})))).toBe("No data from this time");
        expect(message(await shown({ entities: [{ entity: "sensor.gone" }] }, async () => ({})))).toBe("Entity not found");
        expect(message(await shown({ entities: [{ entity: "" }] }, async () => ({})))).toBe("Add the sensors in the card's settings");
    });

    it("leaves only the icon and the title over a problem, and keeps the card's height", async () => {
        const element = await shown({ entities: [{ entity: "sensor.gone" }], title: "Air" }, async () => ({}));
        const root = element.shadowRoot!;
        expect(root.querySelector(".look-title")!.textContent).toBe("Air");
        expect(root.querySelector(".main, .look-plot")).toBeNull();
        expect(root.querySelector(".look-ids")!.textContent).toContain("sensor.gone");
        expect(root.querySelector("ha-card")!.getAttribute("style")).toBe("height: 248px");
    });

    it("has the IDs of the sensors that are missing among others only behind the header's info button", async () => {
        const lines = [...entities, { entity: "sensor.gone" }, { entity: "sensor.gone", statistic: "max" }, { entity: "sensor.lost" }];
        const root = (await shown({ entities: lines, layout: "values" }, async () => ({}))).shadowRoot!;
        const ids = root.querySelector(".look-ids")!;
        expect([...ids.children].map((id) => id.textContent)).toEqual(["sensor.gone", "sensor.lost"]);
        ids.remove();
        expect(root.textContent).not.toContain("sensor.gone");
    });
});

describe("fetching again", () => {
    const failing = () => Promise.reject(new Error("starting"));
    const working = async () => ({ "sensor.dust": [{ start: Date.now() - 600_000, mean: 4 }] });
    const minutes = (count: number) => vi.advanceTimersByTimeAsync(count * 60_000);
    let element: ReturnType<typeof card>;

    const shown = async (config: object, callWS: unknown) => {
        element = card({ type, entities, ...config });
        element.hass = {
            states: { "sensor.dust": { state: "4", attributes: {} } },
            language: "en",
            callWS,
        } as unknown as HomeAssistant;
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

    it("moves now on every minute, and fetches a new day's column when the day starts", async () => {
        vi.setSystemTime(new Date(2026, 11, 17, 23, 58));
        const callWS = vi.fn(working);
        await shown({ period: "day" }, callWS);
        const inside = element as unknown as { now: number; span: [number, number] };
        const end = inside.span[1];
        await minutes(1);
        expect(Date.now() - inside.now).toBeLessThan(1000);
        expect(callWS).toHaveBeenCalledTimes(1);
        await minutes(2);
        expect(callWS).toHaveBeenCalledTimes(2);
        expect(inside.span[1]).toBe(end + 24 * 60 * 60_000);
    });

    it("holds the raw reading until the now that moves on between the fetches, so the popup has it there", async () => {
        const callWS = vi.fn(async (message: { type: string }) =>
            message.type === "history/history_during_period" ? { "sensor.dust": [{ s: "4", lu: (Date.now() - 20 * 60_000) / 1000 }] } : {},
        );
        await shown({ hours_to_show: 1 }, callWS);
        await minutes(3);
        expect(callWS).toHaveBeenCalledTimes(1);
        const inside = element as unknown as {
            now: number;
            lines(): Array<{ points: Point[] }>;
            at(time: number, lines: unknown[]): unknown[];
        };
        const lines = inside.lines();
        expect(Date.now() - inside.now).toBeLessThan(1000);
        expect(lines[0]!.points.at(-1)).toEqual([inside.now, 4]);
        expect(inside.at(Date.now() - 30_000, lines)).toHaveLength(1);
    });

    it("is a minute after a failure, and the failure goes away", async () => {
        const callWS = vi.fn<() => Promise<unknown>>(working).mockImplementationOnce(failing);
        await shown({}, callWS);
        expect(element.shadowRoot!.textContent).toContain("Couldn't get the data");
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
        element.hass = {
            states: { "sensor.dust": { entity_id: "sensor.dust", state: "4", attributes: {} } },
            language: "en",
            callWS,
        } as unknown as HomeAssistant;
        document.body.append(element);
        await fetched(element);
        (element as unknown as { hover: number }).hover = now - 450_000;
        await element.updateComplete;
        const reserved = () => [...element.shadowRoot!.querySelectorAll(".widest div b")].map((value) => value.textContent);
        expect(reserved()).toEqual(["6.0 ms", "12.0 ms", "9,158.0 ms · High", "-3.0 ms", "40.0 ms · High"]);
        // Made again in a new language, though the pointer hasn't moved.
        element.hass = { ...element.hass, language: "de" } as HomeAssistant;
        await element.updateComplete;
        expect(reserved()).toEqual(["6,0 ms", "12,0 ms", "9.158,0 ms · High", "-3,0 ms", "40,0 ms · High"]);
        element.remove();
    });

    it("works the widest values out again for new settings, points or now, and not as the pointer moves", async () => {
        const now = Date.now();
        const config = { type, entities, unit: "ms" };
        const element = card(config);
        element.hass = {
            states: { "sensor.dust": { entity_id: "sensor.dust", state: "4", attributes: {} } },
            language: "en",
            callWS: async () => ({ "sensor.dust": [{ start: now - 600_000, mean: 4 }] }),
        } as unknown as HomeAssistant;
        document.body.append(element);
        await fetched(element);
        const inside = element as unknown as { hover: number; now: number; rows: Map<string, unknown>; widest(): unknown };
        inside.hover = now - 600_000;
        await element.updateComplete;
        const widest = vi.spyOn(inside, "widest");
        const madeAfter = async (change: () => void) => {
            widest.mockClear();
            change();
            await element.updateComplete;
            return widest.mock.calls.length > 0;
        };
        expect(await madeAfter(() => (inside.hover = now - 300_000))).toBe(false);
        expect(await madeAfter(() => (inside.now = now + 60_000))).toBe(true);
        expect(await madeAfter(() => (inside.rows = new Map(inside.rows)))).toBe(true);
        expect(await madeAfter(() => element.setConfig({ ...config, unit: "s" }))).toBe(true);
        element.remove();
    });
});

describe("the keyboard", () => {
    it("goes from point to point, starting from the latest, and stops at the ends", async () => {
        const now = Date.now();
        const callWS = async () => ({ "sensor.dust": [5, 6, 7].map((mean, i) => ({ start: now - (3 - i) * 300_000, mean })) });
        const element = card({ type, entities, unit: "µg" });
        element.hass = { states: { "sensor.dust": { state: "7", attributes: {} } }, language: "en", callWS } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        await fetched(element);
        const plot = element.shadowRoot!.querySelector(".look-plot")!;
        const press = async (key: string) => {
            plot.dispatchEvent(new KeyboardEvent("keydown", { key }));
            await element.updateComplete;
            return plot.getAttribute("aria-label")!.match(/(\S+) µg$/)![1];
        };
        expect(await press("ArrowLeft")).toBe("7");
        expect(await press("ArrowLeft")).toBe("6");
        expect(await press("Home")).toBe("5");
        expect(await press("ArrowLeft")).toBe("5");
        expect(await press("ArrowRight")).toBe("6");
        expect(await press("End")).toBe("7");
        plot.dispatchEvent(new FocusEvent("blur"));
        await element.updateComplete;
        expect(element.shadowRoot!.querySelector(".look-tip")).toBeNull();
    });
});

describe("the title", () => {
    const header = async (config: object) => {
        const element = card({ type, entities, ...config });
        const states = Object.fromEntries(
            ["sensor.dust", "sensor.pollen"].map((id) => [id, { state: "4", attributes: { friendly_name: id } }]),
        );
        element.hass = { states, language: "en", callWS: async () => ({}) } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        const title = element.shadowRoot!.querySelector(".look-title")?.textContent;
        return { title, rows: element.getGridOptions().rows };
    };
    const two = [...entities, { entity: "sensor.pollen" }];

    it("is the sensor's name unless one is set, a number included, and none when it is empty", async () => {
        expect((await header({})).title).toBe("sensor.dust");
        expect((await header({ entities: two })).title).toBe("Sensors");
        expect((await header({ title: "Air" })).title).toBe("Air");
        expect((await header({ title: 2024 })).title).toBe("2024");
        for (const title of ["", " "]) expect((await header({ title })).title).toBe("");
    });

    it("takes its row with it when there is nothing else in it, and the card is that much lower", async () => {
        const none = { entities: two, title: " ", icon: "", chart_height: 162 };
        expect(await header(none)).toEqual({ title: undefined, rows: 4 });
        expect(await header({ ...none, icon: "mdi:blur" })).toEqual({ title: "", rows: 5 });
    });
});

describe("the time zone", () => {
    afterEach(() => void vi.useRealTimers());

    it("is the profile's, except that a chart of daily values has Home Assistant's own days", async () => {
        const spoken = async (config: object, time_zone: string) => {
            const start = Date.parse("2026-12-14T15:00:00Z");
            const element = card({ type, entities, ...config });
            element.hass = {
                states: { "sensor.dust": { state: "4", attributes: {} } },
                language: "en",
                locale: { language: "en", time_zone, time_format: "24" },
                config: { time_zone: "Asia/Tokyo" },
                callWS: async () => ({ "sensor.dust": [{ start, mean: 4 }] }),
            } as unknown as HomeAssistant;
            document.body.append(element);
            await element.updateComplete;
            await fetched(element);
            Object.assign(element, { hover: start });
            await element.updateComplete;
            return element.shadowRoot!.querySelector(".look-plot")!.getAttribute("aria-label");
        };
        vi.useFakeTimers({ now: Date.parse("2026-12-15T05:00:00Z"), toFake: ["Date"] });
        expect(await spoken({}, "local")).toContain("Mon, 12/14, 17:");
        expect(await spoken({}, "server")).toContain("Tue, 12/15, 00:");
        expect(await spoken({ hours_to_show: 720 }, "local")).toMatch(/^Tue, 12\/15,/);
    });
});

describe("the legend", () => {
    it("has the unit on its last value only, and follows a changed number format", async () => {
        const element = card({ type, entities: [...entities, { entity: "sensor.pollen" }], unit: "µg", decimals: 1 });
        const state = (value: string) => ({ state: value, attributes: {} });
        const hass = {
            states: { "sensor.dust": state("4"), "sensor.pollen": state("6") },
            language: "en",
            locale: { language: "en", number_format: "language" },
            callWS: async () => {
                const rows = [{ start: Date.now() - 600_000, mean: 5 }];
                return { "sensor.dust": rows, "sensor.pollen": rows };
            },
        };
        element.hass = hass as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        await fetched(element);
        Object.assign(element, { plotWidth: 400, plotHeight: 100 });
        await element.updateComplete;
        const values = () => [...element.shadowRoot!.querySelectorAll(".look-legend b")].map((value) => value.textContent);
        expect(values()).toEqual(["4.0", "6.0 µg"]);
        element.hass = { ...hass, locale: { language: "en", number_format: "decimal_comma" } } as unknown as HomeAssistant;
        await element.updateComplete;
        expect(values()).toEqual(["4,0", "6,0 µg"]);
    });
});

describe("the icon", () => {
    const drawn = async (config: object) => {
        const element = card({ type, entities, ...config });
        const now = Date.now();
        element.hass = {
            states: { "sensor.dust": { entity_id: "sensor.dust", state: "4", attributes: {} } },
            language: "en",
            callWS: async () => ({ "sensor.dust": [4, 5].map((mean, i) => ({ start: now - (2 - i) * 300_000, mean })) }),
        } as unknown as HomeAssistant;
        document.body.append(element);
        await fetched(element);
        Object.assign(element, { plotWidth: 400, plotHeight: 100 });
        await element.updateComplete;
        return element.shadowRoot!;
    };

    it("is the card's own when none is set, and none when it is blank", async () => {
        expect((await drawn({})).querySelector(".look-disc ha-icon")!.getAttribute("icon")).toBe("mdi:chart-line");
        for (const icon of ["", " "]) expect((await drawn({ icon })).querySelector(".look-disc")).toBeNull();
    });

    it("leaves the limits' colours off the line too when there are no limits", async () => {
        const stroke = async (limits: object[]) =>
            (await drawn({ color_by_limits: true, limits })).querySelector("path.line")!.getAttribute("stroke");
        expect(await stroke([{ value: 3 }])).toBe("url(#by-limits)");
        expect(await stroke([])).toMatch(/^#/);
    });

    it("is in the colour of the limit the reading is over, when the limits colour the line", async () => {
        const color = async (config: object) => {
            const limits = [{ value: 3, color: "#123456" }];
            const element = card({ type, entities, icon: "mdi:blur", limits, ...config });
            element.hass = {
                states: { "sensor.dust": { state: "4", attributes: {} } },
                language: "en",
                callWS: async () => ({}),
            } as unknown as HomeAssistant;
            document.body.append(element);
            await element.updateComplete;
            return element.shadowRoot!.querySelector(".look-header")!.getAttribute("style") ?? "";
        };
        expect(await color({ color_by_limits: true })).toMatch(/--level: #123456; --look-state: /);
        expect(await color({})).toBe("");
        expect(await color({ color_by_limits: true, icon_color: false })).toBe("--level: #123456");
        expect(await color({ color_by_limits: true, limits: [] })).toBe("");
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

describe("a line from an attribute", () => {
    const HOUR = 3_600_000;
    const now = Date.now();
    const list = [-5, -2, 1, 30, 60].map((hours) => ({
        time: new Date(now + hours * HOUR).toISOString(),
        price: hours + 10,
        low: hours - 100,
    }));
    const state = (attributes: object) => ({ state: "40", attributes });
    const later = { entity: "sensor.later", attribute: "hours", name: "Later", factor: 1 };

    interface Drawn {
        name: string;
        points: Point[];
    }

    /** The drawn lines of the sensors given, whose measured lines end at 4 ten minutes ago. */
    const drawn = async (...lines: object[]) => {
        const element = card({ type, entities: [{ entity: "sensor.dust", name: "Dust", factor: 0.1 }, ...lines] });
        element.hass = {
            states: { "sensor.dust": state({}), "sensor.later": state({ hours: list }) },
            language: "en",
            callWS: async () => ({ "sensor.dust": [{ start: now - 750_000, mean: 40 }] }),
        } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        await fetched(element);
        const inside = element as unknown as {
            lines(): Drawn[];
            at(time: number, lines: Drawn[]): { line: Drawn }[];
            point(event: object, lines: Drawn[]): void;
            span: [number, number];
            now: number;
            hover?: number;
        };
        const made = inside.lines();
        return {
            names: made.map(({ name }) => name),
            /** The time the pointer's line stands at, when the pointer is at another. */
            pointed: (time: number) => {
                const [start, end] = inside.span;
                const currentTarget = { getBoundingClientRect: () => ({ left: 0, width: 1 }) };
                inside.point({ currentTarget, clientX: (time - start) / (end - start) }, made);
                return inside.hover;
            },
            /** When the measured line's reading is from. */
            measured: made[0]!.points[0]![0],
            values: made[1]?.points.map(([, value]) => value),
            ahead: (inside.span[1] - inside.now) / HOUR,
            /** The lines the popup has a value for at a time. */
            at: (time: number) => inside.at(time, made).map(({ line }) => line.name),
        };
    };

    const at = (hours: number) => hours + 10;

    it("goes past now for as long as it is set to, and the chart with the one that goes the furthest", async () => {
        const one = await drawn({ ...later, hours_back: 0, hours_ahead: 20 }, { ...later, hours_ahead: 48 });
        expect(one.ahead).toBe(48);
        expect(one.values!.map((value) => Math.round(value!))).toEqual([at(0), at(1), at(20)]);
    });

    it("is drawn for the time the chart has when it isn't told, and doesn't make the chart longer", async () => {
        const all = await drawn(later);
        expect(all.ahead).toBe(0);
        expect(all.values!.map((value) => Math.round(value!))).toEqual([at(-5), at(-2), at(0)]);
    });

    it("has a value in the popup at any time it is drawn for", async () => {
        const { at: named } = await drawn({ ...later, hours_back: 3, hours_ahead: 48 });
        expect(named(now - 2.5 * HOUR)).toEqual(["Later"]);
        expect(named(now + 20 * HOUR)).toEqual(["Later"]);
        expect(named(now - 4 * HOUR)).toEqual([]);
    });

    it("names the line with the highest value still ahead by its own name", async () => {
        const low = { ...later, name: "Low", value: "low", hours_ahead: 48 };
        const element = card({ type, entities: [low, { ...later, name: "Price", hours_ahead: 48 }] });
        element.hass = { states: { "sensor.later": state({ hours: list }) }, language: "en" } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        expect(element.shadowRoot!.textContent).toMatch(/Price at most 58 /);
    });

    it("leaves the pointer's line to the measured points where there are some", async () => {
        const { pointed, measured } = await drawn({ ...later, hours_ahead: 48 });
        expect(pointed(measured - 60_000)).toBe(measured);
        expect(pointed(now + 20 * HOUR)).toBeCloseTo(now + 20 * HOUR, -3);
    });

    it("has its value above the chart only when nothing measured is drawn", async () => {
        const named = async (...lines: object[]) => {
            const element = card({ type, layout: "values", entities: lines });
            element.hass = {
                states: {
                    "sensor.dust": state({}),
                    "sensor.pollen": state({}),
                    "sensor.later": state({ hours: list }),
                    "sensor.also": state({}),
                },
                language: "en",
                callWS: async () => ({}),
            } as unknown as HomeAssistant;
            document.body.append(element);
            await element.updateComplete;
            return [...element.shadowRoot!.querySelectorAll(".readings .name")].map((name) => name.textContent!.trim());
        };
        const also = { entity: "sensor.also", attribute: "hours", name: "Also" };
        const measured = [
            { entity: "sensor.dust", name: "Dust" },
            { entity: "sensor.pollen", name: "Pollen" },
        ];
        expect(await named(...measured, later)).toEqual(["Dust", "Pollen"]);
        expect(await named(later, also)).toEqual(["Later", "Also"]);
    });

    it("marks now and the time after it, unless told not to", async () => {
        const marks = async (options: object, line: object = { ...later, hours_ahead: 48 }) => {
            const element = card({ type, ...options, entities: [line] });
            element.hass = { states: { "sensor.later": state({ hours: list }) }, language: "en" } as unknown as HomeAssistant;
            document.body.append(element);
            Object.assign(element, { plotWidth: 400, plotHeight: 100 });
            await element.updateComplete;
            return ["rect.ahead", "line.now"].filter((part) => element.shadowRoot!.querySelector(part));
        };
        expect(await marks({})).toEqual(["rect.ahead", "line.now"]);
        expect(await marks({ now_line: false })).toEqual(["rect.ahead"]);
        expect(await marks({ future_background: false })).toEqual(["line.now"]);
        expect(await marks({ now_line: false, future_background: false })).toEqual([]);
        expect(await marks({}, later)).toEqual([]);
    });

    it("draws the number that is picked, times the factor", async () => {
        const { values } = await drawn({ ...later, value: "low", factor: 10, hours_back: 1, hours_ahead: 0 });
        expect(values!.map((value) => Math.round(value!))).toEqual([-1010, -1000]);
    });
});

describe("the zones", () => {
    const plates = async (limit: number) => {
        const now = Date.now();
        const callWS = async () => ({ "sensor.dust": [8, 2, 2].map((mean, i) => ({ start: now - (3 - i) * 300_000, mean })) });
        const element = card({
            type,
            entities,
            unit: "µg",
            decimals: 0,
            soft_min: 0,
            soft_max: 30,
            limits: [{ value: limit, name: "High" }],
        });
        element.hass = {
            states: { "sensor.dust": { entity_id: "sensor.dust", state: "4", attributes: {} } },
            language: "en",
            callWS,
        } as unknown as HomeAssistant;
        document.body.append(element);
        await fetched(element);
        Object.assign(element, { plotWidth: 400, plotHeight: 100 });
        await element.updateComplete;
        return [...element.shadowRoot!.querySelectorAll(".look-plate")].map((plate) => plate.textContent!.trim());
    };

    it("keep the scale's numbers, except one their own plate would cover", async () => {
        expect(await plates(25)).toEqual(["10", "20 µg", "High 25"]);
    });

    it("leave out the number of a grid line that gives way to their edge", async () => {
        expect(await plates(20)).toEqual(["10 µg", "High 20"]);
    });
});
