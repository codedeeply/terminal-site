/** @type {import('next').NextConfig} */
module.exports = {
  // Fully client-side site: build to static files in out/ and serve them
  // without a Node server.
  output: 'export',
  assetPrefix: '.',
  images: {
    // Required by static export; the site does not use next/image.
    unoptimized: true,
  },
};
