import { describe, expect, test } from 'vitest';
import { getCurrent } from '../../src/navigation';

describe('getCurrent', () => {
  test.each([
    { pathname: '/', href: '/', hasSection: false, result: 'page' },
    { pathname: '/blog/', href: '/', hasSection: false, result: undefined },
    { pathname: '/blog', href: '/blog/', hasSection: true, result: 'page' },
    { pathname: '/blog/first/', href: '/blog/', hasSection: true, result: 'true' },
    { pathname: '/blogging/', href: '/blog/', hasSection: true, result: undefined },
    { pathname: '/', href: '/blog/', hasSection: true, result: undefined },
  ])('returns $result for the link "$href" on "$pathname"', ({ hasSection, href, pathname, result }) => {
    expect(getCurrent(pathname, href, hasSection)).toBe(result);
  });
});
