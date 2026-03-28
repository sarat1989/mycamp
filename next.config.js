/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/main/index.html',
        permanent: false,
      },
    ];
  },
};
module.exports = nextConfig;
