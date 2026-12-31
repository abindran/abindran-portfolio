/** A text for each plural form of a language. `other` is used when a form is missing. */
export type PluralText = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Replaces each placeholder in braces, such as `{count}`, with its value. */
export const fillText = (text: string, values: Record<string, string>): string => text.replaceAll(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder);

/** Formats a whole number in the way of a language. */
export const formatNumber = (value: number, locale: string): string => new Intl.NumberFormat(locale).format(value);

/** Formats a count together with its noun, in the plural form the language needs. */
export const formatCount = (text: PluralText, count: number, locale: string): string => fillText(text[new Intl.PluralRules(locale).select(count)] ?? text.other, { count: formatNumber(count, locale) });

/** Formats a full date, such as "Dec 31, 2026". */
export const formatDate = (date: Date, locale: string): string => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
