/** Every language of the site. The first URL segment is the locale, except for the default locale. */
export const locales = ['en'] as const;

/** A language the site is available in. */
export type Locale = (typeof locales)[number];

/** The language served without a URL prefix. */
export const defaultLocale: Locale = 'en';

/** Compares two locales. The parameters are strings so that the check stays valid while the site has a single locale. */
export const isSameLocale = (first: string, second: string): boolean => first === second;
