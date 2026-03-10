/** @type {import('next').NextConfig} */

console.log("STEP1: DATABASE_URL in next.config =", process.env.DATABASE_URL);

const nextConfig = {
  output: "standalone",
};

export default nextConfig;
