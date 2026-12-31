import { spawnSync } from 'node:child_process';
import { z } from 'astro/zod';
import { expect, test } from 'vitest';

const lintResults = z.array(z.object({ messages: z.array(z.object({ line: z.number(), ruleId: z.string().nullable() })) }));

const timeout = 30_000;
const id = 'DEMO-1';

const lint = (lines: string[], file = 'tests/unit/i18n.test.ts', plugin = 'vitest/'): string[] => {
  const { stdout } = spawnSync('node_modules/.bin/eslint', ['--stdin', '--stdin-filename', file, '--format', 'json'], { encoding: 'utf8', input: lines.join('\n') });

  return lintResults.parse(JSON.parse(stdout)).flatMap(({ messages }) => messages.filter(({ ruleId }) => ruleId?.startsWith(plugin) === true).map(({ line, ruleId }) => `${lines[line - 1] ?? ''} ${ruleId ?? ''}`));
};

const createTest = (title: string, call = 'test'): string => `${call}('${title}', () => {});`;

test('accepts titles that start with a verb or a criterion id', { timeout }, () => {
  expect(lint([createTest('loads valid content'), createTest(`${id}: rejects a cover without alt text`), createTest('is accepted once the box is ticked'), createTest('$name', 'test.each([])')])).toEqual([]);
});

test('reports titles that break the standard', { timeout }, () => {
  const badTitles = ['', 'should load', 'Loads content', 'isSameLocale compares locales', 'loads content correctly', 'loads content properly', `${id.toLowerCase()}: loads content`, `${id} loads content`].map((title) => createTest(title));

  expect(lint(badTitles)).toEqual(badTitles.map((line) => `${line} vitest/valid-title`));
});

test('reports repeated titles, "it", focused tests, and deep nesting', { timeout }, () => {
  const lines = [createTest('loads'), createTest('loads'), createTest('links', 'it'), createTest('runs', 'test.only'), "describe('one', () => {", "describe('two', () => {", "describe('three', () => {});", '});', '});'];

  expect(lint(lines)).toEqual([`${createTest('loads')} vitest/no-identical-title`, `${createTest('links', 'it')} vitest/consistent-test-it`, `${createTest('runs', 'test.only')} vitest/no-focused-tests`, "describe('three', () => {}); vitest/max-nested-describe"]);
});

test('reports browser tests that break the standard', { timeout }, () => {
  const lines = ["import { expect, test } from './fixtures.ts';", '', "test('should open', async ({ page }) => {", "  await page.locator('.menu').click();", '  await page.waitForTimeout(100);', "  await expect(page.getByRole('main')).toBeVisible();", '});', '', createTest('opens')];

  expect(lint(lines, 'tests/browser/blog.test.ts', 'playwright/')).toEqual([`${lines[2] ?? ''} playwright/valid-title`, `${lines[3] ?? ''} playwright/no-raw-locators`, `${lines[4] ?? ''} playwright/no-wait-for-timeout`, `${createTest('opens')} playwright/expect-expect`]);
});

test('reports browser tests that find elements without a page object', { timeout }, () => {
  const lines = ["import { expect, test } from './fixtures.ts';", '', "test('opens the page', async ({ page }) => {", "  await expect(page.getByRole('main')).toBeVisible();", "  await expect(page.locator('body')).toBeVisible();", '});'];

  expect(lint(lines, 'tests/browser/blog.test.ts', 'no-restricted-syntax')).toEqual([`${lines[3] ?? ''} no-restricted-syntax`, `${lines[4] ?? ''} no-restricted-syntax`]);
});
