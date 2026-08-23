'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  BarChart2,
  Edit2,
  Eye,
  Link2,
  Pause,
  Play,
  Trash2,
  X,
  Copy,
  Check,
  ChevronLeft,
  Send,
  Upload,
  Search,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SurveyRecord, SurveyStatus, SurveyQuestion } from '@/lib/surveys/types';
import { fetchSurveys, deleteSurvey, updateSurvey, createSurvey, sendSurveyInvites } from './api';
import SurveyForm from './SurveyForm';
import SurveyResults from './SurveyResults';
import * as XLSX from 'xlsx';

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_CLASSES: Record<SurveyStatus, string> = {
  draft: 'bg-neutral-100 text-neutral-700 border border-neutral-200',
  active: 'bg-neutral-950 text-white border border-neutral-950',
  paused: 'bg-neutral-200 text-neutral-800 border border-neutral-300',
  closed: 'bg-neutral-100 text-neutral-400 border border-neutral-200',
};

function StatusBadge({ status }: { status: SurveyStatus }) {
  return (
    <span
      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded ${
        STATUS_CLASSES[status] || 'bg-neutral-100 text-neutral-700'
      }`}
    >
      {status}
    </span>
  );
}

// ─── Share Link Modal ─────────────────────────────────────────────────────────

function ShareLinkModal({
  survey,
  onClose,
  onSurveyUpdated,
}: {
  survey: SurveyRecord;
  onClose: () => void;
  onSurveyUpdated?: (survey: SurveyRecord) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'link' | 'invite'>('link');
  const [emailText, setEmailText] = useState('');
  const [sendingInvites, setSendingInvites] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const shareUrl = `${appUrl}/survey/${survey.surveyId}`;

  const isUpcoming =
    survey.startTime &&
    !Number.isNaN(new Date(survey.startTime).getTime()) &&
    new Date(survey.startTime) > new Date();

  const formattedStart = survey.startTime
    ? new Date(survey.startTime).toLocaleString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const handleCopy = async () => {
    if (isUpcoming) {
      alert(`Survey link cannot be shared until start time (${formattedStart})`);
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Failed to copy link');
    }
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

        if (extracted.length === 0) {
          setStatusMessage({ type: 'error', text: 'No valid email addresses found in file' });
          return;
        }

        const current = emailText
          .split(/[\n,;]+/)
          .map((e) => e.trim().toLowerCase())
          .filter((e) => regex.test(e));
        const combined = [...new Set([...current, ...extracted])];
        setEmailText(combined.join('\n'));
        setStatusMessage({ type: 'success', text: `Imported ${extracted.length} emails from file` });
      } catch (err: any) {
        setStatusMessage({ type: 'error', text: `File read error: ${err?.message || 'Invalid format'}` });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSendMoreInvites = async () => {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const parsedEmails = emailText
      .split(/[\n,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => EMAIL_RE.test(e));

    if (parsedEmails.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please enter at least one valid email address' });
      return;
    }

    setSendingInvites(true);
    setStatusMessage(null);
    try {
      const res = await sendSurveyInvites({
        emails: parsedEmails,
        surveyUrl: shareUrl,
        surveyTitle: survey.title,
        surveyId: survey.surveyId,
      });

      setStatusMessage({
        type: 'success',
        text: `Survey link sent to ${res.sent} recipient${res.sent !== 1 ? 's' : ''}`,
      });
      setEmailText('');

      const existingInvited = Array.isArray(survey.invitedEmails) ? survey.invitedEmails : [];
      const updatedSurvey = {
        ...survey,
        invitedEmails: [...new Set([...existingInvited, ...parsedEmails])],
      };
      if (onSurveyUpdated) onSurveyUpdated(updatedSurvey);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to send invite emails' });
    } finally {
      setSendingInvites(false);
    }
  };

  const handlePreview = () => {
    window.open(`/survey/${survey.surveyId}`, '_blank');
  };

  const totalInvitedCount = (survey.invitedEmails || []).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between border-b border-neutral-100">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-neutral-950">Share Survey</h2>
            <p className="text-xs font-semibold text-neutral-500 max-w-md truncate">{survey.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer rounded-lg hover:bg-neutral-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Segmented Pill Tabs */}
        <div className="px-6 sm:px-8 pt-4">
          <div className="bg-neutral-100/80 border border-neutral-200/80 p-1 rounded-xl flex items-center gap-1">
            <button
              onClick={() => {
                setActiveTab('link');
                setStatusMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                activeTab === 'link'
                  ? 'bg-white text-neutral-950 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Share Link
            </button>
            <button
              onClick={() => {
                setActiveTab('invite');
                setStatusMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                activeTab === 'invite'
                  ? 'bg-white text-neutral-950 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Email Invites {totalInvitedCount > 0 ? `(${totalInvitedCount})` : ''}
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8 space-y-4">
          {statusMessage && (
            <div
              className={`p-3 rounded-xl text-xs font-medium border ${
                statusMessage.type === 'success'
                  ? 'bg-neutral-950 text-white border-neutral-950'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {activeTab === 'link' ? (
            <div className="space-y-4">
              {isUpcoming ? (
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-800 space-y-1">
                  <p className="font-bold text-neutral-950">Survey Not Started Yet</p>
                  <p className="text-neutral-600">
                    The link will become active on <strong>{formattedStart}</strong>.
                  </p>
                </div>
              ) : null}

              {/* Link Input Box */}
              <div className="flex items-center gap-2 border border-neutral-200 rounded-xl p-2 bg-neutral-50/80">
                <span className="flex-1 px-2 text-xs text-neutral-800 truncate select-all font-mono">
                  {isUpcoming ? `Available on ${formattedStart}` : shareUrl}
                </span>
                {!isUpcoming && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white transition-colors flex-shrink-0 cursor-pointer shadow-xs"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>

              {/* Preview Button */}
              <button
                onClick={handlePreview}
                className="w-full flex items-center justify-center gap-2 border border-neutral-300 hover:border-neutral-950 bg-white rounded-xl py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <Eye size={15} />
                <span>Preview Survey Page</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {totalInvitedCount > 0 && (
                <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-700">
                  Currently <strong>{totalInvitedCount}</strong> recipient{totalInvitedCount !== 1 ? 's' : ''} invited.
                </div>
              )}

              <div>
                <textarea
                  value={emailText}
                  onChange={(e) => setEmailText(e.target.value)}
                  placeholder="Enter email addresses (separated by commas or new lines)..."
                  rows={4}
                  className="w-full p-3 border border-neutral-300 rounded-xl text-xs focus:outline-none focus:border-neutral-950 font-mono resize-none transition-colors"
                />
              </div>

              {/* Excel / CSV Drag & Drop */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                className="p-4 border border-dashed border-neutral-300 rounded-xl text-center bg-neutral-50/50 hover:bg-neutral-50 transition-colors cursor-pointer"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = '.xlsx,.xls,.csv';
                  input.onchange = (ev: any) => {
                    const f = ev.target?.files?.[0];
                    if (f) handleFileUpload(f);
                  };
                  input.click();
                }}
              >
                <Upload size={16} className="mx-auto text-neutral-400 mb-1" />
                <p className="text-xs font-semibold text-neutral-800">Drop Excel (.xlsx, .csv) to import recipient list</p>
              </div>

              <button
                onClick={handleSendMoreInvites}
                disabled={sendingInvites || !emailText.trim()}
                className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                {sendingInvites ? 'Sending Invites...' : 'Send Email Invites'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Filter Tabs & Main View ──────────────────────────────────────────────────

const STATUS_FILTERS = ['all', 'draft', 'active', 'paused', 'closed'] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

export default function SurveysManager() {
  const router = useRouter();
  const [surveys, setSurveys] = useState<SurveyRecord[]>([]);
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'results'>('list');
  const [selectedSurvey, setSelectedSurvey] = useState<SurveyRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [shareSurvey, setShareSurvey] = useState<SurveyRecord | null>(null);

  const loadSurveys = async () => {
    setLoading(true);
    try {
      const data = await fetchSurveys();
      setSurveys(data);
    } catch (err) {
      console.error('Failed to load surveys:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurveys();
  }, []);

  const filteredSurveys = useMemo(() => {
    return surveys.filter((s) => {
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [surveys, statusFilter, searchQuery]);

  const handleCreate = () => {
    setSelectedSurvey(null);
    setView('create');
  };

  const handleEdit = (survey: SurveyRecord) => {
    setSelectedSurvey(survey);
    setView('edit');
  };

  const handleViewResults = (survey: SurveyRecord) => {
    setSelectedSurvey(survey);
    setView('results');
  };

  const upsertSurvey = (survey: SurveyRecord) => {
    setSurveys((prev) => {
      const exists = prev.some((item) => item.surveyId === survey.surveyId);
      return exists ? prev.map((item) => (item.surveyId === survey.surveyId ? survey : item)) : [survey, ...prev];
    });
    setSelectedSurvey((current) => (current?.surveyId === survey.surveyId ? survey : current));
  };

  const handleToggleStatus = async (survey: SurveyRecord) => {
    if (survey.status === 'draft') {
      alert('Open the survey and click "Publish Survey" to activate a draft');
      handleEdit(survey);
      return;
    }

    let nextStatus: SurveyStatus | null = null;
    if (survey.status === 'active') {
      if (!window.confirm(`Pause survey "${survey.title}"?`)) return;
      nextStatus = 'paused';
    } else if (survey.status === 'paused') {
      nextStatus = 'active';
    }

    if (!nextStatus) return;

    setMutating(true);
    try {
      const updated = await updateSurvey({ surveyId: survey.surveyId, status: nextStatus });
      upsertSurvey(updated);
    } catch (err: any) {
      alert(err?.message || 'Failed to update survey status');
    } finally {
      setMutating(false);
    }
  };

  const handleDelete = async (survey: SurveyRecord) => {
    if (!window.confirm(`Delete survey "${survey.title}"? This cannot be undone.`)) return;

    setMutating(true);
    try {
      await deleteSurvey(survey.surveyId);
      setSurveys((prev) => prev.filter((item) => item.surveyId !== survey.surveyId));
      if (selectedSurvey?.surveyId === survey.surveyId) setSelectedSurvey(null);
    } catch (err: any) {
      alert(err?.message || 'Failed to delete survey');
    } finally {
      setMutating(false);
    }
  };

  const handleSaveSurvey = async (survey: Partial<SurveyRecord>, inviteEmails: string[] = []) => {
    const isEdit = view === 'edit';
    setMutating(true);
    try {
      const saved = isEdit
        ? await updateSurvey({ ...survey, surveyId: survey.surveyId! })
        : await createSurvey(survey);
      upsertSurvey(saved);
      setView('list');

      if (inviteEmails.length > 0 && saved.status === 'active') {
        const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
        sendSurveyInvites({
          emails: inviteEmails,
          surveyUrl: `${appUrl}/survey/${saved.surveyId}`,
          surveyTitle: saved.title,
          surveyId: saved.surveyId,
        }).catch((e) => console.warn('Invite sending error:', e));
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to save survey');
    } finally {
      setMutating(false);
    }
  };

  const formatDate = (iso: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (view === 'create' || view === 'edit') {
    return (
      <SurveyForm
        survey={selectedSurvey}
        onSave={handleSaveSurvey}
        onCancel={() => setView('list')}
        saving={mutating}
      />
    );
  }

  if (view === 'results' && selectedSurvey) {
    return <SurveyResults survey={selectedSurvey} onBack={() => setView('list')} />;
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-neutral-50 font-sans">
      <div className="flex-1 overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">Surveys</h1>
            </div>
            <button
              onClick={handleCreate}
              disabled={mutating || loading}
              className="flex items-center gap-2 px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 shadow-xs disabled:opacity-50"
            >
              <Plus size={16} />
              <span>New Survey</span>
            </button>
          </div>

          {/* Minimalist Horizontal Metric Strip */}
          <div className="bg-white border border-neutral-200 rounded-xl shadow-xs p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 divide-y sm:divide-y-0 sm:divide-x divide-neutral-100">
              {[
                { label: 'Total Surveys', value: surveys.length },
                { label: 'Active', value: surveys.filter((s) => s.status === 'active').length },
                {
                  label: 'Total Responses',
                  value: surveys.reduce((acc, s) => acc + (s.totalResponses || 0), 0).toLocaleString(),
                },
                { label: 'Drafts', value: surveys.filter((s) => s.status === 'draft').length },
              ].map((stat, idx) => (
                <div key={stat.label} className={`${idx !== 0 ? 'pt-3 sm:pt-0 sm:pl-6' : ''}`}>
                  <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 leading-none">
                    {stat.value}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Search + Segmented Status Filter */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Search surveys by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 border border-neutral-200 bg-white text-xs font-medium rounded-xl focus:outline-none focus:border-neutral-950 transition-colors shadow-2xs placeholder:text-neutral-400"
              />
            </div>
            <div className="bg-neutral-100/70 border border-neutral-200/80 p-1 rounded-xl flex items-center gap-1">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    statusFilter === f
                      ? 'bg-white text-neutral-950 shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-neutral-50/80 border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold text-neutral-900">Survey Title</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900">Start Date</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900">End Date</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900 text-center">Responses</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900 text-center">Questions</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900 text-center">Status</th>
                  <th className="py-3.5 px-4 font-bold text-neutral-900 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-neutral-400">
                      Loading surveys...
                    </td>
                  </tr>
                ) : filteredSurveys.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-neutral-400">
                      No surveys found matching your query.
                    </td>
                  </tr>
                ) : (
                  filteredSurveys.map((s) => {
                    const canToggle = s.status === 'active' || s.status === 'paused';
                    return (
                      <tr key={s.surveyId} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="py-4 px-4 font-semibold text-neutral-950 max-w-xs truncate">
                          {s.title}
                        </td>
                        <td className="py-4 px-4 text-neutral-600 whitespace-nowrap text-[11px]">
                          {formatDate(s.startTime)}
                        </td>
                        <td className="py-4 px-4 text-neutral-600 whitespace-nowrap text-[11px]">
                          {formatDate(s.endTime)}
                        </td>
                        <td className="py-4 px-4 text-center font-mono text-neutral-900 text-xs font-semibold">
                          {s.totalResponses}
                        </td>
                        <td className="py-4 px-4 text-center font-mono text-neutral-900 text-xs font-semibold">
                          {(s.questions || []).length}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <StatusBadge status={s.status} />
                        </td>
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setShareSurvey(s)}
                              disabled={mutating}
                              className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-800 transition-colors cursor-pointer"
                              title="Share & invite"
                            >
                              <Link2 size={16} />
                            </button>

                            {s.totalResponses > 0 && (
                              <button
                                onClick={() => handleViewResults(s)}
                                className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-950 transition-colors cursor-pointer"
                                title="View Results"
                              >
                                <BarChart2 size={16} />
                              </button>
                            )}

                            {s.status !== 'closed' && (
                              <button
                                onClick={() => handleEdit(s)}
                                disabled={mutating}
                                className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-700 transition-colors cursor-pointer"
                                title="Edit"
                              >
                                <Edit2 size={16} />
                              </button>
                            )}

                            {canToggle && (
                              <button
                                onClick={() => handleToggleStatus(s)}
                                disabled={mutating}
                                className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-800 transition-colors cursor-pointer"
                                title={s.status === 'active' ? 'Pause' : 'Activate'}
                              >
                                {s.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                              </button>
                            )}

                            <button
                              onClick={() => handleDelete(s)}
                              disabled={mutating}
                              className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {shareSurvey && (
        <ShareLinkModal
          survey={shareSurvey}
          onClose={() => setShareSurvey(null)}
          onSurveyUpdated={upsertSurvey}
        />
      )}
    </div>
  );
}
