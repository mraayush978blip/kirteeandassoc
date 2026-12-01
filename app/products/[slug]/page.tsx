import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlugFromDb, getProductsFromDb } from '@/lib/db';
import { ArtemideProductDetail } from '@/components/products/ArtemideProductDetail';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteConfig } from '@/config/site';

export const dynamicParams = true;
export const revalidate = 60;

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const allProducts = await getProductsFromDb();
  const params = allProducts.map((product) => ({
    slug: product.slug,
  }));
  params.push({ slug: 'outdoor-in-ground-ingraze-frame' });
  return params;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromDb(slug);

  if (!product) {
    return {
      title: 'Luminaire Not Found',
    };
  }

  const title = product.name; // the layout's title template appends the brand name
  const description = product.seo?.metaDescription || product.shortDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: product.heroImage.url,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlugFromDb(slug);

  if (!product) {
    notFound();
  }

  const allProducts = await getProductsFromDb();
  // Related products: chosen in the admin, otherwise others from the same catalogue
  const published = allProducts.filter((p) => p.slug !== product.slug && p.status === 'published');
  const chosen = product.related?.mode === 'manual' ? product.related.slugs : [];
  const picked = chosen.map((s) => published.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const relatedProducts =
    product.related?.mode === 'hidden'
      ? []
      : picked.length > 0
        ? picked.slice(0, 3)
        : published.filter((p) => p.catalogType === product.catalogType).slice(0, 3);

  return (
    <>
      <ArtemideProductDetail product={product} relatedProducts={relatedProducts} />

      {/* Structured SEO Data */}
      <JsonLd type="product" product={product} />
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: siteConfig.url },
          {
            name: product.catalogType === 'wet' ? 'Wet Goods' : 'Dry Goods',
            url: `${siteConfig.url}/${product.catalogType === 'wet' ? 'wet-goods' : 'dry-goods'}`,
          },
          { name: product.name, url: `${siteConfig.url}/products/${product.slug}` },
        ]}
      />
    </>
  );
}
