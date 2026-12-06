import type { NextConfig } from 'next';

const root = process.cwd();
const config: NextConfig = { turbopack: { root }, outputFileTracingRoot: root };
export default config;
