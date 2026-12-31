import { describe, expect, test } from 'vitest';
import { findFile } from '../../cms/files';

const files = new Map([
  ['index.html', 'page'],
  ['assets/main.js', 'script'],
  ['assets/data.bin', 'data'],
]);

describe('findFile', () => {
  test.each([
    { url: '/admin/', type: 'text/html', content: 'page' },
    { url: '/admin', type: 'text/html', content: 'page' },
    { url: '/admin/?a=1', type: 'text/html', content: 'page' },
    { url: '/admin/index.html', type: 'text/html', content: 'page' },
    { url: '/admin/assets/main.js', type: 'text/javascript', content: 'script' },
    { url: '/admin/assets/data.bin', type: 'application/octet-stream', content: 'data' },
  ])('returns the $type file for $url', ({ url, type, content }) => {
    expect(findFile(files, url)).toEqual({ type, content });
  });

  test.each([{ url: '/' }, { url: '/administrator/' }, { url: '/admin/missing.js' }])('returns nothing for $url', ({ url }) => {
    expect(findFile(files, url)).toBeUndefined();
  });
});
