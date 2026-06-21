/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep server-only packages out of the client bundle as the app grows.
  serverExternalPackages: ["drizzle-orm"],
};

export default nextConfig;
