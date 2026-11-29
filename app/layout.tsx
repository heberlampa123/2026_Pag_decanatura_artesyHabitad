import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import DynamicFavicon from '@/components/dynamic-favicon';
import ServerStatusBanner from '@/components/server-status-banner';
import { ThemeBrandProvider } from '@/components/theme-brand-provider';
import './globals.css';

const _geist = Geist({ subsets: ['latin'] });
const _geistMono = Geist_Mono({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ÁREA DE CIENCIAS Y ARTES - UPEA',
  description: 'Universidad Pública de El Alto · Decanatura de Ciencias y Artes',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground min-h-screen flex flex-col transition-colors duration-300">
        <ThemeBrandProvider>
          <DynamicFavicon />
          <ServerStatusBanner />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </ThemeBrandProvider>
      </body>
    </html>
  );
}
