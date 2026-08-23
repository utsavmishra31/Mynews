'use client';

import React, { useEffect } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import { useRouter } from 'next/navigation';

function StandalonePuckEditorContent() {
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const router = useRouter();

  useEffect(() => {
    if (role === 'author') {
      router.push('/dashboard');
    }
  }, [role, router]);

  if (role === 'author') return null;

  return <LayoutEditorView initialPath="home" />;
}

export default function StandalonePuckEditorPage() {
  return (
    <CmsAuthGuard>
      <StandalonePuckEditorContent />
    </CmsAuthGuard>
  );
}
