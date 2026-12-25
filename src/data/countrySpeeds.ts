/**
 * Country internet-speed context.
 *
 * Values are APPROXIMATE median fixed-broadband download speeds (Mbps),
 * indicative figures in the spirit of public global speed indexes
 * (e.g. Ookla Speedtest Global Index / Cable.co.uk worldwide broadband
 * surveys). They are meant for orientation only — real-world medians
 * shift every quarter as networks upgrade. When a country is not listed,
 * a conservative global median is used as the fallback.
 */

export interface CountrySpeedContext {
  /** English country display name */
  name: string;
  /** Approximate median fixed-broadband download speed (Mbps) */
  medianFixed: number;
}

export const COUNTRY_SPEEDS: Record<string, CountrySpeedContext> = {
  // South Asia
  PK: { name: 'Pakistan', medianFixed: 26 },
  IN: { name: 'India', medianFixed: 62 },
  BD: { name: 'Bangladesh', medianFixed: 42 },
  LK: { name: 'Sri Lanka', medianFixed: 45 },
  NP: { name: 'Nepal', medianFixed: 45 },
  BT: { name: 'Bhutan', medianFixed: 45 },
  AF: { name: 'Afghanistan', medianFixed: 7 },
  // Middle East
  YE: { name: 'Yemen', medianFixed: 8 },
  IQ: { name: 'Iraq', medianFixed: 30 },
  IR: { name: 'Iran', medianFixed: 32 },
  SA: { name: 'Saudi Arabia', medianFixed: 105 },
  AE: { name: 'United Arab Emirates', medianFixed: 190 },
  QA: { name: 'Qatar', medianFixed: 140 },
  KW: { name: 'Kuwait', medianFixed: 130 },
  BH: { name: 'Bahrain', medianFixed: 120 },
  OM: { name: 'Oman', medianFixed: 110 },
  JO: { name: 'Jordan', medianFixed: 45 },
  LB: { name: 'Lebanon', medianFixed: 25 },
  SY: { name: 'Syria', medianFixed: 12 },
  IL: { name: 'Israel', medianFixed: 120 },
  TR: { name: 'Türkiye', medianFixed: 42 },
  // East & Southeast Asia
  SG: { name: 'Singapore', medianFixed: 295 },
  MY: { name: 'Malaysia', medianFixed: 115 },
  ID: { name: 'Indonesia', medianFixed: 30 },
  TH: { name: 'Thailand', medianFixed: 200 },
  VN: { name: 'Vietnam', medianFixed: 130 },
  PH: { name: 'Philippines', medianFixed: 90 },
  MM: { name: 'Myanmar', medianFixed: 25 },
  KH: { name: 'Cambodia', medianFixed: 30 },
  LA: { name: 'Laos', medianFixed: 25 },
  CN: { name: 'China', medianFixed: 190 },
  JP: { name: 'Japan', medianFixed: 200 },
  KR: { name: 'South Korea', medianFixed: 135 },
  TW: { name: 'Taiwan', medianFixed: 110 },
  HK: { name: 'Hong Kong', medianFixed: 110 },
  MN: { name: 'Mongolia', medianFixed: 60 },
  // Central & South Asia
  KZ: { name: 'Kazakhstan', medianFixed: 70 },
  UZ: { name: 'Uzbekistan', medianFixed: 45 },
  AZ: { name: 'Azerbaijan', medianFixed: 60 },
  GE: { name: 'Georgia', medianFixed: 40 },
  AM: { name: 'Armenia', medianFixed: 45 },
  // Africa
  EG: { name: 'Egypt', medianFixed: 28 },
  MA: { name: 'Morocco', medianFixed: 35 },
  DZ: { name: 'Algeria', medianFixed: 30 },
  TN: { name: 'Tunisia', medianFixed: 25 },
  NG: { name: 'Nigeria', medianFixed: 22 },
  KE: { name: 'Kenya', medianFixed: 28 },
  GH: { name: 'Ghana', medianFixed: 30 },
  TZ: { name: 'Tanzania', medianFixed: 20 },
  UG: { name: 'Uganda', medianFixed: 20 },
  ET: { name: 'Ethiopia', medianFixed: 12 },
  ZA: { name: 'South Africa', medianFixed: 45 },
  // Europe
  GB: { name: 'United Kingdom', medianFixed: 100 },
  IE: { name: 'Ireland', medianFixed: 110 },
  FR: { name: 'France', medianFixed: 155 },
  DE: { name: 'Germany', medianFixed: 105 },
  IT: { name: 'Italy', medianFixed: 100 },
  ES: { name: 'Spain', medianFixed: 120 },
  PT: { name: 'Portugal', medianFixed: 130 },
  NL: { name: 'Netherlands', medianFixed: 140 },
  BE: { name: 'Belgium', medianFixed: 110 },
  SE: { name: 'Sweden', medianFixed: 150 },
  NO: { name: 'Norway', medianFixed: 130 },
  FI: { name: 'Finland', medianFixed: 110 },
  DK: { name: 'Denmark', medianFixed: 150 },
  PL: { name: 'Poland', medianFixed: 110 },
  CZ: { name: 'Czechia', medianFixed: 90 },
  AT: { name: 'Austria', medianFixed: 90 },
  CH: { name: 'Switzerland', medianFixed: 130 },
  RO: { name: 'Romania', medianFixed: 130 },
  HU: { name: 'Hungary', medianFixed: 110 },
  RU: { name: 'Russia', medianFixed: 85 },
  UA: { name: 'Ukraine', medianFixed: 55 },
  GR: { name: 'Greece', medianFixed: 40 },
  // Americas
  US: { name: 'United States', medianFixed: 215 },
  CA: { name: 'Canada', medianFixed: 135 },
  MX: { name: 'Mexico', medianFixed: 75 },
  BR: { name: 'Brazil', medianFixed: 105 },
  AR: { name: 'Argentina', medianFixed: 85 },
  CL: { name: 'Chile', medianFixed: 90 },
  CO: { name: 'Colombia', medianFixed: 75 },
  PE: { name: 'Peru', medianFixed: 70 },
  // Oceania
  AU: { name: 'Australia', medianFixed: 65 },
  NZ: { name: 'New Zealand', medianFixed: 95 },
};

/** Fallback used when the user's country is not in the table (Mbps). */
export const GLOBAL_MEDIAN_FALLBACK = 90;

export interface LocalSpeedVerdict {
  /** Country display name (or "Global" when falling back) */
  countryName: string;
  /** Approximate median used for comparison (Mbps) */
  median: number;
  /** download / median ratio */
  ratio: number;
  verdict: 'above' | 'typical' | 'below';
  /** true when the global fallback was used instead of a country match */
  usedFallback: boolean;
}

export function getLocalSpeedVerdict(
  download: number,
  countryCode?: string
): LocalSpeedVerdict {
  const code = (countryCode || '').toUpperCase();
  const entry = COUNTRY_SPEEDS[code];
  const median = entry ? entry.medianFixed : GLOBAL_MEDIAN_FALLBACK;
  const ratio = median > 0 ? download / median : 0;

  return {
    countryName: entry ? entry.name : 'Global',
    median,
    ratio,
    verdict: ratio >= 1.25 ? 'above' : ratio >= 0.75 ? 'typical' : 'below',
    usedFallback: !entry,
  };
}

/** Convert an ISO-3166 alpha-2 code to its regional-indicator flag emoji. */
export function countryFlag(code?: string): string | undefined {
  const cc = (code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return undefined;
  return String.fromCodePoint(
    ...[...cc].map((ch) => 0x1f1e6 + (ch.charCodeAt(0) - 65))
  );
}
