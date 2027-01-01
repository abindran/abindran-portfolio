import { git, readLatestVersion, writeVersion } from './git.ts';
import { getNextVersion, isVersionStep } from './versions.ts';

const otherFiles = ['.github', 'SDD', 'src/content', 'tests', 'wiki'];

const step = process.argv[2] ?? '';
const latest = readLatestVersion();

if (!isVersionStep(step)) {
  throw new Error('Choose major, minor, or patch.');
}

if (latest !== undefined && git('diff', '--name-only', latest, 'HEAD', '--', '.', ...otherFiles.map((path) => `:!${path}`)) === '') {
  throw new Error(`No code has changed since ${latest}, so it needs no new version.`);
}

writeVersion(getNextVersion(latest, step));
