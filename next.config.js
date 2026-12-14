/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // Never include the engineering routes/RSC in a default (production) build.
  pageExtensions: process.env.SINGOLAB_HOUSE_PREVIEW === '1'
    ? ['house.tsx', 'tsx', 'ts', 'jsx', 'js']
    : ['tsx', 'ts', 'jsx', 'js'],
};

module.exports = nextConfig;
