/**
 * Fetches the ISO 4217 XML and produces:
 *   src/generated/currency-country-map.ts
 *
 * Run with: node scripts/generate-currency-map.js
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';

// ---------------------------------------------------------------------------
// Helpers (ported from thiagodp/country-to-currency)
// ---------------------------------------------------------------------------

function removeAccentuation(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function fixCountryName(name = '') {
  return name
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // strip diacritics
    .replace(/['']/g, "'")            // normalise apostrophes
    .replaceAll(/[,()[\]*]/g, '')     // strip punctuation
    .replaceAll(/(THE | THE | THE| KINGDOM OF)/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// Fetch + parse the ISO 4217 XML
// ---------------------------------------------------------------------------

const CURRENCY_XML =
  'https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml';

console.log('Fetching ISO 4217 XML...');
const response = await fetch(CURRENCY_XML);
if (!response.ok) throw new Error(`HTTP ${response.status}`);
const xmlText = await response.text();

const parser = new XMLParser();
const parsed = parser.parse(xmlText);

// ---------------------------------------------------------------------------
// Build: currency code → [normalised country name, ...]
// ---------------------------------------------------------------------------

/** @type {Map<string, string[]>} currencyCode → [XML country names] */
const currencyToXmlNames = new Map();

for (const entry of parsed.ISO_4217.CcyTbl.CcyNtry) {
  const ccy = entry.Ccy;
  if (!ccy) continue; // e.g. Antarctica has no Ccy element
  const name = fixCountryName(String(entry.CtryNm));
  const list = currencyToXmlNames.get(ccy) ?? [];
  list.push(name);
  currencyToXmlNames.set(ccy, list);
}

// ---------------------------------------------------------------------------
// Load country-list: normalised name → 2-letter code
// ---------------------------------------------------------------------------

const countries = JSON.parse(
  readFileSync('./node_modules/country-list/data.json').toString()
);

/** @type {Map<string, string>} normalised name → alpha-2 code */
const nameToCode = new Map(
  countries.map((c) => [fixCountryName(c.name), c.code])
);

// ---------------------------------------------------------------------------
// Build: currency code → [alpha-2 country codes]
// Also collect names that couldn't be resolved
// ---------------------------------------------------------------------------

/** @type {Map<string, string[]>} currencyCode → [alpha-2 codes] */
const currencyToCountryCodes = new Map();
/** @type {Map<string, string[]>} currencyCode → [unresolved XML names] */
const unresolved = new Map();

for (const [ccy, xmlNames] of currencyToXmlNames) {
  const codes = [];
  const missed = [];
  for (const xmlName of xmlNames) {
    const code = nameToCode.get(xmlName);
    if (code) {
      codes.push(code);
    } else {
      missed.push(xmlName);
    }
  }
  if (codes.length) currencyToCountryCodes.set(ccy, codes);
  if (missed.length) unresolved.set(ccy, missed);
}

// ---------------------------------------------------------------------------
// Hardcoded overrides for known edge cases / unresolvable names
// ---------------------------------------------------------------------------

const manualOverrides = [
  // Territories whose names differ between ISO 4217 and country-list
  { ccy: 'USD', code: 'AS' },   // AMERICAN SAMOA
  { ccy: 'USD', code: 'GU' },   // GUAM
  { ccy: 'USD', code: 'MH' },   // MARSHALL ISLANDS
  { ccy: 'USD', code: 'MP' },   // NORTHERN MARIANA ISLANDS
  { ccy: 'USD', code: 'PR' },   // PUERTO RICO
  { ccy: 'USD', code: 'TC' },   // TURKS AND CAICOS
  { ccy: 'USD', code: 'UM' },   // US MINOR OUTLYING ISLANDS
  { ccy: 'USD', code: 'VG' },   // BRITISH VIRGIN ISLANDS
  { ccy: 'USD', code: 'VI' },   // US VIRGIN ISLANDS
  { ccy: 'EUR', code: 'AX' },   // ÅLAND ISLANDS
  { ccy: 'EUR', code: 'XK' },   // Kosovo (temporary code)
  { ccy: 'GBP', code: 'GG' },   // Guernsey
  { ccy: 'GBP', code: 'IM' },   // Isle of Man
  { ccy: 'GBP', code: 'JE' },   // Jersey
  { ccy: 'NZD', code: 'CK' },   // Cook Islands
  { ccy: 'NZD', code: 'NU' },   // Niue
  { ccy: 'NZD', code: 'PN' },   // Pitcairn
  { ccy: 'NZD', code: 'TK' },   // Tokelau
  { ccy: 'AUD', code: 'CC' },   // Cocos (Keeling) Islands
  { ccy: 'AUD', code: 'CX' },   // Christmas Island
  { ccy: 'AUD', code: 'HM' },   // Heard Island
  { ccy: 'AUD', code: 'KI' },   // Kiribati
  { ccy: 'AUD', code: 'NF' },   // Norfolk Island
  { ccy: 'AUD', code: 'TV' },   // Tuvalu
];

