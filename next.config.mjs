/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep server-only packages out of the client bundle as the app grows.
  serverExternalPackages: ["drizzle-orm"],
  // Hide the floating dev overlay badge so it doesn't distract on auth/marketing.
  devIndicators: false,
};

export default nextConfig;
