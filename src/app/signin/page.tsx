'use client';

import React, { useEffect } from 'react';
import CmsSignInView from '@/components/auth/CmsSignInView';
import { useRouter } from 'next/navigation';

export default function SignInPage() {
  const router = useRouter();

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (data.authenticated) {
          router.push('/dashboard');
        }
      } catch {}
    }
    checkAuth();
  }, [router]);

  return (
    <CmsSignInView
      onSuccess={() => {
        router.push('/dashboard');
      }}
    />
  );
}
