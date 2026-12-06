/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Old routes from the first version of the app.
    return [
      { source: "/deposit", destination: "/add-money", permanent: true },
      { source: "/P2P", destination: "/send", permanent: true },
      { source: "/login", destination: "/auth/signin", permanent: true },
    ];
  },
};

export default nextConfig;
