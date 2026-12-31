import { existsSync, globSync, lstatSync, mkdirSync, readdirSync, readlinkSync, symlinkSync, unlinkSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

type LinkState = 'blocked' | 'correct' | 'missing' | 'wrong';

const skillFolder = 'SDD/_shared/skills';
const linkFolder = '.claude/skills';
const targetFolder = `../../${skillFolder}/`;

const readSkills = (root: string): string[] =>
  globSync(`${skillFolder}/*/SKILL.md`, { cwd: root })
    .map((file) => basename(dirname(file)))
    .sort((a, b) => a.localeCompare(b));

const readLinkState = (root: string, name: string): LinkState => {
  const path = join(root, linkFolder, name);
  const stats = lstatSync(path, { throwIfNoEntry: false });

  if (stats === undefined) {
    return 'missing';
  }

  if (!stats.isSymbolicLink() || !readlinkSync(path).startsWith(targetFolder)) {
    return 'blocked';
  }

  return readlinkSync(path) === `${targetFolder}${name}` ? 'correct' : 'wrong';
};

const readStaleLinks = (root: string, skills: string[]): string[] => {
  if (!existsSync(join(root, linkFolder))) {
    return [];
  }

  return readdirSync(join(root, linkFolder), { withFileTypes: true })
    .filter((entry) => entry.isSymbolicLink() && !skills.includes(entry.name) && readlinkSync(join(root, linkFolder, entry.name)).startsWith(targetFolder))
    .map((entry) => entry.name);
};

const describeBlocked = (name: string): string => `${linkFolder}/${name} is not a link to ${skillFolder}/, so move or delete it yourself`;

/** Reports the skills in `SDD/_shared/skills/` that `.claude/skills/` does not link to correctly, and links to skills that no longer exist. */
export const checkSkillLinks = (root: string): string[] => {
  const skills = readSkills(root);
  const problems = skills.flatMap((name) => {
    const state = readLinkState(root, name);

    if (state === 'correct') {
      return [];
    }

    return [state === 'blocked' ? describeBlocked(name) : `${linkFolder}/${name} is ${state}, so run "node SDD/_shared/scripts/link-skills.ts"`];
  });

  return [...problems, ...readStaleLinks(root, skills).map((name) => `${linkFolder}/${name} links to a skill that does not exist, so run "node SDD/_shared/scripts/link-skills.ts"`)];
};

/** Links every skill in `SDD/_shared/skills/` from `.claude/skills/` and removes links to skills that no longer exist. It never touches anything else there. Returns what it changed. */
export const createSkillLinks = (root: string): string[] => {
  const skills = readSkills(root);
  const stale = readStaleLinks(root, skills);
  const states = skills.map((name) => ({ name, state: readLinkState(root, name) }));
  const outdated = states.filter(({ state }) => state === 'missing' || state === 'wrong');

  mkdirSync(join(root, linkFolder), { recursive: true });

  for (const name of [...stale, ...outdated.filter(({ state }) => state === 'wrong').map((link) => link.name)]) {
    unlinkSync(join(root, linkFolder, name));
  }

  for (const { name } of outdated) {
    symlinkSync(`${targetFolder}${name}`, join(root, linkFolder, name));
  }

  return [...outdated.map(({ name }) => `Linked ${name}`), ...stale.map((name) => `Removed ${name}`)];
};
