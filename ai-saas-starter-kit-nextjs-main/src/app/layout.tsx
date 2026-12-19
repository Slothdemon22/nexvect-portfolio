import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Sans, Instrument_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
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

// Fonts for the two palette options being compared. Remove the ones not chosen.
const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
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

/**
 * Sets light/dark and the palette before the first paint, so the page never
 * flashes the wrong theme. A saved choice wins, then the device's setting.
 * ?theme= and ?palette= in the address are for comparing the options.
 */
const themeInit = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search);var t=q.get('theme')||localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.dataset.theme=t==='dark'?'dark':'light';var p=q.get('palette')||localStorage.getItem('palette');if(p==='fieldkit'||p==='coldsteel')d.dataset.palette=p;}catch(e){}})();`;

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
    <html lang="en" className={`${archivo.variable} ${jakarta.variable} ${plex.variable} ${instrument.variable} ${jetbrains.variable}`}
      suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {/* Without JavaScript nothing can trigger the reveals, so show everything in its final state. */}
        <noscript>
          <style>{`[data-reveal],[data-stagger]>*,.lr-inner,.eb-line,.eb-label,.draw-line,.spark-draw{opacity:1!important;transform:none!important;stroke-dashoffset:0!important}[data-lr]{opacity:1!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
