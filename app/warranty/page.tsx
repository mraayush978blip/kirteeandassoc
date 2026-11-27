import React from 'react';
import type { Metadata } from 'next';
import { getLegalPage } from '@/lib/site-settings';
import { LegalPage } from '@/components/layout/LegalPage';

// Cached, and rebuilt at most once a minute. Saving in the admin console refreshes it at once.
export const revalidate = 60;

export const metadata: Metadata = { title: 'Warranty' };

export default async function WarrantyPage() {
  return <LegalPage page={await getLegalPage('page_warranty')} />;
}
