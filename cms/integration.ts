import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { build } from 'vite';
import { base, findFile } from './files.ts';

type Files = Map<string, string | Uint8Array>;

const buildFiles = async (isLive: boolean): Promise<Files> => {
  const result = await build({
    root: fileURLToPath(new URL('.', import.meta.url)),
    base,
    configFile: false,
    define: { 'import.meta.env.PROD': String(isLive) },
    logLevel: 'error',
    build: { write: false, chunkSizeWarningLimit: 4000 },
  });
  const outputs = Array.isArray(result) ? result : [result];

  return new Map(outputs.flatMap((bundle) => ('output' in bundle ? bundle.output : [])).map((file) => [file.fileName, file.type === 'chunk' ? file.code : file.source]));
};

/** Adds the CMS at `/admin/` to the built site and the dev server. */
export const cms = (): AstroIntegration => ({
  name: 'cms',
  hooks: {
    'astro:server:setup': ({ server }): void => {
      let files: Promise<Files> | undefined;

      server.middlewares.use((request, response, next) => {
        if (request.url?.startsWith(base.slice(0, -1)) !== true) {
          next();

          return;
        }

        files ??= buildFiles(false);
        files
          .then((built) => {
            const file = findFile(built, request.url ?? '');

            if (file === undefined) {
              next();
            } else {
              response.setHeader('Content-Type', file.type);
              response.end(file.content);
            }
          })
          .catch(next);
      });
    },
    'astro:build:done': async ({ dir }): Promise<void> => {
      for (const [name, content] of await buildFiles(true)) {
        const path = fileURLToPath(new URL(`.${base}${name}`, dir));

        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
      }
    },
  },
});
