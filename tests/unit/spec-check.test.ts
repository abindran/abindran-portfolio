import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { stringify } from 'yaml';
import { checkSpecs } from '../../scripts/spec-check';

const spec = 'SDD/specs/demo.yml';
const testFile = 'tests/unit/demo.test.ts';
const story = { asA: 'visitor', iWant: 'to read', soThat: 'I learn' };
const criterion = { id: 'DEMO-1', then: 'the site shall work' };

const createSpec = (criteria: object[], changes: object = {}, storyChanges: object = {}): string => stringify({ feature: 'Demo', description: 'A demo.', useCases: [{ title: 'Read', story: { ...story, ...storyChanges }, criteria }], ...changes });

const createTest = (id: string, call = 'test'): string => `${call}('${id}: works', () => {});`;

const check = (specText: string, testText: string): string[] => checkSpecs(new Map([[spec, specText]]), new Map([[testFile, testText]]));

describe('valid specs', () => {
  test('accepts every kind of criterion', () => {
    const criteria = [
      { ...criterion, when: 'a page opens' },
      { id: 'DEMO-2', if: 'a page is missing', then: 'the build shall fail', status: 'planned' },
      { id: 'DEMO-3', then: 'the site shall look good', status: 'manual' },
    ];

    expect(check(createSpec(criteria, { outOfScope: ['search'] }), createTest('DEMO-1'))).toEqual([]);
  });

  test('ignores tests without a criterion', () => {
    expect(check(createSpec([criterion]), `${createTest('DEMO-1')}\ntest('works', () => {});`)).toEqual([]);
  });
});

describe('the template', () => {
  const template = readFileSync('SDD/_shared/skills/sdd-feature-spec/assets/spec-template.yml', 'utf8');

  test('is accepted once its placeholders are replaced', () => {
    expect(checkSpecs(new Map([['SDD/specs/feature.yml', template.replaceAll(/<[^>]*>/g, 'text')]]), new Map())).toEqual([]);
  });

  test('is rejected while a placeholder is left', () => {
    expect(checkSpecs(new Map([['SDD/specs/feature.yml', template]]), new Map())).toContain('SDD/specs/feature.yml: useCases.0.story.asA is not valid. Expected: Text without a period at the end, and without < or >');
  });
});

describe('the schema', () => {
  test.each([
    { name: 'a missing field', text: createSpec([criterion], { description: undefined }), problem: "the file must have required property 'description'" },
    { name: 'an unknown field', text: createSpec([{ ...criterion, priority: 1 }]), problem: 'useCases.0.criteria.0 has the unknown field "priority"' },
    { name: 'a story without an outcome', text: createSpec([criterion], {}, { soThat: undefined }), problem: "useCases.0.story must have required property 'soThat'" },
    { name: 'the role "user"', text: createSpec([criterion], {}, { asA: 'user' }), problem: 'useCases.0.story.asA is not valid. Expected: A real person, such as a visitor, a recruiter, or the owner, not "user" or "system"' },
    { name: 'a use case without criteria', text: createSpec([]), problem: 'useCases.0.criteria must NOT have fewer than 1 items' },
    { name: 'both "when" and "if"', text: createSpec([{ ...criterion, when: 'one', if: 'two' }]), problem: 'useCases.0.criteria.0 is not valid. Expected: One behavior, with either "when" for a trigger or "if" for a mistake or failure, or neither when it always applies' },
    { name: 'a result without "shall"', text: createSpec([{ ...criterion, then: 'the site works' }]), problem: 'useCases.0.criteria.0.then is not valid. Expected: What must happen, in the form "the build shall ...", without a period at the end, and without < or >' },
    { name: 'a malformed id', text: createSpec([{ ...criterion, id: 'demo1' }]), problem: 'useCases.0.criteria.0.id is not valid. Expected: The file name in capitals and a number, such as BLOG-1' },
    { name: 'an unknown status', text: createSpec([{ ...criterion, status: 'done' }]), problem: 'useCases.0.criteria.0.status must be equal to one of the allowed values' },
    { name: 'an empty file', text: '', problem: 'the file must be object' },
  ])('rejects $name', ({ text, problem }) => {
    expect(check(text, createTest('DEMO-1'))).toEqual([`${spec}: ${problem}`]);
  });

  test('rejects invalid YAML', () => {
    expect(check('feature: [', '')).toEqual([expect.stringContaining(`${spec}: `)]);
  });

  test('rejects another file type', () => {
    expect(checkSpecs(new Map([['SDD/specs/demo.md', '']]), new Map())).toEqual(['SDD/specs/demo.md: a spec must be a .yml file']);
  });
});

describe('links between criteria and tests', () => {
  test.each([
    { name: 'a criterion without a test', criteria: [criterion], testText: '', problem: `${spec}: DEMO-1 has no test` },
    { name: 'a planned criterion that has a test', criteria: [{ ...criterion, status: 'planned' }], testText: createTest('DEMO-1'), problem: `${spec}: DEMO-1 has a test, so remove "status: planned"` },
    { name: 'a longer id as a test of a shorter one', criteria: [criterion, { ...criterion, id: 'DEMO-10' }], testText: createTest('DEMO-10'), problem: `${spec}: DEMO-1 has no test` },
    { name: 'an unknown id in a test', criteria: [{ ...criterion, status: 'manual' }], testText: createTest('DEMO-9'), problem: `${testFile}: DEMO-9 is not in SDD/specs/` },
    { name: 'a repeated id', criteria: [criterion, criterion], testText: createTest('DEMO-1'), problem: `${spec}: DEMO-1 is used twice` },
    { name: 'an id that does not match its file', criteria: [{ ...criterion, id: 'OTHER-1' }], testText: createTest('OTHER-1'), problem: `${spec}: OTHER-1 must start with "DEMO-"` },
    { name: 'a skipped test', criteria: [criterion], testText: createTest('DEMO-1', ['test', 'skip'].join('.')), problem: `${testFile}: a test is skipped` },
  ])('reports $name', ({ criteria, testText, problem }) => {
    expect(check(createSpec(criteria), testText)).toEqual([problem]);
  });
});
