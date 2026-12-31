import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const configFile = 'test.config.mjs';

/** The Astro command of this repository. */
export const astro = resolve('node_modules/.bin/astro');

/** The options that make Astro use the configuration of a temporary project. */
export const configOptions = ['--config', configFile];

/** Copies the site without its content to a temporary folder, and returns the folder. */
export const createProject = (): string => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'browser-tests-')));
  const content = resolve('src/content');

  for (const path of ['astro.config.mjs', 'cms', 'package.json', 'public', 'src', 'tsconfig.json']) {
    cpSync(path, join(root, path), { recursive: true, filter: (source) => resolve(source) !== content });
  }

  symlinkSync(resolve('node_modules'), join(root, 'node_modules'));
  writeFileSync(join(root, configFile), "import config from './astro.config.mjs';\nexport default { ...config, cacheDir: './cache' };\n");

  return root;
};

/** Builds a temporary project. Returns what Astro printed if the build failed. */
export const buildProject = (root: string): string | undefined => {
  const build = spawnSync(astro, ['build', ...configOptions], { cwd: root, encoding: 'utf8' });

  return build.status === 0 ? undefined : `${build.stdout}${build.stderr}`;
};

/** Builds a temporary copy of the site with these files, and deletes it. Returns what Astro printed if the build failed. */
export const buildWith = (files: Map<string, Uint8Array>): string | undefined => {
  const root = createProject();

  try {
    for (const [path, data] of files) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), data);
    }

    return buildProject(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};
