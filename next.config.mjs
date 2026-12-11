/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the site is plain files, so Cloudflare Pages can host it for free.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
