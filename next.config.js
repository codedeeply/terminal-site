module.exports = {
  assetPrefix: '.',
  images: {
    // The site does not use next/image; disable the optimizer endpoint
    // (source of GHSA-2xp9-vwfh-vxw4 / GHSA-2464-fhr4-w9xw).
    unoptimized: true,
  },
};
