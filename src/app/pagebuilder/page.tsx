'use client';

import React, { useEffect } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import { useRouter } from 'next/navigation';

function PageBuilderContent() {
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const router = useRouter();

  // Author is not allowed to access Puck layout builder
  useEffect(() => {
    if (role === 'author') {
      router.push('/dashboard');
    }
  }, [role, router]);

  if (role === 'author') return null;

  return (
    <LayoutEditorView
      initialPath="home"
      onExit={() => {
        router.push('/dashboard');
      }}
    />
  );
}

export default function PageBuilderPage() {
  return (
    <CmsAuthGuard>
      <PageBuilderContent />
    </CmsAuthGuard>
  );
}
