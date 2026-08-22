'use client';

import React, { useState, useEffect } from 'react';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import CampaignsManagerView from '@/components/cms/CampaignsManagerView';
import CampaignEditorView from '@/components/cms/CampaignEditorView';
import { useRouter } from 'next/navigation';

export default function CampaignsPage() {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const router = useRouter();

  if (isEditing) {
    return (
      <CampaignEditorView
        initialCampaignId={editingCampaignId}
        onExit={() => {
          setIsEditing(false);
          setEditingCampaignId(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      <Sidebar
        currentTab="campaigns"
        onSelectTab={(tab: NavTab) => {
          if (tab === 'dashboard') router.push('/dashboard');
          else if (tab === 'stories') router.push('/dashboard');
          else if (tab === 'create-story') router.push('/dashboard');
          else if (tab === 'layout') router.push('/dashboard');
          else if (tab === 'settings') router.push('/dashboard');
        }}
      />

      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        <CampaignsManagerView
          onCreateNew={() => {
            setEditingCampaignId(null);
            setIsEditing(true);
          }}
          onEditCampaign={(id) => {
            setEditingCampaignId(id);
            setIsEditing(true);
          }}
        />
      </main>
    </div>
  );
}
