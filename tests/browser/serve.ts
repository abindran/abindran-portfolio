import { spawn } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { astro, buildProject, configOptions, createProject } from './project.ts';

const root = createProject();

const stop = (code: number): void => {
  rmSync(root, { recursive: true, force: true });
  process.exit(code);
};

cpSync('tests/browser/content', join(root, 'src/content'), { recursive: true });

const problem = buildProject(root);

if (problem !== undefined) {
  process.stderr.write(problem);
  stop(1);
}

const server = spawn(astro, ['preview', ...configOptions, '--host', '127.0.0.1', '--port', '4322', '--ignore-lock'], { cwd: root, stdio: 'inherit' });

server.on('exit', (code) => {
  stop(code ?? 0);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.kill();
  });
}
