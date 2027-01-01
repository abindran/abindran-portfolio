import { execFileSync } from 'node:child_process';
import type { PullRequest } from './pr-check.ts';

/** Reads the pull request that CI runs for. CI checks out its merge commit, whose first parent is the target branch. */
export const readPullRequest = (): PullRequest => {
  const { GITHUB_HEAD_REF: branch = '', GITHUB_REPOSITORY: repository = '', PR_SOURCE: source = '' } = process.env;
  const files = execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD'], { encoding: 'utf8' });

  return { branch, files: files.split('\0').filter((file) => file !== ''), repository, source };
};
