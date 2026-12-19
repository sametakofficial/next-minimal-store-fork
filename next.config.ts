import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Static export served by nginx; images are pre-sized webp in public/img.
  output: 'export',
  images: {
    unoptimized: true,
  },
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
