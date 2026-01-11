import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Fix for multiple lockfiles warning
  outputFileTracingRoot: __dirname,
  // Configure image domains for Supabase Storage
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  // Increase API timeout for slower operations
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
  // Configure API routes
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0',
          },
        ],
      },
    ]
  },
};

export default nextConfig;
