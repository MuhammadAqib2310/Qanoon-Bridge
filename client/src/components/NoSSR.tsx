'use client';

import dynamic from 'next/dynamic';
import React from 'react';

function NoSSRWrapper({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export default dynamic(() => Promise.resolve(NoSSRWrapper), { ssr: false });
