/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true
  },
  reactStrictMode: true,
  eslint: {
    dirs: [
      'app',
      'components',
      'lib',
      'tests'
    ]
  }
};

export default nextConfig;
