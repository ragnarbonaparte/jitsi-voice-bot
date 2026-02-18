/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
  webpack: (config, { isServer }) => {
    config.externals.push({
      'jitsi-meet': 'jitsiMeet',
    });
    return config;
  },
};

module.exports = nextConfig;
