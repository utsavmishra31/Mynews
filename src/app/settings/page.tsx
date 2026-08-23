'use client';

import React, { useEffect } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import CmsSettingsView from '@/components/cms/CmsSettingsView';
import { useRouter } from 'next/navigation';

function SettingsContent() {
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const router = useRouter();

  // Author is not allowed to access Settings
  useEffect(() => {
    if (role === 'author') {
      router.push('/dashboard');
    }
  }, [role, router]);

  if (role === 'author') return null;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      <Sidebar
        currentTab="settings"
        onSelectTab={(tab: NavTab) => {
          if (tab === 'dashboard') router.push('/dashboard');
          else if (tab === 'stories') router.push('/stories');
          else if (tab === 'create-story') router.push('/create-story');
          else if (tab === 'layout') router.push('/pagebuilder');
          else if (tab === 'campaigns') router.push('/campaigns');
        }}
      />

      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        <CmsSettingsView />
      </main>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <CmsAuthGuard>
      <SettingsContent />
    </CmsAuthGuard>
  );
}
