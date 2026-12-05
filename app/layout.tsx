import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { siteConfig } from '@/config/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { DynamicTypography } from '@/components/typography/DynamicTypography';
import {
  getSetting,
  getBrand,
  DEFAULT_TYPOGRAPHY,
  DEFAULT_PROJECT_SETTINGS,
  DEFAULT_CONTACT,
  ContactConfig,
  TypographyConfig,
  ProjectSettings,
} from '@/lib/site-settings';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // No two-finger zoom (site owner's choice)
  maximumScale: 1,
  userScalable: false,
};

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  const name = brand.brandName;
  const defaultTitle = `${name} | ${siteConfig.tagline}`;
  return {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: defaultTitle,
    template: `%s | ${name}`,
  },
  description: siteConfig.seo.defaultDescription,
  // Fixed addresses (Google prefers an icon address that does not change); see lib/site-icon.tsx
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/site-icon/96', sizes: '96x96', type: 'image/png' },
      { url: '/site-icon/192', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/site-icon/180', sizes: '180x180', type: 'image/png' }],
  },
  authors: [{ name }],
  creator: name,
  publisher: name,
  keywords: [
    'Architectural Lighting',
    'Bespoke Luminaires',
    'In-Ground Grazers',
    'Recessed Wall Grazers',
    'Low Glare Downlights',
    'Commercial Lighting Specification',
    'Lighting Design India',
  ],
  openGraph: {
    title: defaultTitle,
    description: siteConfig.seo.defaultDescription,
    url: siteConfig.url,
    siteName: name,
    images: [
      {
        url: siteConfig.seo.ogImage,
        width: 1200,
        height: 630,
        alt: `${name} Architectural Luminaires`,
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: siteConfig.seo.defaultDescription,
    images: [siteConfig.seo.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [typography, brand, projectSettings, contact] = await Promise.all([
    getSetting<TypographyConfig>('site_typography', DEFAULT_TYPOGRAPHY),
    getBrand(),
    getSetting<ProjectSettings>('project_settings', DEFAULT_PROJECT_SETTINGS),
    getSetting<ContactConfig>('site_contact', DEFAULT_CONTACT),
  ]);
  const showProjects = Boolean(projectSettings?.showOnWebsite);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <DynamicTypography typography={typography} />
      </head>
      <body>
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <Header brand={brand} showProjects={showProjects} />
        <main id="main-content" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {children}
        </main>
        <Footer
          brand={brand}
          showProjects={showProjects}
          // Only what the footer shows is sent to the browser
          contact={{
            studioAddress: contact.studioAddress,
            companyName: contact.companyName,
            youtubeUrl: contact.youtubeUrl,
            instagramUrl: contact.instagramUrl,
          }}
        />
        <JsonLd type="organization" brandName={brand.brandName} logoUrl={brand.logoUrl} />
      </body>
    </html>
  );
}
