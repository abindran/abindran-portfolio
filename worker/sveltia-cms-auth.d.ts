declare module 'sveltia-cms-auth/src/index.js' {
  const service: { fetch: (request: Request, env: { ALLOWED_DOMAINS: string; GITHUB_CLIENT_ID: string; GITHUB_CLIENT_SECRET: string }) => Promise<Response> };

  export default service;
}
