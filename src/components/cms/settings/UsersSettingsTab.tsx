'use client';

import React from 'react';
import { Users, Plus, Edit2, Trash2, Shield, Key } from 'lucide-react';
import { CmsUserItem } from '@/lib/db/types';

interface UsersSettingsTabProps {
  users: CmsUserItem[];
  onAddUser: () => void;
  onEditUser: (user: CmsUserItem) => void;
  onDeleteUser: (id: string) => void;
}

export default function UsersSettingsTab({
  users,
  onAddUser,
  onEditUser,
  onDeleteUser,
}: UsersSettingsTabProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-neutral-950 font-serif">
            CMS Team &amp; User Access
          </h2>
          <p className="text-xs text-neutral-500 font-sans">
            Add or manage authorized authors, editors, and admins allowed to log into the private dashboard.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddUser}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New User</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-sans">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="pb-3 pl-2">User / Name</th>
              <th className="pb-3">Login Email</th>
              <th className="pb-3">Role</th>
              <th className="pb-3 text-right pr-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-neutral-50/70 transition-colors group">
                <td className="py-3 pl-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-neutral-950 text-white font-bold flex items-center justify-center text-xs uppercase shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-neutral-900">{user.name}</div>
                      <div className="text-[10px] text-neutral-400 font-mono">ID: {user.id}</div>
                    </div>
                  </div>
                </td>

                <td className="py-3 font-semibold text-neutral-700">
                  {user.email}
                </td>

                <td className="py-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${
                      user.role === 'admin'
                        ? 'bg-neutral-950 text-white'
                        : user.role === 'editor'
                        ? 'bg-violet-100 text-violet-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    <span>{user.role === 'editor' ? 'manager' : user.role}</span>
                  </span>
                </td>

                <td className="py-3 text-right pr-2">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEditUser(user)}
                      className="p-1.5 text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 rounded-lg cursor-pointer transition-colors"
                      title="Edit User & Password"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {users.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteUser(user.id)}
                        className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                        title="Remove User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 text-[11px] text-neutral-600 space-y-1">
        <div className="font-bold text-neutral-900 flex items-center gap-1.5">
          <Key className="w-3.5 h-3.5 text-neutral-700" />
          <span>Private Access Protection</span>
        </div>
        <p>
          All users listed above can sign into the private Dashboard, Puck visual editor, and Campaign manager. The live reader-facing website remains publicly accessible worldwide with zero sign-in barrier.
        </p>
      </div>
    </div>
  );
}
