'use client';

import dynamic from 'next/dynamic';

const LawyerCasesClient = dynamic(() => import('./LawyerCasesClient'), { ssr: false });

export default function LawyerCasesPage() {
  return <LawyerCasesClient />;
}
