'use client';

import React, { useState, useRef } from 'react';
import { X, Copy, Check, Mail, Upload, AlertCircle, Send, Users } from 'lucide-react';
import { SurveyRecord } from '@/lib/surveys/types';
import { sendSurveyInvites } from './api';
import * as XLSX from 'xlsx';

interface ShareInviteModalProps {
  survey: SurveyRecord;
  onClose: () => void;
  onInvitesSent?: (invitedCount: number) => void;
}

export default function ShareInviteModal({ survey, onClose, onInvitesSent }: ShareInviteModalProps) {
  const [activeTab, setActiveTab] = useState<'link' | 'email'>('link');
  const [copied, setCopied] = useState(false);
  const [emailText, setEmailText] = useState('');
  const [parsedEmails, setParsedEmails] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const surveyUrl = `${appUrl}/survey/${survey.surveyId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(surveyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage({ type: 'error', text: 'Failed to copy to clipboard' });
    }
  };

  const handleEmailTextChange = (val: string) => {
    setEmailText(val);
    const regex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const matches = val.match(regex) || [];
    const unique = [...new Set(matches.map((e) => e.toLowerCase()))];
    setParsedEmails(unique);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const extracted: string[] = [];
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        json.forEach((row) => {
          if (Array.isArray(row)) {
            row.forEach((cell) => {
              const str = String(cell || '').trim().toLowerCase();
              if (regex.test(str)) {
                extracted.push(str);
              }
            });
          }
        });

        const combined = [...new Set([...parsedEmails, ...extracted])];
        setParsedEmails(combined);
        setEmailText(combined.join('\n'));
        setMessage({ type: 'success', text: `Imported ${extracted.length} valid email addresses from file.` });
      } catch (err: any) {
        setMessage({ type: 'error', text: `Failed to parse Excel/CSV file: ${err?.message || 'Invalid format'}` });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const removeEmail = (emailToRemove: string) => {
    const updated = parsedEmails.filter((e) => e !== emailToRemove);
    setParsedEmails(updated);
    setEmailText(updated.join('\n'));
  };

  const handleSendInvites = async () => {
    if (parsedEmails.length === 0) {
      setMessage({ type: 'error', text: 'Please enter or import at least one valid recipient email.' });
      return;
    }

    setSending(true);
    setMessage(null);

    try {
      const res = await sendSurveyInvites({
        emails: parsedEmails,
        surveyUrl,
        surveyTitle: survey.title,
        surveyId: survey.surveyId,
      });

      setMessage({
        type: 'success',
        text: `Invitations processed: ${res.sent} sent successfully${res.failed > 0 ? `, ${res.failed} failed` : ''}.`,
      });

      if (onInvitesSent) onInvitesSent(res.sent);
      setEmailText('');
      setParsedEmails([]);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Failed to send email invitations' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-neutral-200 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <div>
            <h3 className="text-sm font-bold text-neutral-950 uppercase tracking-wider">Share Survey</h3>
            <p className="text-xs text-neutral-500 truncate max-w-sm mt-0.5">{survey.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-950 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-4 border-b border-neutral-100 flex gap-4">
          <button
            onClick={() => {
              setActiveTab('link');
              setMessage(null);
            }}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'link'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-400 hover:text-neutral-700'
            }`}
          >
            Direct URL
          </button>
          <button
            onClick={() => {
              setActiveTab('email');
              setMessage(null);
            }}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeTab === 'email'
                ? 'border-neutral-950 text-neutral-950'
                : 'border-transparent text-neutral-400 hover:text-neutral-700'
            }`}
          >
            Email Invitation (SES)
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {message && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
                message.type === 'success'
                  ? 'bg-neutral-950 text-white border-neutral-950'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {message.type === 'success' ? <Check className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {activeTab === 'link' ? (
            <div className="space-y-4">
              <p className="text-xs text-neutral-600">
                Anyone with this public link can access and submit their answers to the survey while active.
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={surveyUrl}
                  className="flex-1 px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs text-neutral-900 font-mono select-all focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
                <span>Status: <strong className="text-neutral-900 uppercase font-semibold">{survey.status}</strong></span>
                <span>Submissions: <strong className="text-neutral-900 font-semibold">{survey.totalResponses}</strong></span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1.5">
                  Recipient Email Addresses ({parsedEmails.length})
                </label>
                <textarea
                  value={emailText}
                  onChange={(e) => handleEmailTextChange(e.target.value)}
                  placeholder="Enter emails separated by comma, space or new line..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-950 font-mono resize-none"
                />
              </div>

              {/* Drag and Drop Excel/CSV Import */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-4 border border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-neutral-950 bg-neutral-100'
                    : 'border-neutral-200 bg-neutral-50/50 hover:bg-neutral-100/50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="hidden"
                />
                <Upload className="w-4 h-4 mx-auto text-neutral-400 mb-1" />
                <p className="text-xs font-semibold text-neutral-800">
                  Drop Excel (.xlsx) or CSV file here to import emails
                </p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Automated column email extraction</p>
              </div>

              {/* Recipient Chips */}
              {parsedEmails.length > 0 && (
                <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 p-2 bg-neutral-50 border border-neutral-100 rounded-lg">
                  {parsedEmails.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-neutral-200 rounded text-[11px] font-mono text-neutral-700"
                    >
                      <span>{email}</span>
                      <button
                        onClick={() => removeEmail(email)}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <button
                onClick={handleSendInvites}
                disabled={sending || parsedEmails.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {sending ? (
                  <span>Sending Invitations...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send {parsedEmails.length} Email Invitations</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
