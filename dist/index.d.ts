export interface CurrencyMetadata {
    code: string;
    fullName: string;
    symbol: string;
    emoji: string;
    countries: string[];
}
export declare function getCurrencyMetadata(isoCode: string, locale?: string): CurrencyMetadata;
