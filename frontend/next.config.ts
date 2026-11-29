import path from 'node:path';
import { config } from 'dotenv';
import type { NextConfig } from 'next';

config({ path: path.resolve(process.cwd(), '../.env') });

const nextConfig: NextConfig = {
  transpilePackages: ['@basesales/backend'],
  turbopack: { root: path.resolve(process.cwd(), '..') },
};

export default nextConfig;
