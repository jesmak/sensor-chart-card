import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GestureDetector, isTappable } from "../src/actions";
import type { ActionsConfig } from "../src/types";

describe("isTappable", () => {
    it("takes a tap by default, and a hold or a double tap while the tap does nothing", () => {
        expect(isTappable({})).toBe(true);
        expect(isTappable({ tap_action: { action: "none" } })).toBe(false);
        expect(isTappable({ tap_action: { action: "none" }, hold_action: { action: "more-info" } })).toBe(true);
        expect(isTappable({ tap_action: { action: "none" }, double_tap_action: { action: "toggle" } })).toBe(true);
        expect(isTappable({ tap_action: { action: "none" }, hold_action: { action: "none" } })).toBe(false);
    });
});

describe("GestureDetector", () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    const toggle = { action: "toggle" };
    const detector = (config: ActionsConfig) => {
        const fired: string[] = [];
        const gestures = new GestureDetector(
            () => config,
            (gesture) => fired.push(gesture),
        );
        const press = (ms: number, button = 0) => {
            gestures.pointerDown({ button } as PointerEvent);
            vi.advanceTimersByTime(ms);
            gestures.pointerUp();
            if (button === 0) gestures.click();
        };
        return { fired, press, gestures };
    };

    it("answers a tap at once when there is nothing else to wait for", () => {
        const { fired, press } = detector({});
        press(50);
        press(50);
        expect(fired).toEqual(["tap", "tap"]);
    });

    it("holds without a tap after it, and taps again afterwards", () => {
        const { fired, press } = detector({ hold_action: toggle });
        press(600);
        expect(fired).toEqual(["hold"]);
        press(50);
        expect(fired).toEqual(["hold", "tap"]);
    });

    it("doesn't hold on a long right-click", () => {
        const { fired, press } = detector({ hold_action: toggle });
        press(600, 2);
        expect(fired).toEqual([]);
    });

    it("takes two quick taps as a double tap, and two slow ones as taps", () => {
        const { fired, press } = detector({ double_tap_action: toggle });
        press(50);
        press(50);
        vi.advanceTimersByTime(1000);
        expect(fired).toEqual(["double_tap"]);
        press(50);
        vi.advanceTimersByTime(1000);
        press(50);
        vi.advanceTimersByTime(1000);
        expect(fired).toEqual(["double_tap", "tap", "tap"]);
    });

    it("fires nothing after the card is gone", () => {
        const { fired, press, gestures } = detector({ double_tap_action: toggle });
        press(50);
        gestures.dispose();
        vi.advanceTimersByTime(1000);
        expect(fired).toEqual([]);
    });
});
