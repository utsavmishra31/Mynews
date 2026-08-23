'use client';

import React from 'react';
import { X, Upload } from 'lucide-react';

export interface SurveyInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  emailInput: string;
  setEmailInput: (val: string) => void;
  emailInputError: string;
  addInviteEmail: () => void;
  parseExcelFile: (file: File) => void;
  inviteEmails: string[];
  setInviteEmails: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function SurveyInviteModal({
  isOpen,
  onClose,
  title,
  emailInput,
  setEmailInput,
  emailInputError,
  addInviteEmail,
  parseExcelFile,
  inviteEmails,
  setInviteEmails,
}: SurveyInviteModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-5 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
          <div className="space-y-0.5">
            <h3 className="text-xl font-bold font-serif text-neutral-950">Email Invitations</h3>
            <p className="text-xs font-semibold text-neutral-500 max-w-sm truncate">{title || 'Survey Invitations'}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer rounded-lg hover:bg-neutral-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="email"
            placeholder="Enter email address..."
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addInviteEmail();
              }
            }}
            className="flex-1 px-3.5 py-2.5 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none focus:border-neutral-950 transition-colors"
          />
          <button
            type="button"
            onClick={addInviteEmail}
            className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
          >
            Add
          </button>
        </div>
        {emailInputError && <p className="text-red-500 text-xs font-medium">{emailInputError}</p>}

        {/* Drag & Drop File */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) parseExcelFile(file);
          }}
          className="p-4 border border-dashed border-neutral-300 rounded-xl text-center bg-neutral-50/50 hover:bg-neutral-50 cursor-pointer transition-colors"
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.xlsx,.xls,.csv';
            input.onchange = (ev: any) => {
              const f = ev.target?.files?.[0];
              if (f) parseExcelFile(f);
            };
            input.click();
          }}
        >
          <Upload size={16} className="mx-auto text-neutral-400 mb-1" />
          <p className="text-xs font-semibold text-neutral-800">Drop Excel (.xlsx, .csv) to import recipient list</p>
        </div>

        {/* Recipient tags */}
        {inviteEmails.length > 0 && (
          <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5 p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl">
            {inviteEmails.map((e) => (
              <span
                key={e}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-mono text-neutral-800 shadow-2xs"
              >
                <span>{e}</span>
                <button
                  type="button"
                  onClick={() => setInviteEmails((prev) => prev.filter((item) => item !== e))}
                  className="text-neutral-400 hover:text-red-600 cursor-pointer transition-colors"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
        >
          Save Invitations ({inviteEmails.length})
        </button>
      </div>
    </div>
  );
}
