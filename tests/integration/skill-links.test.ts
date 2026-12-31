import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';
import { checkSkillLinks, createSkillLinks } from '../../SDD/_shared/scripts/skill-links';

const createProject = (skills: string[]): string => {
  const root = mkdtempSync(join(tmpdir(), 'skill-links-'));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });

  for (const name of skills) {
    mkdirSync(join(root, 'SDD/_shared/skills', name), { recursive: true });
    writeFileSync(join(root, 'SDD/_shared/skills', name, 'SKILL.md'), name);
  }

  mkdirSync(join(root, '.claude/skills'), { recursive: true });

  return root;
};

test('links every skill', () => {
  const root = createProject(['first', 'second']);

  expect(checkSkillLinks(root)).toHaveLength(2);
  expect(createSkillLinks(root)).toEqual(['Linked first', 'Linked second']);
  expect(readFileSync(join(root, '.claude/skills/first/SKILL.md'), 'utf8')).toBe('first');
  expect(checkSkillLinks(root)).toEqual([]);
});

test('changes nothing when every skill is linked', () => {
  const root = createProject(['first', 'second']);

  createSkillLinks(root);

  expect(createSkillLinks(root)).toEqual([]);
});

test('creates the link folder', () => {
  const root = createProject(['first']);

  rmSync(join(root, '.claude'), { recursive: true });

  expect(checkSkillLinks(root)).toHaveLength(1);
  expect(existsSync(join(root, '.claude'))).toBe(false);
  expect(createSkillLinks(root)).toEqual(['Linked first']);
});

test('corrects a link to the wrong skill', () => {
  const root = createProject(['first', 'second']);

  symlinkSync('../../SDD/_shared/skills/second', join(root, '.claude/skills/first'));
  createSkillLinks(root);

  expect(readlinkSync(join(root, '.claude/skills/first'))).toBe('../../SDD/_shared/skills/first');
});

test('removes the link of a deleted skill', () => {
  const root = createProject(['first']);

  createSkillLinks(root);
  symlinkSync('../../SDD/_shared/skills/deleted', join(root, '.claude/skills/deleted'));

  expect(checkSkillLinks(root)).toEqual(['.claude/skills/deleted links to a skill that does not exist, so run "node SDD/_shared/scripts/link-skills.ts"']);
  expect(createSkillLinks(root)).toEqual(['Removed deleted']);
});

test('leaves files that are not skill links alone', () => {
  const root = createProject(['second']);

  mkdirSync(join(root, '.claude/skills/personal'));
  symlinkSync('../../elsewhere', join(root, '.claude/skills/other'));

  expect(createSkillLinks(root)).toEqual(['Linked second']);
  expect(existsSync(join(root, '.claude/skills/personal'))).toBe(true);
  expect(readlinkSync(join(root, '.claude/skills/other'))).toBe('../../elsewhere');
});

test('reports a folder that blocks a skill link', () => {
  const root = createProject(['first']);

  mkdirSync(join(root, '.claude/skills/first'));
  writeFileSync(join(root, '.claude/skills/first/SKILL.md'), 'copy');

  expect(createSkillLinks(root)).toEqual([]);
  expect(readFileSync(join(root, '.claude/skills/first/SKILL.md'), 'utf8')).toBe('copy');
  expect(checkSkillLinks(root)).toEqual(['.claude/skills/first is not a link to SDD/_shared/skills/, so move or delete it yourself']);
});
