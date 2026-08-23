'use client';

import React from 'react';
import { User, Plus, Edit2, Trash2 } from 'lucide-react';
import { AuthorItem } from '@/lib/db/types';

interface AuthorsSettingsTabProps {
  authors: AuthorItem[];
  onOpenAddAuthor: () => void;
  onOpenEditAuthor: (author: AuthorItem) => void;
  onDeleteAuthor: (id: string) => void;
}

export default function AuthorsSettingsTab({
  authors,
  onOpenAddAuthor,
  onOpenEditAuthor,
  onDeleteAuthor,
}: AuthorsSettingsTabProps) {
  return (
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
          onClick={onOpenAddAuthor}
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
                      src={
                        author.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
                      }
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
                        onClick={() => onOpenEditAuthor(author)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                        title="Edit author"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAuthor(author.id)}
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
  );
}
