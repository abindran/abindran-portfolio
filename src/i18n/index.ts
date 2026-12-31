import { getRelativeLocaleUrl } from 'astro:i18n';
import { en, type Dictionary } from './en';
import { defaultLocale, isSameLocale, locales, type Locale } from './locales';

/** A route generated for one locale. */
export interface LocalePath {
  params: { locale: string | undefined };
  props: { locale: Locale };
}

/** A link to one page in one locale. */
export interface LocaleLink {
  href: string;
  locale: Locale;
}

const toUrlSegment = (locale: Locale): string | undefined => (isSameLocale(locale, defaultLocale) ? undefined : locale);

/** The text of every locale. */
export const dictionaries: Record<Locale, Dictionary> = { en };

/** Generates one route per locale. Use it as `getStaticPaths` in pages under `src/pages/[...locale]/`. */
export const getLocalePaths = (): LocalePath[] => locales.map((locale) => ({ params: { locale: toUrlSegment(locale) }, props: { locale } }));

/** Links to the page at `pathname` in every locale, including the current one. */
export const getLocaleLinks = (pathname: string): LocaleLink[] => {
  const segments = pathname.split('/').filter((segment) => segment !== '');
  const hasLocale = locales.some((locale) => locale === segments[0]);
  const path = segments.slice(hasLocale ? 1 : 0).join('/');

  return locales.map((locale) => ({ href: getRelativeLocaleUrl(locale, path), locale }));
};
