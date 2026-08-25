'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  ExternalLink,
  Code,
  AlertCircle,
  Calendar,
  Clock,
  Building2
} from 'lucide-react';
import { AdCampaignItem } from '@/lib/db/types';

interface CampaignsManagerViewProps {
  onCreateNew?: () => void;
  onEditCampaign?: (id: string) => void;
  onCampaignsUpdated?: () => void;
}

// Status Evaluator
function evaluateCampaignScheduleStatus(c: AdCampaignItem): {
  badge: string;
  color: string;
  isLive: boolean;
} {
  if (c.status === 'draft') {
    return { badge: 'DRAFT', color: 'bg-neutral-100 text-neutral-600 border-neutral-200', isLive: false };
  }
  if (c.status === 'inactive') {
    return { badge: 'PAUSED', color: 'bg-neutral-100 text-neutral-500 border-neutral-200', isLive: false };
  }

  const now = Date.now();
  // 1-minute buffer for immediate activation
  if (c.startDate) {
    const start = new Date(c.startDate).getTime();
    if (!isNaN(start) && start > now + 60000) {
      return { badge: 'SCHEDULED', color: 'bg-blue-50 text-blue-700 border-blue-200', isLive: false };
    }
  }
  if (c.endDate) {
    const end = new Date(c.endDate).getTime();
    if (!isNaN(end) && now > end) {
      return { badge: 'CLOSED', color: 'bg-neutral-100 text-neutral-600 border-neutral-200', isLive: false };
    }
  }

  return { badge: 'ACTIVE', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', isLive: true };
}

function formatScheduleDate(iso?: string): string {
  if (!iso) return 'Immediate';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Immediate';
    const day = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${mins}`;
  } catch {
    return 'Immediate';
  }
}

export default function CampaignsManagerView({
  onCreateNew,
  onEditCampaign,
  onCampaignsUpdated,
}: CampaignsManagerViewProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useState<AdCampaignItem[]>([]);
  const [filterSlot, setFilterSlot] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.status === 'success' && data.settings) {
        setCampaigns(data.settings.campaigns || []);
      }
    } catch (e) {
      console.error('Failed to load campaigns:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleSaveAll = async (customCampaigns?: AdCampaignItem[]) => {
    setSaveSuccess(false);
    setErrorMessage(null);

    const campaignsToSave = (customCampaigns || campaigns).filter((c) => Boolean(c.name?.trim()));

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaigns: campaignsToSave,
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSaveSuccess(true);
        onCampaignsUpdated?.();
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setErrorMessage(data.message || 'Failed to save campaigns');
      }
    } catch (e) {
      console.error('Failed to save campaigns:', e);
      setErrorMessage('Network error while saving campaigns');
    }
  };

  // Quick Toggle Status directly in Table
  const handleToggleStatus = (id: string) => {
    const updated = campaigns.map((c) => {
      if (c.id !== id) return c;
      const nextStatus = c.status === 'active' ? ('inactive' as const) : ('active' as const);
      return { ...c, status: nextStatus };
    });
    setCampaigns(updated);
    handleSaveAll(updated);
  };

  // Delete Campaign
  const handleDeleteCampaign = (id: string) => {
    const updated = campaigns.filter((c) => c.id !== id);
    setCampaigns(updated);
    handleSaveAll(updated);
  };

  // Filtered campaigns (Slot + Status)
  const filteredCampaigns = campaigns.filter((c) => {
    // 1. Slot Filter
    if (filterSlot !== 'all' && c.slot !== filterSlot) return false;

    // 2. Status Filter
    if (filterStatus === 'all') return true;

    const evalStatus = evaluateCampaignScheduleStatus(c);
    if (filterStatus === 'active') {
      return evalStatus.badge === 'ACTIVE' || evalStatus.badge === 'SCHEDULED';
    }
    if (filterStatus === 'paused') {
      return evalStatus.badge === 'PAUSED' || c.status === 'inactive';
    }
    if (filterStatus === 'draft') {
      return evalStatus.badge === 'DRAFT' || c.status === 'draft';
    }
    if (filterStatus === 'closed') {
      return evalStatus.badge === 'CLOSED' || (c.endDate && new Date(c.endDate).getTime() < Date.now());
    }

    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-neutral-600 font-sans">
          <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
          <span>Loading Campaign Manager...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-6 bg-neutral-50 min-h-screen text-neutral-900 font-sans">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight font-serif">
          Campaign Manager
        </h1>
      </div>
      <hr className="border-b mb-6 -mt-2 border-neutral-200 my-2" />

      {/* Clean Top Action Bar with Create Ad Campaign Button & Status Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Ad Campaign</span>
        </button>

        {/* Status Filter Tabs (all, active, paused, draft, closed) */}
        <div className="flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-xl shadow-xs shrink-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'paused', label: 'Paused' },
            { id: 'draft', label: 'Draft' },
            { id: 'closed', label: 'Closed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer capitalize ${
                filterStatus === tab.id
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2.5 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Campaigns updated successfully! Live website dynamically serves active flight schedules.</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Table Container */}
      <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Table Filter Tabs */}
        <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Ad Slots' },
              { id: 'leaderboard', label: 'Top Leaderboard' },
              { id: 'in_article', label: 'In-Article Mid-Story' },
              { id: 'sidebar', label: 'Blog Sidebar' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterSlot(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  filterSlot === tab.id
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-neutral-500 font-semibold">
            {filteredCampaigns.length} campaigns
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Campaign &amp; Company</th>
                <th className="py-3.5 px-4">Target Slot</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4 text-center">Impressions</th>
                <th className="py-3.5 px-4 text-center">Clicks / CTR</th>
                <th className="py-3.5 px-4">Creatives</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-neutral-400">
                    No campaigns found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map((c, idx) => {
                  const scheduleStatus = evaluateCampaignScheduleStatus(c);
                  const impressions = c.impressions || 0;
                  const clicks = c.clicks || 0;
                  const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00';
                  return (
                    <tr key={c.id} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-neutral-400 text-[11px]">
                        {idx + 1}
                      </td>

                      {/* Name & Company */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neutral-950 text-sm">{c.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
                            <Building2 className="w-3 h-3 text-neutral-500" />
                            {c.companyName || 'Brand Sponsor'}
                          </span>
                          {c.linkUrl && (
                            <a
                              href={c.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-0.5 truncate max-w-xs"
                            >
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Slot */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                            c.slot === 'sidebar'
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : c.slot === 'in_article'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {c.slot === 'in_article'
                            ? `In-Article (Para #${c.paragraphIndex || 2})`
                            : c.slot === 'leaderboard'
                            ? 'Top Leaderboard'
                            : 'Blog Sidebar'}
                        </span>
                      </td>

                      {/* Schedule */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5 text-[11px]">
                          <div className="flex items-center gap-1 text-neutral-700">
                            <Calendar className="w-3 h-3 text-neutral-400 shrink-0" />
                            <span>Start: <strong>{formatScheduleDate(c.startDate)}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 text-neutral-500">
                            <Clock className="w-3 h-3 text-neutral-400 shrink-0" />
                            <span>End: <strong>{formatScheduleDate(c.endDate)}</strong></span>
                          </div>
                        </div>
                      </td>

                      {/* Impressions Metric */}
                      <td className="py-3.5 px-4 text-center font-mono">
                        <span className="font-bold text-neutral-950 text-xs">
                          {impressions.toLocaleString()}
                        </span>
                      </td>

                      {/* Clicks & CTR Metric */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 font-mono">
                          <span className="font-bold text-neutral-950 text-xs">
                            {clicks.toLocaleString()}
                          </span>
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                            {ctr}%
                          </span>
                        </div>
                      </td>

                      {/* Creatives */}
                      <td className="py-3.5 px-4">
                        {c.type === 'image' ? (
                          <div className="flex items-center gap-1.5">
                            {c.imageUrl && (
                              <img
                                src={c.imageUrl}
                                alt="Desktop"
                                title="Desktop Banner"
                                className="w-10 h-7 object-cover rounded border border-neutral-200 bg-neutral-100"
                              />
                            )}
                            {c.mobileImageUrl && (
                              <img
                                src={c.mobileImageUrl}
                                alt="Mobile"
                                title="Mobile Banner"
                                className="w-7 h-7 object-cover rounded border border-neutral-200 bg-neutral-100"
                              />
                            )}
                            <span className="text-[10px] text-neutral-500 font-mono">Image</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-neutral-700">
                            <Code className="w-3.5 h-3.5 text-violet-600" />
                            <span className="text-[11px] font-mono text-neutral-600">HTML Code</span>
                          </div>
                        )}
                      </td>

                      {/* Status Badge & 1-Click Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(c.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${scheduleStatus.color}`}
                          title="Click to toggle Active/Inactive"
                        >
                          {scheduleStatus.isLive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                          )}
                          <span>{scheduleStatus.badge}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditCampaign?.(c.id)}
                            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                            title="Edit Campaign"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCampaign(c.id)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
  );
}
