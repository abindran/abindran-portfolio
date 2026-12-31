import { describe, expect, test, vi } from 'vitest';
import { getLocaleLinks, getLocalePaths } from '../../src/i18n';
import { isSameLocale } from '../../src/i18n/locales';

vi.mock('../../src/i18n/locales', async (importOriginal) => ({ ...(await importOriginal<object>()), locales: ['en', 'ta'] }));
vi.mock('astro:i18n', () => ({ getRelativeLocaleUrl: (locale: string, path: string): string => `${locale}:${path}` }));

describe('getLocalePaths', () => {
  test('adds a URL segment to every locale except the default one', () => {
    expect(getLocalePaths()).toEqual([
      { params: { locale: undefined }, props: { locale: 'en' } },
      { params: { locale: 'ta' }, props: { locale: 'ta' } },
    ]);
  });
});

describe('getLocaleLinks', () => {
  test.each([
    { pathname: '/', path: '' },
    { pathname: '/blog/first/', path: 'blog/first' },
    { pathname: '/ta/blog/first', path: 'blog/first' },
    { pathname: '/tamil/', path: 'tamil' },
  ])('links "$pathname" to "$path" in every locale', ({ pathname, path }) => {
    expect(getLocaleLinks(pathname)).toEqual([
      { href: `en:${path}`, locale: 'en' },
      { href: `ta:${path}`, locale: 'ta' },
    ]);
  });
});

describe('isSameLocale', () => {
  test('accepts the same locale', () => {
    expect(isSameLocale('en', 'en')).toBe(true);
  });

  test('rejects another locale', () => {
    expect(isSameLocale('en', 'ta')).toBe(false);
  });
});
