import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // @repo/ui ships as TypeScript source, so Next has to compile it.
  transpilePackages: ['@repo/ui'],
  typescript: {
    // Next type-checks through TypeScript's JS compiler API, which TypeScript 7
    // doesn't have. `npm run typecheck` does it, and turbo runs that before build.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
