import { MetadataRoute } from 'next';
import { getProductsFromDb } from '@/lib/db';
import { getSetting, DEFAULT_PROJECT_SETTINGS, ProjectSettings } from '@/lib/site-settings';
import { siteConfig } from '@/config/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  const products = (await getProductsFromDb()).filter((p) => p.status === 'published');

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const projectSettings = await getSetting<ProjectSettings>('project_settings', DEFAULT_PROJECT_SETTINGS);
  const projectUrls: MetadataRoute.Sitemap = projectSettings?.showOnWebsite
    ? [{ url: `${baseUrl}/projects`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 }]
    : [];

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  return [...staticUrls, ...productUrls, ...projectUrls, ...['warranty', 'terms'].map((slug) => ({ url: `${baseUrl}/${slug}`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 }))];
}
