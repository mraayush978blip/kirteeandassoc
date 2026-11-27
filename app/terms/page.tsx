import React from 'react';
import type { Metadata } from 'next';
import { getLegalPage } from '@/lib/site-settings';
import { LegalPage } from '@/components/layout/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Terms and Conditions' };

export default async function TermsPage() {
  return <LegalPage page={await getLegalPage('page_terms')} />;
}
