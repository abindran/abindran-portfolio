import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, onTestFinished, test } from 'vitest';
import { parse } from 'yaml';

const post = 'src/content/posts/en/first/index.md';
const code = 'src/blog.ts';

interface Result {
  error: string;
  output: string;
  status: number | null;
}

class Repository {
  readonly root = mkdtempSync(join(tmpdir(), 'hosting-'));
  readonly folder = join(this.root, 'repository');
  readonly site = join(this.root, 'site');

  constructor() {
    onTestFinished(() => {
      rmSync(this.root, { recursive: true });
    });
    mkdirSync(this.folder);
    this.git('init', '--quiet', '--initial-branch', 'main');
  }

  git(...args: string[]): void {
    execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args], { cwd: this.folder });
  }

  commit(files: Record<string, string | undefined>): void {
    for (const [name, text] of Object.entries(files)) {
      const path = join(this.folder, name);

      if (text === undefined) {
        rmSync(path);
      } else {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
      }
    }

    this.git('add', '--all');
    this.git('commit', '--quiet', '--message', 'Change');
  }

  run(script: string, ...args: string[]): Result {
    const output = join(this.root, 'output.txt');

    writeFileSync(output, '');

    const { status, stderr } = spawnSync('node', [resolve(script), ...args], { cwd: this.folder, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: output } });

    return { error: stderr, output: readFileSync(output, 'utf8'), status };
  }

  readSite(path: string): string | undefined {
    const file = join(this.site, path);

    return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
  }
}

describe('prepare-site', () => {
  test('HOSTING-4: takes the newest posts without a new version', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'released', [post]: 'old', 'src/content/posts/en/gone/index.md': 'gone' });
    repository.git('tag', 'v1.0.0');
    repository.commit({ [post]: 'new', 'src/content/posts/en/second/index.md': 'second', 'src/content/posts/en/gone/index.md': undefined });

    expect(repository.run('scripts/prepare-site.ts', repository.site)).toMatchObject({ output: 'version=v1.0.0\n', status: 0 });
    expect(repository.readSite(post)).toBe('new');
    expect(repository.readSite('src/content/posts/en/second/index.md')).toBe('second');
    expect(repository.readSite('src/content/posts/en/gone/index.md')).toBeUndefined();
  });

  test('HOSTING-7: keeps the code of the latest version', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'first' });
    repository.git('tag', 'v1.9.0');
    repository.commit({ [code]: 'released' });
    repository.git('tag', 'v1.10.0');
    repository.commit({ [code]: 'unreleased', 'src/new.ts': 'unreleased', [post]: 'new' });

    expect(repository.run('scripts/prepare-site.ts', repository.site)).toMatchObject({ output: 'version=v1.10.0\n', status: 0 });
    expect(repository.readSite(code)).toBe('released');
    expect(repository.readSite('src/new.ts')).toBeUndefined();
    expect(repository.readSite(post)).toBe('new');
  });

  test('HOSTING-6: leaves out drafts on other branches', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'released', [post]: 'published' });
    repository.git('tag', 'v1.0.0');
    repository.git('switch', '--quiet', '--create', 'cms/posts/first');
    repository.commit({ [post]: 'draft' });
    repository.git('switch', '--quiet', 'main');

    expect(repository.run('scripts/prepare-site.ts', repository.site).status).toBe(0);
    expect(repository.readSite(post)).toBe('published');
  });

  test('accepts a blog whose last post was deleted', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'released', [post]: 'old' });
    repository.git('tag', 'v1.0.0');
    repository.commit({ [post]: undefined });

    expect(repository.run('scripts/prepare-site.ts', repository.site).status).toBe(0);
    expect(repository.readSite(code)).toBe('released');
    expect(repository.readSite(post)).toBeUndefined();
  });

  test('prepares nothing before the first version', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'unreleased' });

    expect(repository.run('scripts/prepare-site.ts', repository.site)).toMatchObject({ output: '', status: 0 });
    expect(existsSync(repository.site)).toBe(false);
  });
});

describe('find-next-version', () => {
  test('HOSTING-8: finds the next number after a code change', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'released' });
    repository.git('tag', 'v1.2.3');
    repository.commit({ [code]: 'new' });

    expect(repository.run('scripts/find-next-version.ts', 'minor')).toMatchObject({ output: 'version=v1.3.0\n', status: 0 });
  });

  test.each([post, 'SDD/AI_ROOT.md', 'wiki/Home.md', 'tests/unit/blog.test.ts', '.github/workflows/ci.yml'])('HOSTING-9: refuses a version when only %s changed', (file) => {
    const repository = new Repository();

    repository.commit({ [code]: 'released' });
    repository.git('tag', 'v1.0.0');
    repository.commit({ [file]: 'new' });

    const { error, output, status } = repository.run('scripts/find-next-version.ts', 'patch');

    expect(status).toBe(1);
    expect(output).toBe('');
    expect(error).toContain('No code has changed since v1.0.0');
  });

  test('refuses an unknown step', () => {
    const repository = new Repository();

    repository.commit({ [code]: 'new' });

    expect(repository.run('scripts/find-next-version.ts', 'huge').status).toBe(1);
  });
});

describe('workflows', () => {
  const read = (name: string): unknown => parse(readFileSync(`.github/workflows/${name}.yml`, 'utf8'));

  test('HOSTING-4: publishes the site when content reaches the main branch', () => {
    expect(read('deploy')).toMatchObject({ on: { push: { branches: ['main'], paths: ['src/content/**'] } } });
  });

  test('HOSTING-7: does nothing else on a push', () => {
    expect(read('release')).not.toHaveProperty('on.push');
  });

  test('HOSTING-8: creates a GitHub Release with generated notes for the new tag', () => {
    expect(read('release')).toMatchObject({ jobs: { github: { needs: ['version', 'tag'], steps: [{ run: 'gh release create "$VERSION" --verify-tag --generate-notes --title "$VERSION"' }] } } });
  });

  test('HOSTING-10: creates a version only after the checks pass', () => {
    expect(read('release')).toMatchObject({ jobs: { check: { needs: 'version', uses: './.github/workflows/ci.yml' }, tag: { needs: ['version', 'check'] } } });
    expect(read('release')).not.toHaveProperty('jobs.tag.if');
  });

  test('HOSTING-11: publishes the site only after the GitHub Release exists', () => {
    expect(read('release')).toMatchObject({ jobs: { deploy: { needs: 'github', uses: './.github/workflows/deploy.yml' } } });
    expect(read('release')).not.toHaveProperty('jobs.deploy.if');
  });
});
