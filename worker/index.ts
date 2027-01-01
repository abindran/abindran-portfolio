import signIn from 'sveltia-cms-auth/src/index.js';

/** The settings that Cloudflare passes to the worker. */
export interface Env {
  ALLOWED_DOMAINS: string;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}

const signInPaths = ['/auth', '/callback'];

/** Signs the owner in to the CMS, and leaves every other address to the files of the site. */
export default {
  fetch: async (request: Request, env: Env): Promise<Response> => (signInPaths.includes(new URL(request.url).pathname) ? signIn.fetch(request, env) : env.ASSETS.fetch(request)),
};
