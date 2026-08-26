import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const serverDirectory = resolve('dist', 'server');
const workerEntry = `const securityHeaders = {
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN'
};

function withSecurityHeaders(response) {
  const nextResponse = new Response(response.body, response);
  for (const [name, value] of Object.entries(securityHeaders)) {
    nextResponse.headers.set(name, value);
  }
  return nextResponse;
}

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== 'GET') {
      return withSecurityHeaders(response);
    }

    const url = new URL(request.url);
    if (url.pathname.includes('.')) return withSecurityHeaders(response);

    const fallbackUrl = new URL('/index.html', request.url);
    const fallbackRequest = new Request(fallbackUrl, request);
    return withSecurityHeaders(await env.ASSETS.fetch(fallbackRequest));
  }
};
`;

await mkdir(serverDirectory, { recursive: true });
await writeFile(resolve(serverDirectory, 'index.js'), workerEntry, 'utf8');
