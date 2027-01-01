import { appendFileSync } from 'node:fs';
import { isCmsDraft } from './pr-check.ts';
import { readPullRequest } from './read-pull-request.ts';

const output = process.env['GITHUB_OUTPUT'];

if (output === undefined) {
  throw new Error('GITHUB_OUTPUT is missing. This script runs only in GitHub Actions.');
}

appendFileSync(output, `is-draft=${String(isCmsDraft(readPullRequest()))}\n`);
