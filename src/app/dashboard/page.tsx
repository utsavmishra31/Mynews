'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CmsAuthGuard, { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import DashboardView from '@/components/dashboard/DashboardView';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import ArticlesListView from '@/components/cms/ArticlesListView';
import StoryEditorView from '@/components/cms/StoryEditorView';
import CmsSettingsView from '@/components/cms/CmsSettingsView';
import CampaignsManagerView from '@/components/cms/CampaignsManagerView';
import CampaignEditorView from '@/components/cms/CampaignEditorView';

function DashboardContent() {
  const router = useRouter();
  const { user } = useCmsAuth();
  const role = user?.role || 'admin';

  // Role permissions
  // - author: dashboard, stories, create-story, live (NO layout, NO campaigns, NO settings)
  // - editor: dashboard, stories, create-story, layout, campaigns, settings, live
  // - admin: all pages
  const canAccessLayout = role === 'admin' || role === 'editor';
  const canAccessCampaigns = role === 'admin' || role === 'editor';
  const canAccessSettings = role === 'admin' || role === 'editor';

  const [currentTab, setCurrentTab] = useState<NavTab | 'create-campaign'>('dashboard');
  const [editorInitialPath, setEditorInitialPath] = useState<string>('home');
  const [editingStorySlug, setEditingStorySlug] = useState<string | null>(null);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [isDbActive, setIsDbActive] = useState<boolean>(false);

  useEffect(() => {
    // If author tries to access restricted tabs, fallback to dashboard
    if (role === 'author' && (currentTab === 'layout' || currentTab === 'campaigns' || currentTab === 'create-campaign' || currentTab === 'settings')) {
      setCurrentTab('dashboard');
    }
  }, [role, currentTab]);

  useEffect(() => {
    async function checkDb() {
      try {
        const res = await fetch('/api/puck?path=home');
        const json = await res.json();
        if (json.isDatabaseActive !== undefined) {
          setIsDbActive(Boolean(json.isDatabaseActive));
        }
      } catch (err) {
        console.error('Failed to probe DB status:', err);
      }
    }
    checkDb();
  }, []);

  // Full-screen Pagebuilder (Editor & Admin only)
  if (currentTab === 'layout' && canAccessLayout) {
    return (
      <LayoutEditorView
        initialPath={editorInitialPath}
        onExit={() => setCurrentTab('dashboard')}
      />
    );
  }

  // Full-screen Story Editor
  if (currentTab === 'create-story') {
    return (
      <StoryEditorView
        initialSlug={editingStorySlug || undefined}
        onExit={() => {
          setEditingStorySlug(null);
          setCurrentTab('stories');
        }}
        onOpenPuckEditor={(slug) => {
          if (canAccessLayout) {
            setEditorInitialPath(slug);
            setCurrentTab('layout');
          }
        }}
        onOpenSettings={() => {
          if (canAccessSettings) setCurrentTab('settings');
        }}
      />
    );
  }

  // Full-screen Campaign Editor Page (Editor & Admin only)
  if (currentTab === 'create-campaign' && canAccessCampaigns) {
    return (
      <CampaignEditorView
        initialCampaignId={editingCampaignId}
        onExit={() => {
          setEditingCampaignId(null);
          setCurrentTab('campaigns');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex overflow-hidden font-serif">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab as NavTab}
        onSelectTab={(tab) => {
          if (tab === 'layout' && !canAccessLayout) return;
          if (tab === 'campaigns') {
            if (!canAccessCampaigns) return;
            router.push('/campaigns');
            return;
          }
          if (tab === 'feedback') {
            router.push('/feedback');
            return;
          }
          if (tab === 'analytics') {
            router.push('/analytics');
            return;
          }
          if (tab === 'settings' && !canAccessSettings) return;
          if (tab === 'assets') {
            router.push('/assets');
            return;
          }

          if (tab === 'layout') setEditorInitialPath('home');
          if (tab === 'create-story') setEditingStorySlug(null);
          setCurrentTab(tab);
        }}
        isDbActive={isDbActive}
      />

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        {currentTab === 'dashboard' && (
          <DashboardView
            onOpenLayout={(initialPath = 'home') => {
              if (canAccessLayout) {
                setEditorInitialPath(initialPath);
                setCurrentTab('layout');
              }
            }}
            onNavigateToStories={() => setCurrentTab('stories')}
            onNavigateToCreateStory={(slug?: string) => {
              setEditingStorySlug(slug || null);
              setCurrentTab('create-story');
            }}
            isDbActive={isDbActive}
          />
        )}

        {currentTab === 'stories' && (
          <ArticlesListView
            onCreateNew={() => {
              setEditingStorySlug(null);
              setCurrentTab('create-story');
            }}
            onEditArticle={(slug) => {
              setEditingStorySlug(slug);
              setCurrentTab('create-story');
            }}
            onOpenPuckEditor={(slug) => {
              if (canAccessLayout) {
                setEditorInitialPath(slug);
                setCurrentTab('layout');
              }
            }}
          />
        )}

        {currentTab === 'campaigns' && canAccessCampaigns && (
          <CampaignsManagerView
            onCreateNew={() => {
              setEditingCampaignId(null);
              setCurrentTab('create-campaign');
            }}
            onEditCampaign={(id) => {
              setEditingCampaignId(id);
              setCurrentTab('create-campaign');
            }}
            onCampaignsUpdated={() => {
              console.log('Campaigns updated');
            }}
          />
        )}

        {currentTab === 'settings' && canAccessSettings && (
          <CmsSettingsView
            onSettingsUpdated={() => {
              console.log('Settings updated');
            }}
          />
        )}
      </main>
    </div>
  );
}

export default function DashboardCmsPage() {
  return (
    <CmsAuthGuard>
      <DashboardContent />
    </CmsAuthGuard>
  );
}
