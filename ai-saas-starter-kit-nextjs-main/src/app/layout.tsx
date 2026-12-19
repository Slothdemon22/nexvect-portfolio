import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { site } from '@/content/site';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const title = 'Nexvect | Environmental and temperature monitoring for industrial sites';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: '%s | Nexvect' },
  description: site.description,
  keywords: [
    'temperature monitoring',
    'environmental sensors',
    'cold chain monitoring',
    'asset tracking',
    'worker tracking',
    'AI manufacturing',
    'computer vision',
    'workforce monitoring',
    'process compliance',
    'SOP verification',
    'industrial AI',
    'IoT manufacturing',
    'smart factory',
    'Nexvect',
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: site.url,
    siteName: site.name,
    title,
    description: site.description,
  },
  twitter: { card: 'summary_large_image', title, description: site.description },
  alternates: { canonical: site.url },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.png`,
    slogan: site.tagline,
    contactPoint: { '@type': 'ContactPoint', email: site.email, contactType: 'sales' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    description: site.description,
  },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
