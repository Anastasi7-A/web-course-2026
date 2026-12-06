/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ['better-sqlite3'],
    outputFileTracingIncludes: {
        '/api/**': ['./node_modules/better-sqlite3/**/*'],
    },
    agentRules: false,
    experimental: { agentUpgrade: false },
};

export default nextConfig;