import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { rmSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { expect, onTestFinished, test } from 'vitest';
import { astro, configOptions, createProject } from '../browser/project.ts';

const isTestSetting = (name: string): boolean => name.startsWith('VITEST') || name === 'NODE_ENV';
const ownEnvironment = Object.fromEntries(Object.entries(process.env).filter(([name]) => !isTestSetting(name)));

const startDevServer = async (): Promise<string> => {
  const root = createProject();
  const server = spawn(astro, ['dev', ...configOptions, '--host', '127.0.0.1', '--port', '4323', '--ignore-lock'], { cwd: root, env: { ...ownEnvironment, NO_COLOR: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });

  onTestFinished(async () => {
    if (server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }

    rmSync(root, { recursive: true, force: true });
  });

  for await (const line of createInterface(server.stdout)) {
    const address = /http:\/\/127\.0\.0\.1:\d+/.exec(line)?.[0];

    if (address !== undefined) {
      server.stdout.resume();

      return address;
    }
  }

  throw new Error('The dev server did not start.');
};

test('SHARED-13: shows the page for a missing address on the dev server too', { timeout: 60_000 }, async () => {
  const response = await fetch(`${await startDevServer()}/blog/missing/`);

  expect(response.status).toBe(404);
  expect(await response.text()).toContain('<title>Page not found</title>');
});
