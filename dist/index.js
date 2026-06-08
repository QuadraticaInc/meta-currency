"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrencyMetadata = getCurrencyMetadata;
const currency_country_map_1 = require("./generated/currency-country-map");
/**
 * Converts a 2-letter country/region code (e.g. "CA", "EU") into the
 * corresponding regional indicator emoji pair (e.g. "🇨🇦", "🇪🇺").
 * If the input is already a multi-codepoint emoji (like 🏳) it is returned as-is.
 */
function toFlagEmoji(primary) {
    // A 2-letter ASCII code → regional indicator symbols (A = 0x1F1E6)
    if (/^[A-Za-z]{2}$/.test(primary)) {
        const offset = 0x1f1a5; // 0x1F1E6 - 'A'.charCodeAt(0)
        return [...primary.toUpperCase()]
            .map((ch) => String.fromCodePoint(ch.charCodeAt(0) + offset))
            .join('');
    }
    // Already an emoji or other literal — pass through
    return primary;
}
function getCurrencyMetadata(isoCode, locale = 'en-US') {
    const code = isoCode.toUpperCase();
    const displayNames = new Intl.DisplayNames([locale], { type: 'currency' });
    const fullName = displayNames.of(code) ?? code;
    const parts = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const symbol = parts.find((p) => p.type === 'currency')?.value ?? code;
    const entry = currency_country_map_1.currencyCountryMap[code];
    const emoji = entry ? toFlagEmoji(entry.primary) : '';
    const countries = entry ? entry.countries : [];
    return {
        code,
        fullName,
        symbol,
        emoji,
        countries,
    };
}
