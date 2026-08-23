'use client';

import React, { useState, useEffect } from 'react';
import { Check, Tag, User, AlertCircle } from 'lucide-react';
import { AuthorItem } from '@/lib/db/types';
import CategoriesSettingsTab from './settings/CategoriesSettingsTab';
import AuthorsSettingsTab from './settings/AuthorsSettingsTab';
import AuthorEditModal from './settings/AuthorEditModal';

interface CmsSettingsViewProps {
  onSettingsUpdated?: () => void;
}

type SettingsSection = 'categories' | 'authors';

export default function CmsSettingsView({ onSettingsUpdated }: CmsSettingsViewProps) {
  const [activeSection, setActiveSection] = useState<SettingsSection>('categories');
  const [loading, setLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Categories Data
  const [categories, setCategories] = useState<string[]>([]);

  // Authors Data
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [isAddAuthorModalOpen, setIsAddAuthorModalOpen] = useState<boolean>(false);
  const [editingAuthor, setEditingAuthor] = useState<AuthorItem | null>(null);

  // New Author Form State
  const [authorName, setAuthorName] = useState<string>('');
  const [authorRole, setAuthorRole] = useState<string>('');
  const [authorAvatar, setAuthorAvatar] = useState<string>(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
  );

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.status === 'success' && data.settings) {
        setCategories(data.settings.categories || []);
        setAuthors(data.settings.authors || []);
      }
    } catch (e) {
      console.error('Failed to load settings:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveAll = async (
    customCategories?: string[],
    customAuthors?: AuthorItem[]
  ) => {
    setSaveSuccess(false);
    setErrorMessage(null);

    const categoriesToSave = (customCategories || categories).filter((c) => Boolean(c.trim()));
    const authorsToSave = (customAuthors || authors).filter((a) => Boolean(a.name.trim()));

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categories: categoriesToSave,
          authors: authorsToSave,
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSaveSuccess(true);
        onSettingsUpdated?.();
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setErrorMessage(data.message || 'Failed to save settings');
      }
    } catch (e) {
      console.error('Failed to save settings:', e);
      setErrorMessage('Network error while saving settings');
    }
  };

  // Category Actions
  const handleAddCategory = (newCat: string) => {
    if (!categories.includes(newCat)) {
      const updated = [...categories, newCat];
      setCategories(updated);
      handleSaveAll(updated, authors);
    }
  };

  const handleEditCategory = (index: number, newVal: string) => {
    const updated = [...categories];
    updated[index] = newVal;
    setCategories(updated);
    handleSaveAll(updated, authors);
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const updated = categories.filter((c) => c !== catToDelete);
    setCategories(updated);
    handleSaveAll(updated, authors);
  };

  // Author Actions
  const handleOpenAddAuthor = () => {
    setEditingAuthor(null);
    setAuthorName('');
    setAuthorRole('');
    setAuthorAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');
    setIsAddAuthorModalOpen(true);
  };

  const handleOpenEditAuthor = (author: AuthorItem) => {
    setEditingAuthor(author);
    setAuthorName(author.name);
    setAuthorRole(author.role);
    setAuthorAvatar(author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');
    setIsAddAuthorModalOpen(true);
  };

  const handleSaveAuthorModal = () => {
    if (!authorName.trim()) return;

    let updatedAuthors: AuthorItem[];
    if (editingAuthor) {
      updatedAuthors = authors.map((a) =>
        a.id === editingAuthor.id
          ? {
              ...a,
              name: authorName.trim(),
              role: authorRole.trim() || 'Staff Reporter',
              avatar: authorAvatar.trim(),
            }
          : a
      );
    } else {
      const newItem: AuthorItem = {
        id: `author-${Date.now()}`,
        name: authorName.trim(),
        role: authorRole.trim() || 'Staff Reporter',
        avatar: authorAvatar.trim(),
      };
      updatedAuthors = [...authors, newItem];
    }

    setAuthors(updatedAuthors);
    setIsAddAuthorModalOpen(false);
    setEditingAuthor(null);
    handleSaveAll(categories, updatedAuthors);
  };

  const handleDeleteAuthor = (id: string) => {
    const updated = authors.filter((a) => a.id !== id);
    setAuthors(updated);
    handleSaveAll(categories, updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-neutral-600 font-sans">
          <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
          <span>Loading Settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-6 bg-neutral-50 min-h-screen text-neutral-900 font-sans">
      {/* Notifications */}
      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Dropdown settings saved successfully! Story editor dropdowns are fully updated.</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR */}
        <aside className="lg:col-span-3 bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs space-y-2">
          <div className="px-3 py-2 border-b border-neutral-100 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Dropdown Sections
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveSection('categories')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
              activeSection === 'categories'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Tag className="w-4 h-4" />
              <span>Categories / Desks</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeSection === 'categories'
                  ? 'bg-neutral-800 text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {categories.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('authors')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
              activeSection === 'authors'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4" />
              <span>Authors &amp; Journalists</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeSection === 'authors'
                  ? 'bg-neutral-800 text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {authors.length}
            </span>
          </button>
        </aside>

        {/* RIGHT CONTENT */}
        <main className="lg:col-span-9 space-y-6">
          {activeSection === 'categories' && (
            <CategoriesSettingsTab
              categories={categories}
              onAddCategory={handleAddCategory}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeSection === 'authors' && (
            <AuthorsSettingsTab
              authors={authors}
              onOpenAddAuthor={handleOpenAddAuthor}
              onOpenEditAuthor={handleOpenEditAuthor}
              onDeleteAuthor={handleDeleteAuthor}
            />
          )}
        </main>
      </div>

      {/* MODAL */}
      <AuthorEditModal
        isOpen={isAddAuthorModalOpen}
        onClose={() => setIsAddAuthorModalOpen(false)}
        editingAuthor={editingAuthor}
        authorName={authorName}
        setAuthorName={setAuthorName}
        authorRole={authorRole}
        setAuthorRole={setAuthorRole}
        authorAvatar={authorAvatar}
        setAuthorAvatar={setAuthorAvatar}
        onSave={handleSaveAuthorModal}
      />
    </div>
  );
}
