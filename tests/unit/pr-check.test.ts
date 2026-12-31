import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { hasConfirmedTests } from '../../scripts/pr-check';

describe.each(['.github/pull_request_template.md', '.github/PULL_REQUEST_TEMPLATE/bugfix.md'])('%s', (file) => {
  const template = readFileSync(file, 'utf8');

  test('is rejected while the box is empty', () => {
    expect(hasConfirmedTests(template)).toBe(false);
  });

  test.each(['[x]', '[X]'])('is accepted once the box is %s', (box) => {
    expect(hasConfirmedTests(template.replace('[ ]', box))).toBe(true);
  });

  test('is accepted with the line endings that GitHub sends', () => {
    expect(hasConfirmedTests(template.replace('[ ]', '[x]').replaceAll('\n', '\r\n'))).toBe(true);
  });
});

test.each(['', 'I ran `pnpm test` on my machine', '- [x] Another box\n- [ ] I ran `pnpm test` on my machine'])('rejects %j', (description) => {
  expect(hasConfirmedTests(description)).toBe(false);
});
