/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development';

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'apiadministrador.upea.bo',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'archivosminio.upea.bo',
        pathname: '/**',
      },
    ],
  },
  poweredByHeader: false,
  productionBrowserSourceMaps: false,

  async headers() {
    // En desarrollo, React 19 y Turbopack requieren 'unsafe-eval' y conexiones ws:/http: para Fast Refresh y callstacks
    const scriptSrc = isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com"
      : "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com";

    // El navegador ya no llama a apiadministrador.upea.bo: usa el proxy interno /api/upea ('self').
    // En producción solo se permite el propio portal y la analítica de Vercel.
    const connectSrc = isDev
      ? "connect-src 'self' http: https: ws: wss: https://vitals.vercel-insights.com https://va.vercel-scripts.com"
      : "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com";

    const cspDirectives = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https:",
      "style-src 'self' 'unsafe-inline' https:",
      scriptSrc,
      connectSrc,
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://maps.google.com https://apiadministrador.upea.bo https://archivosminio.upea.bo",
      "media-src 'self' https: blob:",
      ...(isDev ? [] : ["upgrade-insecure-requests"]),
    ];

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspDirectives.join('; '),
          },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
