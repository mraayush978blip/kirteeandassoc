import React from 'react';
import type { Metadata } from 'next';
import { getLegalPage } from '@/lib/site-settings';
import { LegalPage } from '@/components/layout/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Warranty' };

export default async function WarrantyPage() {
  return <LegalPage page={await getLegalPage('page_warranty')} />;
}
