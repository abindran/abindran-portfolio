import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { git, readLatestVersion, writeVersion } from './git.ts';

const content = 'src/content';
const folder = process.argv[2];
const version = readLatestVersion();

if (folder === undefined) {
  throw new Error('Name the folder for the site.');
}

if (version === undefined) {
  process.stdout.write('There is no version yet, so there is nothing to publish.\n');
} else {
  const newest = git('rev-parse', 'HEAD');

  git('worktree', 'add', '--detach', folder, version);
  rmSync(join(folder, content), { recursive: true, force: true });

  if (git('ls-tree', '--name-only', newest, content) !== '') {
    git('-C', folder, 'checkout', newest, '--', content);
  }

  writeVersion(version);
}
