'use client';

import React, { useState, useEffect } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import StoryEditorView from '@/components/cms/StoryEditorView';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import { useRouter } from 'next/navigation';

function CreateStoryContent() {
  const router = useRouter();
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const [editorInitialPath, setEditorInitialPath] = useState<string | null>(null);

  // Manager is not allowed to create brand new stories (can only edit existing stories)
  useEffect(() => {
    if (role === 'editor') {
      router.push('/stories');
    }
  }, [role, router]);

  if (role === 'editor') return null;

  if (editorInitialPath) {
    return (
      <LayoutEditorView
        initialPath={editorInitialPath}
        onExit={() => setEditorInitialPath(null)}
      />
    );
  }

  return (
    <StoryEditorView
      onExit={() => {
        router.push('/stories');
      }}
      onOpenPuckEditor={(slug) => {
        setEditorInitialPath(slug);
      }}
      onOpenSettings={() => router.push('/settings')}
    />
  );
}

export default function CreateStoryPage() {
  return (
    <CmsAuthGuard>
      <CreateStoryContent />
    </CmsAuthGuard>
  );
}
