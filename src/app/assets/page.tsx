'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import CmsAuthGuard from '@/components/auth/CmsAuthGuard';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import AssetLibraryView from '@/components/cms/AssetLibraryView';

function AssetsContent() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      <Sidebar
        currentTab="assets"
        onSelectTab={(tab: NavTab) => {
          if (tab === 'dashboard') router.push('/dashboard');
          else if (tab === 'stories') router.push('/stories');
          else if (tab === 'campaigns') router.push('/campaigns');
          else if (tab === 'surveys') router.push('/surveys');
          else if (tab === 'settings') router.push('/settings');
          else if (tab === 'assets') router.push('/assets');
          else router.push('/dashboard');
        }}
      />

      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        <AssetLibraryView />
      </main>
    </div>
  );
}

export default function AssetsPage() {
  return (
    <CmsAuthGuard>
      <AssetsContent />
    </CmsAuthGuard>
  );
}
