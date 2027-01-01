import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { getFileInfo } from 'prettier';
import { expect, onTestFinished, test } from 'vitest';

const post = 'src/content/posts/en/my-post/index.md';

const runScript = (script: string, files: string[], branch: string): { output: string; status: number | null } => {
  const root = mkdtempSync(join(tmpdir(), 'cms-draft-'));
  const output = join(root, 'output.txt');
  const git = (...args: string[]): string => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8' });

  onTestFinished(() => {
    rmSync(root, { recursive: true });
  });
  git('init', '--quiet');
  git('commit', '--quiet', '--allow-empty', '--message', 'Start');

  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), 'Text.\n');
  }

  git('add', '.');
  git('commit', '--quiet', '--message', 'Change');
  writeFileSync(output, '');

  const { status } = spawnSync('node', [resolve(script)], { cwd: root, env: { ...process.env, GITHUB_HEAD_REF: branch, GITHUB_OUTPUT: output, GITHUB_REPOSITORY: 'owner/site', PR_BODY: '', PR_SOURCE: 'owner/site' } });

  return { output: readFileSync(output, 'utf8'), status };
};

test.each([
  { name: 'a draft', files: [post], branch: 'cms/posts/my-post', isDraft: true },
  { name: 'a name with other letters', files: ['src/content/posts/en/é ü/index.md'], branch: 'cms/posts/é-ü', isDraft: true },
  { name: 'a draft that also changes code', files: [post, 'src/blog.ts'], branch: 'cms/posts/my-post', isDraft: false },
  { name: 'another branch', files: [post], branch: 'feature__posts', isDraft: false },
])('tells CI about $name', ({ branch, files, isDraft }) => {
  expect(runScript('scripts/find-cms-draft.ts', files, branch)).toEqual({ output: `is-draft=${String(isDraft)}\n`, status: 0 });
});

test.each([
  { name: 'CMS-18: accepts a draft without the Testing box', files: [post], status: 0 },
  { name: 'requires the Testing box when a draft also changes code', files: [post, 'src/blog.ts'], status: 1 },
])('$name', ({ files, status }) => {
  expect(runScript('scripts/check-pr.ts', files, 'cms/posts/my-post').status).toBe(status);
});

test('leaves the formatting of posts to the owner', async () => {
  const { ignored } = await getFileInfo(post, { ignorePath: '.prettierignore' });

  expect(ignored).toBe(true);
});
