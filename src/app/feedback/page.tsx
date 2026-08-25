'use client';

import React, { useEffect } from 'react';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import FeedbackManagerView from '@/components/cms/FeedbackManagerView';
import { useRouter } from 'next/navigation';

function FeedbackContent() {
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';
  const router = useRouter();

  useEffect(() => {
    if (role === 'author') {
      router.push('/dashboard');
    }
  }, [role, router]);

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      <Sidebar
        currentTab="feedback"
        onSelectTab={(tab: NavTab) => {
          if (tab === 'dashboard') router.push('/dashboard');
          else if (tab === 'stories') router.push('/stories');
          else if (tab === 'create-story') router.push('/create-story');
          else if (tab === 'layout') router.push('/pagebuilder');
          else if (tab === 'campaigns') router.push('/campaigns');
          else if (tab === 'surveys') router.push('/surveys');
          else if (tab === 'feedback') router.push('/feedback');
          else if (tab === 'settings') router.push('/settings');
          else if (tab === 'assets') router.push('/assets');
        }}
      />

      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        <FeedbackManagerView />
      </main>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <CmsAuthGuard>
      <FeedbackContent />
    </CmsAuthGuard>
  );
}
