'use client';

import React from 'react';
import { User, X, Upload, Save } from 'lucide-react';
import { AuthorItem } from '@/lib/db/types';

interface AuthorEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAuthor: AuthorItem | null;
  authorName: string;
  setAuthorName: (val: string) => void;
  authorRole: string;
  setAuthorRole: (val: string) => void;
  authorAvatar: string;
  setAuthorAvatar: (val: string) => void;
  onSave: () => void;
}

export default function AuthorEditModal({
  isOpen,
  onClose,
  editingAuthor,
  authorName,
  setAuthorName,
  authorRole,
  setAuthorRole,
  authorAvatar,
  setAuthorAvatar,
  onSave,
}: AuthorEditModalProps) {
  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        setAuthorAvatar(data.url);
      }
    } catch (err) {
      console.error('Avatar upload failed:', err);
    }
  };

  return (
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
            onClick={onClose}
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
                  onChange={handleFileUpload}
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
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!authorName.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{editingAuthor ? 'Update Author' : 'Save Author'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
