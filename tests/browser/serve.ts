import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = realpathSync(mkdtempSync(join(tmpdir(), 'browser-tests-')));
const astro = resolve('node_modules/.bin/astro');
const content = resolve('src/content');
const configFile = 'test.config.mjs';

const stop = (code: number): void => {
  rmSync(root, { recursive: true, force: true });
  process.exit(code);
};

for (const path of ['astro.config.mjs', 'package.json', 'public', 'src', 'tsconfig.json']) {
  cpSync(path, join(root, path), { recursive: true, filter: (source) => resolve(source) !== content });
}

cpSync('tests/browser/content', join(root, 'src/content'), { recursive: true });
symlinkSync(resolve('node_modules'), join(root, 'node_modules'));
writeFileSync(join(root, configFile), "import config from './astro.config.mjs';\nexport default { ...config, cacheDir: './cache' };\n");

const build = spawnSync(astro, ['build', '--config', configFile], { cwd: root, encoding: 'utf8' });

if (build.status !== 0) {
  process.stderr.write(`${build.stdout}${build.stderr}`);
  stop(1);
}

const server = spawn(astro, ['preview', '--config', configFile, '--host', '127.0.0.1', '--port', '4322', '--ignore-lock'], { cwd: root, stdio: 'inherit' });

server.on('exit', (code) => {
  stop(code ?? 0);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.kill();
  });
}
