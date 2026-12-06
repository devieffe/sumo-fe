import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  display: 'swap',
});

const description =
  'Resolve any name into a concise, source-grounded profile, streamed live from public web results.';

export const metadata: Metadata = {
  metadataBase: new URL('https://sumo-name.vercel.app'),
  title: {
    default: 'SUMO — Name Intelligence',
    template: '%s · SUMO',
  },
  description,
  applicationName: 'SUMO',
  keywords: [
    'name summary',
    'person profile',
    'AI search',
    'people search',
    'biography generator',
  ],
  authors: [{ name: 'devieffe', url: 'https://github.com/devieffe' }],
  creator: 'devieffe',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'SUMO',
    title: 'SUMO — Name Intelligence',
    description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SUMO — Name Intelligence',
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={montserrat.variable}>{children}</body>
    </html>
  );
}
