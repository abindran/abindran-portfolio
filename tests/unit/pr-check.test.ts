import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { hasConfirmedTests, isCmsDraft } from '../../scripts/pr-check';

describe.each(['.github/pull_request_template.md', '.github/PULL_REQUEST_TEMPLATE/bugfix.md'])('%s', (file) => {
  const template = readFileSync(file, 'utf8');

  test('is rejected while the box is empty', () => {
    expect(hasConfirmedTests(template)).toBe(false);
  });

  test.each(['[x]', '[X]'])('is accepted once the box is %s', (box) => {
    expect(hasConfirmedTests(template.replace('[ ]', box))).toBe(true);
  });

  test('is accepted with the line endings that GitHub sends', () => {
    expect(hasConfirmedTests(template.replace('[ ]', '[x]').replaceAll('\n', '\r\n'))).toBe(true);
  });
});

test.each(['', 'I ran `pnpm test` on my machine', '- [x] Another box\n- [ ] I ran `pnpm test` on my machine'])('rejects %j', (description) => {
  expect(hasConfirmedTests(description)).toBe(false);
});

describe('isCmsDraft', () => {
  const draft = { branch: 'cms/posts/my-post', files: ['src/content/posts/en/my-post/index.md', 'src/content/posts/en/my-post/cover.png'], repository: 'owner/site', source: 'owner/site' };

  test('CMS-18: accepts a draft', () => {
    expect(isCmsDraft(draft)).toBe(true);
  });

  test.each([
    { name: 'another branch', change: { branch: 'feature__cms_admin' } },
    { name: 'a branch with cms/ inside its name', change: { branch: 'feature/cms/posts' } },
    { name: 'no branch', change: { branch: '' } },
    { name: 'a copy of the repository', change: { source: 'someone-else/site' } },
    { name: 'an unknown repository', change: { source: '' } },
    { name: 'a change outside the content', change: { files: [...draft.files, 'src/blog.ts'] } },
    { name: 'a similar folder', change: { files: ['src/content.config.ts'] } },
    { name: 'no changed files', change: { files: [] } },
  ])('rejects $name', ({ change }) => {
    expect(isCmsDraft({ ...draft, ...change })).toBe(false);
  });
});
