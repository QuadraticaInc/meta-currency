# @quadratica/meta-currency

Lightweight utility that returns display metadata for any ISO 4217 currency code — full name, symbol, flag emoji, and country codes — using the built-in `Intl` API plus a bundled country map.

No runtime dependencies. Node.js 18+ (requires `Intl.DisplayNames`).

---

## Usage

```ts
import { getCurrencyMetadata } from "@quadratica/meta-currency";

getCurrencyMetadata("CAD");
// {
//   code:      'CAD',
//   fullName:  'Canadian Dollar',
//   symbol:    '$',
//   emoji:     '🇨🇦',
//   countries: ['CA']
// }

getCurrencyMetadata("EUR");
// {
//   code:      'EUR',
//   fullName:  'Euro',
//   symbol:    '€',
//   emoji:     '🇪🇺',
//   countries: ['AD', 'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', ...]
// }

// Optional second argument: BCP 47 locale tag (default: 'en-US')
getCurrencyMetadata("USD", "de-DE");
// {
//   code:      'USD',
//   fullName:  'US-Dollar',
//   symbol:    '$',
//   emoji:     '🇺🇸',
//   countries: ['AS', 'EC', 'GU', 'HT', 'MH', 'MP', 'PA', 'PR', 'US', ...]
// }
```

### Signature

```ts
function getCurrencyMetadata(
  isoCode: string, // ISO 4217 currency code, case-insensitive
  locale?: string, // BCP 47 locale for fullName (default: 'en-US')
): CurrencyMetadata;
```

### Return type

```ts
interface CurrencyMetadata {
  code: string; // Uppercased ISO 4217 code, e.g. "CAD"
  fullName: string; // Locale-aware name, e.g. "Canadian Dollar"
  symbol: string; // Narrow symbol, e.g. "$" (not "CA$")
  emoji: string; // Flag emoji for the primary country/region, e.g. "🇨🇦"
  // Supra-national currencies (XCD, XOF, etc.) use 🏳
  // Unknown codes return ""
  countries: string[]; // All ISO 3166-1 alpha-2 codes that use this currency
}
```

### Notes on `emoji`

| Currency           | Emoji | Reason                                               |
| ------------------ | ----- | ---------------------------------------------------- |
| EUR                | 🇪🇺    | EU regional indicator                                |
| USD                | 🇺🇸    | United States                                        |
| XAF                | 🇨🇫    | Central African CFA Franc → Central African Republic |
| XCD, XOF, XCG, XPF | 🏳    | No single representative country                     |

---

## Building from source

```bash
# Install dev dependencies
npm install

# Compile TypeScript → dist/
npm run build
```

### Regenerating the currency → country map

The file `src/generated/currency-country-map.ts` is auto-generated from the live
[ISO 4217 XML](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml).
Re-run it whenever the ISO list is updated:

```bash
npm run generate:currency-map
npm run build
```

### Other scripts

| Command              | Description                     |
| -------------------- | ------------------------------- |
| `npm test`           | Run unit tests (vitest)         |
| `npm run test:watch` | Watch mode                      |
| `npm run lint`       | Check lint + formatting (Biome) |
| `npm run lint:fix`   | Auto-fix lint + formatting      |
| `npm run format`     | Format source files only        |

---

## Using locally (without publishing to npm)

Reference it by path in the consuming project's `package.json`:

```json
"dependencies": {
  "@quadratica/meta-currency": "file:../meta-currency"
}
```

Then run `npm install` in the consuming project.
