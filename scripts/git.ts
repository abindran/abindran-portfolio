import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { findLatestVersion } from './versions.ts';

/** Runs Git and returns what it prints. */
export const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8' }).trim();

/** Finds the latest version of this repository. */
export const readLatestVersion = (): string | undefined => findLatestVersion(git('tag', '--list').split('\n'));

/** Passes a version to the next steps of a GitHub Actions workflow. */
export const writeVersion = (version: string): void => {
  const output = process.env['GITHUB_OUTPUT'];

  if (output === undefined) {
    throw new Error('GITHUB_OUTPUT is missing. This script runs only in GitHub Actions.');
  }

  appendFileSync(output, `version=${version}\n`);
};
