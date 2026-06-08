import { currencyCountryMap } from './generated/currency-country-map';

export interface CurrencyMetadata {
  code: string;      // e.g. "CAD"
  fullName: string;  // e.g. "Canadian Dollar"
  symbol: string;    // e.g. "$"
  emoji: string;     // e.g. "🇨🇦"
  countries: string[]; // e.g. ["CA"]
}

/**
 * Converts a 2-letter country/region code (e.g. "CA", "EU") into the
 * corresponding regional indicator emoji pair (e.g. "🇨🇦", "🇪🇺").
 * If the input is already a multi-codepoint emoji (like 🏳) it is returned as-is.
 */
function toFlagEmoji(primary: string): string {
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

export function getCurrencyMetadata(
  isoCode: string,
  locale: string = 'en-US',
): CurrencyMetadata {
  const code = isoCode.toUpperCase();

  const displayNames = new Intl.DisplayNames([locale], { type: 'currency' });
  const fullName = displayNames.of(code) ?? code;

  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    currencyDisplay: 'narrowSymbol',
  }).formatToParts(0);
  const symbol = parts.find((p) => p.type === 'currency')?.value ?? code;

  const entry = currencyCountryMap[code];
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
