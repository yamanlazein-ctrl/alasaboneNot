import type { NextConfig } from 'next';

const root = process.cwd();
const config: NextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  // Allow Cloudflare Quick Tunnel hosts in dev (avoids blocked cross-origin requests)
  allowedDevOrigins: ['*.trycloudflare.com'],
};
export default config;
