import { describe, expect, it } from "vitest";

import { formatNumber } from "../src/format";

describe("formatNumber", () => {
    it("follows Home Assistant's number format, and the language without one", () => {
        const written = (number_format?: string) => formatNumber({ language: "en", number_format }, 12345.5, 1, 1);
        expect(written()).toBe("12,345.5");
        expect(written("language")).toBe("12,345.5");
        expect(written("decimal_comma")).toBe("12.345,5");
        expect(written("none")).toBe("12345.5");
    });
});
