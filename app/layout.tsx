import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SITE_URL } from './seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'BENDS Digital Studio',
  verification: { google: 'e17LNbRKWUyrWSbiP2zxttA2NonuDIc9FaZoaeSEJKY' },
  robots: { index: true, follow: true },
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#080808' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
