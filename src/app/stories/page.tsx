'use client';

import React, { useState } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import ArticlesListView from '@/components/cms/ArticlesListView';
import StoryEditorView from '@/components/cms/StoryEditorView';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import { useRouter } from 'next/navigation';

function StoriesContent() {
  const [editingStorySlug, setEditingStorySlug] = useState<string | null>(null);
  const [isWritingNew, setIsWritingNew] = useState<boolean>(false);
  const [editorInitialPath, setEditorInitialPath] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const canAccessLayout = role === 'admin' || role === 'editor';

  if (editorInitialPath && canAccessLayout) {
    return (
      <LayoutEditorView
        initialPath={editorInitialPath}
        onExit={() => setEditorInitialPath(null)}
      />
    );
  }

  if (editingStorySlug || isWritingNew) {
    return (
      <StoryEditorView
        initialSlug={editingStorySlug || undefined}
        onExit={() => {
          setEditingStorySlug(null);
          setIsWritingNew(false);
        }}
        onOpenPuckEditor={(slug) => {
          if (canAccessLayout) {
            setEditorInitialPath(slug);
          }
        }}
        onOpenSettings={() => router.push('/settings')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      <Sidebar
        currentTab="stories"
        onSelectTab={(tab: NavTab) => {
          if (tab === 'dashboard') router.push('/dashboard');
          else if (tab === 'create-story') router.push('/create-story');
          else if (tab === 'layout') router.push('/pagebuilder');
          else if (tab === 'campaigns') router.push('/campaigns');
          else if (tab === 'settings') router.push('/settings');
        }}
      />

      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        <ArticlesListView
          onCreateNew={() => setIsWritingNew(true)}
          onEditArticle={(slug) => setEditingStorySlug(slug)}
          onOpenPuckEditor={(slug) => {
            if (canAccessLayout) setEditorInitialPath(slug);
          }}
        />
      </main>
    </div>
  );
}

export default function StoriesPage() {
  return (
    <CmsAuthGuard>
      <StoriesContent />
    </CmsAuthGuard>
  );
}