for (const { ccy, code } of manualOverrides) {
  const existing = currencyToCountryCodes.get(ccy) ?? [];
  if (!existing.includes(code)) existing.push(code);
  currencyToCountryCodes.set(ccy, existing);
}

// ---------------------------------------------------------------------------
// Assign primary country code (used for the flag emoji).
// Values are either a 2-letter country/region code (converted to regional
// indicator emoji at runtime) or a literal emoji for supra-national currencies.
// ---------------------------------------------------------------------------

/** Hardcoded primary per currency: 2-letter code OR a literal emoji. */
const primaryOverride = {
  // Single-country currencies that are multi-mapped to territories
  AUD: 'AU',  // 🇦🇺
  CHF: 'CH',  // 🇨🇭
  DKK: 'DK',  // 🇩🇰
  GBP: 'GB',  // 🇬🇧
  INR: 'IN',  // 🇮🇳
  MAD: 'MA',  // 🇲🇦
  NOK: 'NO',  // 🇳🇴
  NZD: 'NZ',  // 🇳🇿
  ZAR: 'ZA',  // 🇿🇦
  // Supranational / regional currencies
  EUR: 'EU',  // 🇪🇺  (EU regional indicator)
  USD: 'US',  // 🇺🇸
  XAF: 'CF',  // 🇨🇫  Central African CFA Franc → Central African Republic
  XCD: '\u{1F3F3}',  // 🏳  East Caribbean Dollar — no single country
  XCG: '\u{1F3F3}',  // 🏳  Caribbean Guilder (CW + SX) — leave for now
  XOF: '\u{1F3F3}',  // 🏳  West African CFA Franc — no single country
  XPF: '\u{1F3F3}',  // 🏳  CFP Franc — leave for now
};

const result = {};
for (const [ccy, codes] of [...currencyToCountryCodes.entries()].sort()) {
  result[ccy] = {
    primary: primaryOverride[ccy] ?? codes[0],
    countries: codes.sort(),
  };
}

// ---------------------------------------------------------------------------
// Write src/generated/currency-country-map.ts
// ---------------------------------------------------------------------------

mkdirSync('./src/generated', { recursive: true });

const lines = [
  '// Auto-generated — do not edit manually.',
  '// Re-generate with: npm run generate:currency-map',
  '//',
  '// primary: the 2-letter country code whose flag emoji represents this currency.',
  '// countries: all country codes that officially use this currency.',
  '',
  'export interface CurrencyCountryEntry {',
  '  primary: string;',
  '  countries: string[];',
  '}',
  '',
  'export const currencyCountryMap: Readonly<Record<string, CurrencyCountryEntry>> = {',
];

for (const [ccy, { primary, countries }] of Object.entries(result)) {
  const countriesStr = countries.map((c) => `'${c}'`).join(', ');
  lines.push(`  ${ccy}: { primary: '${primary}', countries: [${countriesStr}] },`);
}

lines.push('};', '');

writeFileSync('./src/generated/currency-country-map.ts', lines.join('\n'));
console.log('\nWrote src/generated/currency-country-map.ts');
console.log(`Total currencies mapped: ${Object.keys(result).length}`);
