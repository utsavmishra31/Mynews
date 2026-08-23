'use client';

import React, { useState, useEffect } from 'react';
import { Check, Tag, User, Shield, AlertCircle } from 'lucide-react';
import { AuthorItem, CmsUserItem } from '@/lib/db/types';
import { useCmsAuth } from '@/components/auth/CmsAuthGuard';
import CategoriesSettingsTab from './settings/CategoriesSettingsTab';
import AuthorsSettingsTab from './settings/AuthorsSettingsTab';
import AuthorEditModal from './settings/AuthorEditModal';
import UsersSettingsTab from './settings/UsersSettingsTab';
import UserEditModal from './settings/UserEditModal';

interface CmsSettingsViewProps {
  onSettingsUpdated?: () => void;
}

type SettingsSection = 'categories' | 'authors' | 'users';

export default function CmsSettingsView({ onSettingsUpdated }: CmsSettingsViewProps) {
  const { user: authUser } = useCmsAuth();

  // Robust client-side & auth context role detection (Editor = 'editor')
  const [currentRole, setCurrentRole] = useState<string>('admin');

  useEffect(() => {
    let detectedRole = authUser?.role;
    if (!detectedRole && typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem('mynews_cms_user');
        if (local) {
          const parsed = JSON.parse(local);
          if (parsed?.role) detectedRole = parsed.role;
        }
      } catch {}
    }
    setCurrentRole((detectedRole || 'admin').toLowerCase());
  }, [authUser]);

  // Only 'admin' role can access the Team & User Access tab
  const canAccessUsers = currentRole === 'admin';

  const [activeSection, setActiveSection] = useState<SettingsSection>('categories');
  const [loading, setLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If a non-admin (e.g. editor) is on or tries to navigate to users, immediately fallback to categories
  useEffect(() => {
    if (!canAccessUsers && activeSection === 'users') {
      setActiveSection('categories');
    }
  }, [canAccessUsers, activeSection]);

  // Categories Data
  const [categories, setCategories] = useState<string[]>([]);

  // Authors Data
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [isAddAuthorModalOpen, setIsAddAuthorModalOpen] = useState<boolean>(false);
  const [editingAuthor, setEditingAuthor] = useState<AuthorItem | null>(null);

  // Users Data
  const [users, setUsers] = useState<CmsUserItem[]>([
    {
      id: 'user-1',
      name: 'Utsav Mishra',
      email: 'utsav@gmail.com',
      password: '12345678',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<CmsUserItem | null>(null);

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
        if (Array.isArray(data.settings.users) && data.settings.users.length > 0) {
          setUsers(data.settings.users);
        }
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
    customAuthors?: AuthorItem[],
    customUsers?: CmsUserItem[]
  ) => {
    setSaveSuccess(false);
    setErrorMessage(null);

    const categoriesToSave = (customCategories || categories).filter((c) => Boolean(c.trim()));
    const authorsToSave = (customAuthors || authors).filter((a) => Boolean(a.name.trim()));
    const usersToSave = customUsers || users;

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categories: categoriesToSave,
          authors: authorsToSave,
          users: usersToSave,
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
      handleSaveAll(updated, authors, users);
    }
  };

  const handleEditCategory = (index: number, newVal: string) => {
    const updated = [...categories];
    updated[index] = newVal;
    setCategories(updated);
    handleSaveAll(updated, authors, users);
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const updated = categories.filter((c) => c !== catToDelete);
    setCategories(updated);
    handleSaveAll(updated, authors, users);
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
    handleSaveAll(categories, updatedAuthors, users);
  };

  const handleDeleteAuthor = (id: string) => {
    const updated = authors.filter((a) => a.id !== id);
    setAuthors(updated);
    handleSaveAll(categories, updated, users);
  };

  // User Actions (Admin Only)
  const handleOpenAddUser = () => {
    if (!canAccessUsers) return;
    setEditingUser(null);
    setIsAddUserModalOpen(true);
  };

  const handleOpenEditUser = (user: CmsUserItem) => {
    if (!canAccessUsers) return;
    setEditingUser(user);
    setIsAddUserModalOpen(true);
  };

  const handleSaveUserModal = (savedUser: CmsUserItem) => {
    if (!canAccessUsers) return;
    let updatedUsers: CmsUserItem[];
    const exists = users.find((u) => u.id === savedUser.id);
    if (exists) {
      updatedUsers = users.map((u) => (u.id === savedUser.id ? savedUser : u));
    } else {
      updatedUsers = [...users, savedUser];
    }
    setUsers(updatedUsers);
    handleSaveAll(categories, authors, updatedUsers);
  };

  const handleDeleteUser = (id: string) => {
    if (!canAccessUsers || users.length <= 1) return;
    const updatedUsers = users.filter((u) => u.id !== id);
    setUsers(updatedUsers);
    handleSaveAll(categories, authors, updatedUsers);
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
          <span>Settings and user records saved successfully!</span>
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
              Configuration Sections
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
              <span>Categories</span>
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
              <span>Authors</span>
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

          {/* Team & User Access is ONLY accessible to Admin role */}
          {canAccessUsers && (
            <button
              type="button"
              onClick={() => setActiveSection('users')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                activeSection === 'users'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4" />
                <span>Team &amp; User Access</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeSection === 'users'
                    ? 'bg-neutral-800 text-white'
                    : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                {users.length}
              </span>
            </button>
          )}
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

          {activeSection === 'users' && canAccessUsers && (
            <UsersSettingsTab
              users={users}
              onAddUser={handleOpenAddUser}
              onEditUser={handleOpenEditUser}
              onDeleteUser={handleDeleteUser}
            />
          )}
        </main>
      </div>

      {/* AUTHOR MODAL */}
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

      {/* USER MODAL (Admin Only) */}
      {canAccessUsers && (
        <UserEditModal
          isOpen={isAddUserModalOpen}
          onClose={() => setIsAddUserModalOpen(false)}
          initialUser={editingUser}
          onSave={handleSaveUserModal}
        />
      )}
    </div>
  );
}
