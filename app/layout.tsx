import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bends-digital-studio.vercel.app';
export const metadata: Metadata = { metadataBase: new URL(siteUrl), title: 'BENDS — Digital Design & Development', description: 'Custom websites and digital experiences built around each business.', alternates: { canonical: '/', languages: { en: '/', ka: '/ka' } }, openGraph: { title: 'BENDS — Digital Design & Development', description: 'Custom websites and digital experiences built around each business.', type: 'website', images: ['/og-image.svg'] }, twitter: { card: 'summary_large_image' }, robots: { index: true, follow: true }, manifest: '/manifest.webmanifest', icons: { icon: '/icon.svg' } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#080808' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
