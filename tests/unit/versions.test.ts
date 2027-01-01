import { describe, expect, test } from 'vitest';
import { findLatestVersion, getNextVersion, isVersionStep } from '../../scripts/versions.ts';

describe('findLatestVersion', () => {
  test('compares the numbers, not the text', () => {
    expect(findLatestVersion(['v1.9.0', 'v1.10.0', 'v1.2.30'])).toBe('v1.10.0');
  });

  test('ignores tags that are not versions', () => {
    expect(findLatestVersion(['v1.0.0', 'v2.0.0-beta', 'v3', 'old-v4.0.0'])).toBe('v1.0.0');
  });

  test('finds nothing without a version', () => {
    expect(findLatestVersion(['', 'backup'])).toBeUndefined();
  });
});

describe('getNextVersion', () => {
  test.each([
    { step: 'patch', next: 'v1.4.8' },
    { step: 'minor', next: 'v1.5.0' },
    { step: 'major', next: 'v2.0.0' },
  ] as const)('HOSTING-8: raises the $step number', ({ next, step }) => {
    expect(getNextVersion('v1.4.7', step)).toBe(next);
  });

  test('starts at the first version', () => {
    expect(getNextVersion(undefined, 'patch')).toBe('v1.0.0');
  });
});

describe('isVersionStep', () => {
  test('accepts a step', () => {
    expect(isVersionStep('minor')).toBe(true);
  });

  test.each(['', 'Major', 'prerelease'])('rejects "%s"', (value) => {
    expect(isVersionStep(value)).toBe(false);
  });
});
