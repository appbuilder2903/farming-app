import type { CurrencyCode } from "@/lib/store";

// Exchange rates (base: INR) - These should be fetched from an API in production
const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
  JPY: 1.78,
  CNY: 0.086,
  AUD: 0.018,
  CAD: 0.016,
  SGD: 0.016,
  BRL: 0.060,
  MXN: 0.22,
  ZAR: 0.22,
};

// Currency symbols
const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
  AUD: "A$",
  CAD: "C$",
  SGD: "S$",
  BRL: "R$",
  MXN: "$",
  ZAR: "R",
};

// Currency names
const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  INR: "Indian Rupee",
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  JPY: "Japanese Yen",
  CNY: "Chinese Yuan",
  AUD: "Australian Dollar",
  CAD: "Canadian Dollar",
  SGD: "Singapore Dollar",
  BRL: "Brazilian Real",
  MXN: "Mexican Peso",
  ZAR: "South African Rand",
};

/**
 * Convert amount from one currency to another
 */
export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  const inrAmount = amount / EXCHANGE_RATES[from];
  return inrAmount * EXCHANGE_RATES[to];
}

/**
 * Format amount with currency symbol
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  locale?: string
): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  const formatted = amount.toLocaleString(locale || "en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formatted}`;
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCY_SYMBOLS[currency];
}

/**
 * Get currency name
 */
export function getCurrencyName(currency: CurrencyCode): string {
  return CURRENCY_NAMES[currency];
}

/**
 * Get all available currencies
 */
export function getAllCurrencies(): Array<{
  code: CurrencyCode;
  symbol: string;
  name: string;
}> {
  return Object.keys(EXCHANGE_RATES).map((code) => ({
    code: code as CurrencyCode,
    symbol: CURRENCY_SYMBOLS[code as CurrencyCode],
    name: CURRENCY_NAMES[code as CurrencyCode],
  }));
}

/**
 * Detect currency from country code
 */
export function detectCurrencyFromCountry(countryCode: string): CurrencyCode {
  const countryToCurrency: Record<string, CurrencyCode> = {
    IN: "INR",
    US: "USD",
    GB: "GBP",
    JP: "JPY",
    CN: "CNY",
    AU: "AUD",
    CA: "CAD",
    SG: "SGD",
    BR: "BRL",
    MX: "MXN",
    ZA: "ZAR",
    DE: "EUR",
    FR: "EUR",
    IT: "EUR",
    ES: "EUR",
    NL: "EUR",
    BE: "EUR",
    AT: "EUR",
    IE: "EUR",
    PT: "EUR",
    GR: "EUR",
  };

  return countryToCurrency[countryCode] || "USD";
}
