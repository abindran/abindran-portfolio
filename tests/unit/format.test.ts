import { describe, expect, test } from 'vitest';
import { fillText, formatCount, formatDate } from '../../src/i18n/format';

describe('fillText', () => {
  test('replaces every placeholder with its value', () => {
    expect(fillText('Part {position} of {count}', { position: '2', count: '3' })).toBe('Part 2 of 3');
  });

  test('keeps a placeholder that has no value', () => {
    expect(fillText('Updated {date}', {})).toBe('Updated {date}');
  });
});

describe('formatCount', () => {
  const text = { one: '{count} post', other: '{count} posts' };

  test.each([
    { count: 0, result: '0 posts' },
    { count: 1, result: '1 post' },
    { count: 1200, result: '1,200 posts' },
  ])('writes $count as "$result"', ({ count, result }) => {
    expect(formatCount(text, count, 'en')).toBe(result);
  });

  test('uses the general form when the needed one is missing', () => {
    expect(formatCount({ other: '{count} posts' }, 1, 'en')).toBe('1 posts');
  });
});

describe('formatDate', () => {
  test('keeps the day of the date in every time zone', () => {
    expect(formatDate(new Date('2026-12-31T00:00:00Z'), 'en')).toBe('Dec 31, 2026');
    expect(formatDate(new Date('2026-12-31T23:59:59Z'), 'en')).toBe('Dec 31, 2026');
  });
});
