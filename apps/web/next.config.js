/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@grana-ai/shared', '@grana-ai/supabase'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
};

module.exports = nextConfig;
