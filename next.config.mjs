/** @type {import('next').NextConfig} */
const nextConfig = {
  // Builds plain files into `out`, for GitHub Pages. Redirects and other server features are not available.
  output: 'export',
  // Pages become folders with an index.html, which any static host serves the same way.
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
