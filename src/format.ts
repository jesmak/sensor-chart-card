/** Numbers as the user's Home Assistant writes them. */

export interface NumberFormat {
    language: string;
    /** "language", "system", "comma_decimal", "decimal_comma", "space_comma", "quote_decimal" or "none". */
    number_format?: string;
}

/**
 * The locales the number format setting asks for, as Home Assistant's own frontend reads it: `numberFormatToLocale`, except
 * none, which `formatNumberToParts` writes in en-US without grouping.
 */
function numberLocale({ language, number_format }: NumberFormat): string | string[] | undefined {
    switch (number_format) {
        case "comma_decimal":
            return ["en-US", "en"];
        case "decimal_comma":
            return ["de", "es", "it"];
        case "space_comma":
            return ["fr", "sv", "cs"];
        case "quote_decimal":
            return ["de-CH"];
        case "none":
            return "en-US";
        case "system":
            return undefined;
        default:
            return language;
    }
}

/** A formatter is slow to make and the popup redraws on every move of the pointer, so each kind is made once. */
const made = new Map<string, Intl.NumberFormat>();

/** A number with at least and at most as many decimals as given. */
export function formatNumber(format: NumberFormat, value: number, least: number, most: number): string {
    const key = [format.language, format.number_format, least, most].join("|");
    let formatter = made.get(key);
    if (!formatter) {
        formatter = new Intl.NumberFormat(numberLocale(format), {
            minimumFractionDigits: least,
            maximumFractionDigits: most,
            useGrouping: format.number_format === "none" ? false : undefined,
        });
        made.set(key, formatter);
    }
    return formatter.format(value);
}
