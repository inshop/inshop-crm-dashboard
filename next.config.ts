import type { NextConfig } from 'next';

// The standalone output is the folder the image runs: a server.js with its own packages.
const nextConfig: NextConfig = {
  output: 'standalone',
};

export default nextConfig;
