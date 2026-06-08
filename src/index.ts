export interface CurrencyMetadata {
  code: string; // e.g. "CAD"
  fullName: string; // e.g. "Canadian Dollar"
  symbol: string; // e.g. "$"
  emoji: string; // e.g. "🇨🇦" — not yet implemented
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

  return {
    code,
    fullName,
    symbol,
    emoji: '',
  };
}
