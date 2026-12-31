import { Linter } from 'eslint';
import astro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';
import { describe, expect, test } from 'vitest';
import { i18nPlugin } from '../../scripts/i18n-check';

const linter = new Linter();
const ruleId = 'i18n/i18n-check';

const check = (code: string, filename: string): string[] =>
  linter
    .verify(code, [...astro.configs.base, { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } }, { files: ['**/*.{astro,ts}'], plugins: { i18n: i18nPlugin }, rules: { [ruleId]: 'error' } }], { filename })
    .filter((problem) => problem.fatal === true || problem.ruleId === ruleId)
    .map((problem) => problem.messageId ?? problem.message);

describe('Astro markup', () => {
  test.each(['<h1>Hello</h1>', '<p>{"hello"}</p>', '<img alt="Portrait" />', '<Card heading="Read more" />', '<meta name="description" content="My blog" />', '<p>{ready ? "Ready" : `Not ready`}</p>', '<p>\n  Hello\n</p>'])('reports %s', (code) => {
    expect(check(code, 'page.astro')).toContain('untranslated');
  });

  test.each(['<h1>{t["home.title"]}</h1>', '<p>42</p>', '<p class="My class">{text}</p>', '<Card class="My class" />', '<a href="/about">{text}</a>', '<style lang="scss">.card { color: red; }</style>', '<p>\n  {/* No I18N */}\n  {"Astro"}\n</p>', '{/* No I18N */}\n<p>Astro</p>'])('accepts %s', (code) => {
    expect(check(code, 'page.astro')).toEqual([]);
  });
});

describe('TypeScript', () => {
  test.each(["const label = 'Hello there';", "const label = 'Hello';", `const label = \`Hello \${name}\`;`, "const label = 'Hello ' + name;"])('reports %s', (code) => {
    expect(check(code, 'file.ts')).toEqual(['untranslated']);
  });

  test.each(["import x from 'Some module';", "const key = 'home.title';", "throw new Error('Something failed');", "const same = name === 'Hello there';", "const map = { 'Hello there': 1 };", "type Name = 'Hello there';", "const brand = 'Ant Design'; // No I18N", "// No I18N\nconst brand = 'Ant Design';"])('accepts %s', (code) => {
    expect(check(code, 'file.ts')).toEqual([]);
  });

  test('reports a No I18N comment that excludes nothing', () => {
    expect(check("// No I18N\nconst key = 'home.title';", 'file.ts')).toEqual(['unusedExclusion']);
  });
});
