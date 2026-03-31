'use client';

import nextDynamic from 'next/dynamic';

const WebOSShell = nextDynamic(() => import('@/components/os/webos/WebOSShell'), { ssr: false });

export const dynamic = 'force-dynamic';

export default function Page() {
  return <WebOSShell />;
}
