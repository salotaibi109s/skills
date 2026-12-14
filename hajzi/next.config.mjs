/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  // Logo uploads go through a server action; the logo itself is capped at 1 MB in lib/logo.ts.
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
};
export default nextConfig;
