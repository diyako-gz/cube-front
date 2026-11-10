/** @type {import('next').NextConfig} */
const nextConfig = {
  // a small self-contained server for Docker (used by front/Dockerfile)
  output: "standalone",
};
export default nextConfig;
