import { extname } from 'node:path';

const types: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
};

/** The address of the CMS page. */
export const base = '/admin/';

/** Finds the built CMS file for an address, and its content type. Returns `undefined` for any other address. */
export const findFile = <Content>(files: Map<string, Content>, url: string): { type: string; content: Content } | undefined => {
  const path = url.replace(/[?#].*$/, '');

  if (path !== base.slice(0, -1) && !path.startsWith(base)) {
    return undefined;
  }

  const name = path.slice(base.length) === '' ? 'index.html' : path.slice(base.length);
  const content = files.get(name);

  return content === undefined ? undefined : { type: types[extname(name)] ?? 'application/octet-stream', content };
};
