import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import worker from '../../worker/index.ts';

const settings: unknown = JSON.parse(readFileSync('wrangler.json', 'utf8'));
const env = { ALLOWED_DOMAINS: 'abindran.com', ASSETS: { fetch: async (): Promise<Response> => Promise.resolve(new Response('From the files', { status: 404 })) }, GITHUB_CLIENT_ID: 'test-id', GITHUB_CLIENT_SECRET: 'test-secret' };

const open = async (path: string, init?: RequestInit): Promise<Response> => worker.fetch(new Request(`https://abindran.com${path}`, init), env);

describe('worker', () => {
  test('sends the owner to GitHub to sign in', async () => {
    const response = await open('/auth?provider=github&site_id=abindran.com');
    const address = new URL(response.headers.get('Location') ?? '');

    expect(response.status).toBe(302);
    expect(address.origin + address.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(address.searchParams.get('client_id')).toBe('test-id');
    expect(address.href).not.toContain('test-secret');
  });

  test.each(['example.com', 'abindran.com.example.com', 'notabindran.com', ''])('CMS-21: refuses to sign in for "%s"', async (site) => {
    const response = await open(`/auth?provider=github&site_id=${site}`);

    expect(response.status).toBe(200);
    expect(await response.text()).toContain('UNSUPPORTED_DOMAIN');
  });

  test('CMS-21: refuses to renew access for another website', async () => {
    const response = await open('/auth', { method: 'POST', headers: { Origin: 'https://example.com' }, body: '{}' });

    expect(response.status).toBe(403);
  });

  test('CMS-21: allows only the site itself in the settings', () => {
    expect(settings).toMatchObject({ vars: { ALLOWED_DOMAINS: 'abindran.com' } });
  });

  test('refuses a callback that it did not start', async () => {
    expect(await (await open('/callback?code=code&state=state')).text()).toContain('CSRF_DETECTED');
  });

  test.each(['/', '/missing/', '/auth/', '/oauth/authorize'])('leaves "%s" to the files', async (path) => {
    expect(await (await open(path)).text()).toBe('From the files');
  });
});
