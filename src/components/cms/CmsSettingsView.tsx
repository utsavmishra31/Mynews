'use client';

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  Check, 
  User, 
  Tag, 
  AlertCircle,
  Upload,
  X
} from 'lucide-react';
import { AuthorItem } from '@/lib/db/types';

interface CmsSettingsViewProps {
  onSettingsUpdated?: () => void;
}

type SettingsSection = 'categories' | 'authors';

export default function CmsSettingsView({ onSettingsUpdated }: CmsSettingsViewProps) {
  const [activeSection, setActiveSection] = useState<SettingsSection>('categories');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Categories Data
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState<string>('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState<string>('');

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
    setSaving(true);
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
    } finally {
      setSaving(false);
    }
  };

  // ================= CATEGORY ACTIONS =================
  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    const trimmed = newCategory.trim();
    if (!categories.includes(trimmed)) {
      const updated = [...categories, trimmed];
      setCategories(updated);
      handleSaveAll(updated, authors);
    }
    setNewCategory('');
  };

  const handleSaveEditCategory = (index: number) => {
    if (!editingCategoryValue.trim()) return;
    const updated = [...categories];
    updated[index] = editingCategoryValue.trim();
    setCategories(updated);
    setEditingCategoryIndex(null);
    setEditingCategoryValue('');
    handleSaveAll(updated, authors);
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const updated = categories.filter((c) => c !== catToDelete);
    setCategories(updated);
    handleSaveAll(updated, authors);
  };

  // ================= AUTHOR ACTIONS =================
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
      // Edit existing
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
      // Add new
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

  // Avatar Upload Helper
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        onSuccess(data.url);
      }
    } catch (err) {
      console.error('Avatar upload failed:', err);
    }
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

      {/* Main Settings Grid: Left Sidebar + Right Table Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Dropdown Navigation */}
        <aside className="lg:col-span-3 bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs space-y-2">
          <div className="px-3 py-2 border-b border-neutral-100 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Dropdown Sections
            </span>
          </div>

          {/* Option 1: Categories & Editorial Desks */}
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

          {/* Option 2: Staff Authors & Journalists */}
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

        {/* RIGHT CONTENT: Dynamic Table View */}
        <main className="lg:col-span-9 space-y-6">
          {/* ================= SECTION 1: CATEGORIES TABLE ================= */}
          {activeSection === 'categories' && (
            <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
              {/* Table Header Controls */}
              <div className="p-6 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-neutral-800" />
                    <h2 className="text-base font-bold text-neutral-950">
                      Editorial Desks &amp; Categories Table
                    </h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Add, edit, or delete categories shown in the Story Creator Category dropdown.
                  </p>
                </div>

                {/* Add Category Form */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="New category name..."
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    className="px-3.5 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950 w-48 sm:w-60"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Categories Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3.5 px-4 w-16">#</th>
                      <th className="py-3.5 px-4">Desk / Category Name</th>
                      <th className="py-3.5 px-4">Badge Preview</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {categories.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-neutral-400">
                          No categories configured yet. Add your first category above.
                        </td>
                      </tr>
                    ) : (
                      categories.map((cat, idx) => (
                        <tr key={cat} className="hover:bg-neutral-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-neutral-400 text-[11px]">
                            {idx + 1}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-neutral-950">
                            {editingCategoryIndex === idx ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={editingCategoryValue}
                                  onChange={(e) => setEditingCategoryValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveEditCategory(idx);
                                    if (e.key === 'Escape') setEditingCategoryIndex(null);
                                  }}
                                  className="px-2.5 py-1 bg-white border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditCategory(idx)}
                                  className="p-1 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                                  title="Save"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCategoryIndex(null)}
                                  className="p-1 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <span>{cat}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2.5 py-0.5 bg-neutral-100 border border-neutral-200 text-neutral-800 text-[11px] font-bold uppercase tracking-wider">
                              {cat}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryIndex(idx);
                                  setEditingCategoryValue(cat);
                                }}
                                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                                title="Edit category"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete category"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= SECTION 2: AUTHORS TABLE ================= */}
          {activeSection === 'authors' && (
            <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
              {/* Table Header Controls */}
              <div className="p-6 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-neutral-800" />
                    <h2 className="text-base font-bold text-neutral-950">
                      Staff Authors &amp; Journalists Table
                    </h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Add, edit, or delete journalists and authors shown in the Story Creator Author dropdown.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddAuthor}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Author</span>
                </button>
              </div>

              {/* Authors Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3.5 px-4 w-16">Photo</th>
                      <th className="py-3.5 px-4">Author Name</th>
                      <th className="py-3.5 px-4">Author Bio / Role</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {authors.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-neutral-400">
                          No authors configured yet. Add your first author above.
                        </td>
                      </tr>
                    ) : (
                      authors.map((author) => (
                        <tr key={author.id} className="hover:bg-neutral-50/80 transition-colors">
                          <td className="py-3.5 px-4">
                            <img
                              src={author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                              alt={author.name}
                              className="w-10 h-10 rounded-full object-cover border border-neutral-200 bg-neutral-100"
                            />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-neutral-950 text-sm">{author.name}</div>
                          </td>
                          <td className="py-3.5 px-4 text-neutral-600">
                            <div className="line-clamp-2">{author.role}</div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditAuthor(author)}
                                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                                title="Edit author"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAuthor(author.id)}
                                className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete author"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODAL: ADD / EDIT AUTHOR ================= */}
      {isAddAuthorModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-neutral-900" />
                <h3 className="font-bold text-sm text-neutral-950">
                  {editingAuthor ? 'Edit Staff Author' : 'Add New Staff Author'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAuthorModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Avatar Upload Preview */}
              <div className="flex items-center gap-4 p-3 bg-neutral-50 border border-neutral-200 rounded-xl">
                <img
                  src={authorAvatar}
                  alt={authorName || 'Preview'}
                  className="w-14 h-14 rounded-full object-cover border border-neutral-300 bg-white"
                />
                <div className="space-y-1 flex-1">
                  <span className="text-xs font-bold text-neutral-900 block">Profile Photo</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-neutral-100 border border-neutral-300 rounded-lg text-xs font-semibold text-neutral-800 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, (url) => setAuthorAvatar(url))}
                    />
                  </label>
                </div>
              </div>

              {/* Author Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Author Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                  autoFocus
                />
              </div>

              {/* Author Bio */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Author Bio / Role</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Senior Investigative Reporter covering Geopolitics & AI technology..."
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setIsAddAuthorModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAuthorModal}
                disabled={!authorName.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{editingAuthor ? 'Update Author' : 'Save Author'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
