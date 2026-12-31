import { checkSkillLinks, createSkillLinks } from './skill-links.ts';

const changes = createSkillLinks('.');
const problems = checkSkillLinks('.');

process.stdout.write(`${changes.length === 0 ? 'No links to change.' : changes.join('\n')}\n`);

if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`);
  process.exitCode = 1;
}
