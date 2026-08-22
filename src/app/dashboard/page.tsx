'use client';

import React, { useState, useEffect } from 'react';
import Sidebar, { NavTab } from '@/components/layout/Sidebar';
import DashboardView from '@/components/dashboard/DashboardView';
import LayoutEditorView from '@/components/dashboard/LayoutEditorView';
import ArticlesListView from '@/components/cms/ArticlesListView';
import StoryEditorView from '@/components/cms/StoryEditorView';
import CmsSettingsView from '@/components/cms/CmsSettingsView';
import CampaignsManagerView from '@/components/cms/CampaignsManagerView';
import CampaignEditorView from '@/components/cms/CampaignEditorView';

export default function DashboardCmsPage() {
  const [currentTab, setCurrentTab] = useState<NavTab | 'create-campaign'>('dashboard');
  const [editorInitialPath, setEditorInitialPath] = useState<string>('home');
  const [editingStorySlug, setEditingStorySlug] = useState<string | null>(null);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [isDbActive, setIsDbActive] = useState<boolean>(false);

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

  // Full-screen Puck layout builder
  if (currentTab === 'layout') {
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
          setEditorInitialPath(slug);
          setCurrentTab('layout');
        }}
        onOpenSettings={() => setCurrentTab('settings')}
      />
    );
  }

  // Full-screen Campaign Editor Page
  if (currentTab === 'create-campaign') {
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
          if (tab === 'layout') setEditorInitialPath('home');
          if (tab === 'create-story') setEditingStorySlug(null);
          if (tab === 'campaigns') setEditingCampaignId(null);
          setCurrentTab(tab);
        }}
        isDbActive={isDbActive}
      />

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto bg-neutral-50">
        {currentTab === 'dashboard' && (
          <DashboardView
            onOpenLayout={(initialPath = 'home') => {
              setEditorInitialPath(initialPath);
              setCurrentTab('layout');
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
              setEditorInitialPath(slug);
              setCurrentTab('layout');
            }}
          />
        )}

        {currentTab === 'campaigns' && (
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

        {currentTab === 'settings' && (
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
