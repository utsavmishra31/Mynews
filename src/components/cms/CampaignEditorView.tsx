'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  Upload,
  X,
  ExternalLink,
  Code,
  Image as ImageIcon,
  AlertCircle,
  Smartphone,
  Monitor,
  Building2,
  FileCheck,
  Sparkles,
  Eye,
  RefreshCw,
  Maximize2
} from 'lucide-react';
import { AdCampaignItem, CmsSettingsRecord } from '@/lib/db/types';

interface CampaignEditorViewProps {
  initialCampaignId?: string | null;
  onExit: () => void;
}

// Helper to get local YYYY-MM-DDTHH:mm string
function getLocalDatetimeString(dateObj: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
}

export default function CampaignEditorView({
  initialCampaignId,
  onExit,
}: CampaignEditorViewProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form State
  const [campaignId, setCampaignId] = useState<string>(initialCampaignId || `campaign-${Date.now()}`);
  const [name, setName] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [slot, setSlot] = useState<'sidebar' | 'in_article' | 'leaderboard'>('leaderboard');
  const [leaderboardPosition, setLeaderboardPosition] = useState<'above_navbar' | 'below_navbar'>('above_navbar');
  const [sizeFormat, setSizeFormat] = useState<string>('728x90');
  const [mobileSizeFormat, setMobileSizeFormat] = useState<string>('300x250');
  const [customWidth, setCustomWidth] = useState<number>(728);
  const [customHeight, setCustomHeight] = useState<number>(90);
  const [autoDimensionFromImage, setAutoDimensionFromImage] = useState<boolean>(false);
  const [paragraphIndex, setParagraphIndex] = useState<number>(2);
  const [type, setType] = useState<'image' | 'code'>('image');

  // Flight Dates State (YYYY-MM-DDTHH:mm)
  const [startInput, setStartInput] = useState<string>('');
  const [endInput, setEndInput] = useState<string>('');

  // Desktop & Mobile creatives
  const [imageUrl, setImageUrl] = useState<string>('');
  const [mobileImageUrl, setMobileImageUrl] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [htmlCode, setHtmlCode] = useState<string>('');
  const [mobileHtmlCode, setMobileHtmlCode] = useState<string>('');

  // Interactive Preview Modal State
  const [previewModalOpen, setPreviewModalOpen] = useState<boolean>(false);
  const [previewTab, setPreviewTab] = useState<'desktop' | 'mobile'>('desktop');

  // Load existing campaign data if editing
  useEffect(() => {
    async function loadCampaign() {
      setLoading(true);
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.status === 'success' && data.settings) {
          const settings = data.settings as CmsSettingsRecord;
          const found = (settings.campaigns || []).find((c) => c.id === initialCampaignId);
          if (found) {
            setCampaignId(found.id);
            setName(found.name || '');
            setCompanyName(found.companyName || '');
            setSlot(found.slot || 'leaderboard');
            setSizeFormat(found.sizeFormat || (found.slot === 'sidebar' ? '300x250' : '728x90'));
            setMobileSizeFormat(found.mobileSizeFormat || (found.sizeFormat === '16:9' ? '16:9' : '300x250'));
            setLeaderboardPosition(found.leaderboardPosition || 'above_navbar');
            setCustomWidth(found.customWidth || 728);
            setCustomHeight(found.customHeight || 90);
            setParagraphIndex(found.paragraphIndex || 2);
            setType(found.type || 'image');
            setStartInput(found.startDate ? found.startDate.slice(0, 16) : '');
            setEndInput(found.endDate ? found.endDate.slice(0, 16) : '');
            setImageUrl(found.imageUrl || '');
            setMobileImageUrl(found.mobileImageUrl || '');
            setLinkUrl(found.linkUrl || '');
            setHtmlCode(found.htmlCode || '');
            setMobileHtmlCode(found.mobileHtmlCode || '');
          } else {
            // New campaign defaults: now to +30 days
            const now = new Date();
            const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            setStartInput(getLocalDatetimeString(now));
            setEndInput(getLocalDatetimeString(future));
          }
        }
      } catch (err) {
        console.error('Failed to load campaign for editing:', err);
      } finally {
        setLoading(false);
      }
    }

    loadCampaign();
  }, [initialCampaignId]);

  // Save Campaign (Active or Draft)
  const handleSave = async (targetStatus: 'active' | 'draft') => {
    setValidationError(null);

    // Validate Required Fields: Campaign Name & Company Name
    if (!name.trim()) {
      setValidationError('Campaign Name is required.');
      return;
    }
    if (!companyName.trim()) {
      setValidationError('Company / Brand Name is required.');
      return;
    }

    if (startInput && endInput) {
      if (new Date(endInput).getTime() <= new Date(startInput).getTime()) {
        setValidationError('End Date & Time must be scheduled after Start Date & Time.');
        return;
      }
    }

    setSaving(true);
    setSaveSuccess(false);

    try {
      // 1. Fetch current campaigns list
      const getRes = await fetch('/api/settings');
      const getData = await getRes.json();
      const currentList: AdCampaignItem[] = getData.settings?.campaigns || [];

      // 2. Prepare updated or new item
      const itemToSave: AdCampaignItem = {
        id: campaignId,
        name: name.trim(),
        companyName: companyName.trim(),
        slot,
        leaderboardPosition: slot === 'leaderboard' ? leaderboardPosition : undefined,
        customWidth: slot === 'sidebar' ? 300 : (customWidth || 728),
        customHeight: slot === 'sidebar' ? 250 : (customHeight || 90),
        paragraphIndex: slot === 'in_article' ? paragraphIndex : undefined,
        type,
        sizeFormat: slot === 'sidebar' ? '300x250' : (sizeFormat || (customWidth === 300 && customHeight === 250 ? '300x250' : (customWidth === 800 && customHeight === 450 ? '16:9' : '728x90'))),
        mobileSizeFormat: slot === 'in_article' ? (mobileSizeFormat || (sizeFormat === '16:9' ? '16:9' : '300x250')) : '300x250',
        startDate: startInput ? new Date(startInput).toISOString() : undefined,
        endDate: endInput ? new Date(endInput).toISOString() : undefined,
        imageUrl: type === 'image' ? (imageUrl.trim() || undefined) : undefined,
        mobileImageUrl: type === 'image' ? (mobileImageUrl.trim() || undefined) : undefined,
        linkUrl: linkUrl.trim() || undefined,
        htmlCode: type === 'code' ? (htmlCode.trim() || undefined) : undefined,
        mobileHtmlCode: type === 'code' ? (mobileHtmlCode.trim() || undefined) : undefined,
        status: targetStatus,
        updatedAt: new Date().toISOString(),
      };

      // 3. Merge with existing list
      const existingIdx = currentList.findIndex((c) => c.id === campaignId);
      let updatedCampaigns: AdCampaignItem[];
      if (existingIdx >= 0) {
        updatedCampaigns = [...currentList];
        updatedCampaigns[existingIdx] = itemToSave;
      } else {
        itemToSave.createdAt = new Date().toISOString();
        updatedCampaigns = [itemToSave, ...currentList];
      }

      // 4. Save to CMS backend
      const postRes = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaigns: updatedCampaigns }),
      });
      const postData = await postRes.json();

      if (postData.status === 'success') {
        setSaveSuccess(true);
        setTimeout(() => {
          onExit();
        }, 800);
      } else {
        setValidationError(postData.message || 'Failed to save campaign settings.');
      }
    } catch (err) {
      console.error('Failed to save campaign:', err);
      setValidationError('Network error while saving campaign. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Image Dimension Validation Helper
  const validateImageDimensions = (
    file: File,
    targetW: number,
    targetH: number,
    isAspectRatio16by9 = false
  ): Promise<{ valid: boolean; actualW: number; actualH: number }> => {
    return new Promise((resolve) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const actualW = img.naturalWidth;
        const actualH = img.naturalHeight;
        if (isAspectRatio16by9) {
          const ratio = actualW / actualH;
          const targetRatio = 16 / 9;
          const isMatch = Math.abs(ratio - targetRatio) < 0.05;
          resolve({
            valid: isMatch,
            actualW,
            actualH,
          });
        } else {
          resolve({
            valid: actualW === targetW && actualH === targetH,
            actualW,
            actualH,
          });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ valid: false, actualW: 0, actualH: 0 });
      };
      img.src = objectUrl;
    });
  };

  // File Upload Helper (Desktop)
  const handleDesktopFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValidationError(null);

    // If Auto-Detect is enabled for leaderboard or slot, capture dimensions dynamically from image
    if (autoDimensionFromImage && slot === 'leaderboard') {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = async () => {
        URL.revokeObjectURL(objectUrl);
        const actualW = img.naturalWidth;
        const actualH = img.naturalHeight;
        setCustomWidth(actualW);
        setCustomHeight(actualH);

        const formData = new FormData();
        formData.append('file', file);
        try {
          const res = await fetch('/api/upload', { method: 'POST', body: formData });
          const data = await res.json();
          if (data.status === 'success' && data.url) {
            setImageUrl(data.url);
          } else {
            setValidationError(data.message || 'Image upload failed.');
          }
        } catch (err) {
          console.error('Desktop image upload failed:', err);
          setValidationError('Network error while uploading desktop image.');
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setValidationError('Failed to read image file dimensions.');
      };
      img.src = objectUrl;
      return;
    }

    const isDesktop16by9 = slot === 'in_article' && (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450));
    const targetW = slot === 'sidebar' ? 300 : (customWidth || 728);
    const targetH = slot === 'sidebar' ? 250 : (customHeight || 90);

    const check = await validateImageDimensions(file, targetW, targetH, isDesktop16by9);
    if (!check.valid) {
      setValidationError(
        isDesktop16by9
          ? `Invalid image ratio (${check.actualW}x${check.actualH}px). Required: 16:9 Aspect Ratio (e.g. 640x360px, 800x450px or 1200x675px).`
          : `Invalid image size (${check.actualW}x${check.actualH}px). Required: ${targetW}x${targetH}px.`
      );
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        setImageUrl(data.url);
      } else {
        setValidationError(data.message || 'Image upload failed.');
      }
    } catch (err) {
      console.error('Desktop image upload failed:', err);
      setValidationError('Network error while uploading desktop image.');
    }
  };

  // File Upload Helper (Mobile)
  const handleMobileFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValidationError(null);
    const isMobile16by9 = slot === 'in_article' && mobileSizeFormat === '16:9';
    const targetW = 300;
    const targetH = 250;

    const check = await validateImageDimensions(file, targetW, targetH, isMobile16by9);
    if (!check.valid) {
      setValidationError(
        isMobile16by9
          ? `Invalid image ratio (${check.actualW}x${check.actualH}px). Required: 16:9 Aspect Ratio (e.g. 640x360px, 800x450px or 1200x675px).`
          : `Invalid image size (${check.actualW}x${check.actualH}px). Required: ${targetW}x${targetH}px.`
      );
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        setMobileImageUrl(data.url);
      } else {
        setValidationError(data.message || 'Mobile image upload failed.');
      }
    } catch (err) {
      console.error('Mobile image upload failed:', err);
      setValidationError('Network error while uploading mobile image.');
    }
  };

  // Auto-dismiss validation error toast after 5 seconds
  useEffect(() => {
    if (validationError) {
      const timer = setTimeout(() => {
        setValidationError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [validationError]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-neutral-600 font-sans">
          <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
          <span>Loading Campaign Editor...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans pb-16">
      {/* ================= FIXED TOP MINIMAL ERROR TOAST ================= */}
      {validationError && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] sm:w-auto animate-in fade-in slide-in-from-top-3 duration-150">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-neutral-950 text-white border border-neutral-800 rounded-full shadow-2xl backdrop-blur-md text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="truncate">{validationError}</span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="p-1 ml-1 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer transition-colors"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Header Sticky Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200 px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors cursor-pointer"
            title="Back to Campaign Manager"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-neutral-950 font-serif">
              {initialCampaignId ? 'Edit Ad Campaign & Schedule' : 'Create New Ad Campaign & Schedule'}
            </h1>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Real Size Preview Button */}
          <button
            type="button"
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            title="Preview Real Size Ad"
          >
            <Eye className="w-3.5 h-3.5 text-neutral-700" />
            <span>Preview Ad</span>
          </button>

          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <FileCheck className="w-3.5 h-3.5 text-neutral-600" />
            <span>Save as Draft</span>
          </button>

          <button
            onClick={() => handleSave('active')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs disabled:opacity-50"
          >
            {saving ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{initialCampaignId ? 'Update & Launch' : 'Schedule & Launch Campaign'}</span>
          </button>
        </div>
      </header>

      {/* Main Form Content Container */}
      <main className="max-w-5xl mx-auto px-6 sm:px-10 pt-8 space-y-6">
        {/* Notifications & Validation Alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2.5 shadow-xs">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Campaign saved successfully! Returning to Campaign Manager...</span>
          </div>
        )}

        {validationError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2.5 shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* SECTION 1: Required Information (Campaign Name & Company Name) */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="border-b border-neutral-200 pb-3">
            <h2 className="text-sm font-bold text-neutral-950 font-serif">1. Campaign &amp; Sponsor Identification</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-900">
                Campaign Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-900">
                Company / Brand Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Target Placement & Destination URL */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="border-b border-neutral-200 pb-3">
            <h2 className="text-sm font-bold text-neutral-950 font-serif">2. Target Editorial Placement Slot</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-700">Target Placement Slot</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
              >
                <option value="leaderboard">Leaderboard Header (Home, Sections &amp; Blogs)</option>
                <option value="in_article">In-Article Mid-Story (Blog Story Body)</option>
                <option value="sidebar">Blog Sidebar (Right Column)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-700">Destination Sponsor URL</label>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          </div>

          {/* Leaderboard Specific Options: Position (Above vs Below Navbar) & Custom Dimensions */}
          {slot === 'leaderboard' && (
            <div className="space-y-4 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl">
              {/* Leaderboard Position: Above Navbar vs Below Navbar */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-800">
                  Leaderboard Display Position
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLeaderboardPosition('above_navbar')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      leaderboardPosition === 'above_navbar'
                        ? 'bg-white border-neutral-950 ring-2 ring-neutral-950 shadow-xs'
                        : 'bg-white/60 border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-neutral-900">Above Navbar (Page Top)</div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Scrolls away naturally when scrolling down
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLeaderboardPosition('below_navbar')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      leaderboardPosition === 'below_navbar'
                        ? 'bg-white border-neutral-950 ring-2 ring-neutral-950 shadow-xs'
                        : 'bg-white/60 border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-neutral-900">Below Navbar (Sub Header)</div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Renders underneath the sticky navigation bar
                    </div>
                  </button>
                </div>
              </div>

              {/* Dynamic Desktop Dimensions (Width & Height) */}
              <div className="space-y-3 pt-3 border-t border-neutral-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="block text-xs font-bold text-neutral-800">
                    Desktop Banner Dimensions (Pixels)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDimensionFromImage(true);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        autoDimensionFromImage
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                      }`}
                    >
                      Auto from Image (Full Dynamic)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDimensionFromImage(false);
                        setCustomWidth(728);
                        setCustomHeight(90);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        !autoDimensionFromImage && customWidth === 728 && customHeight === 90
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                      }`}
                    >
                      728x90 (Default)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDimensionFromImage(false);
                        setCustomWidth(970);
                        setCustomHeight(250);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        !autoDimensionFromImage && customWidth === 970 && customHeight === 250
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                      }`}
                    >
                      970x250 (Billboard)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDimensionFromImage(false);
                        setCustomWidth(970);
                        setCustomHeight(90);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        !autoDimensionFromImage && customWidth === 970 && customHeight === 90
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300'
                      }`}
                    >
                      970x90
                    </button>
                  </div>
                </div>

                {autoDimensionFromImage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-semibold flex items-center gap-2">
                    <span><strong>Full Dynamic Mode Enabled:</strong> Whichever desktop image size you upload, the leaderboard will automatically adopt its exact natural width &amp; height.</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] text-neutral-600 font-semibold">
                      Width (px) {autoDimensionFromImage && '(Auto-Detected)'}
                    </span>
                    <input
                      type="number"
                      min={100}
                      max={1920}
                      value={customWidth}
                      onChange={(e) => {
                        setAutoDimensionFromImage(false);
                        setCustomWidth(Math.max(50, parseInt(e.target.value) || 728));
                      }}
                      className="w-full px-3.5 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-neutral-600 font-semibold">
                      Height (px) {autoDimensionFromImage && '(Auto-Detected)'}
                    </span>
                    <input
                      type="number"
                      min={30}
                      max={800}
                      value={customHeight}
                      onChange={(e) => {
                        setAutoDimensionFromImage(false);
                        setCustomHeight(Math.max(20, parseInt(e.target.value) || 90));
                      }}
                      className="w-full px-3.5 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* In-Article Mid-Story Options (Paragraph Selector & 3 Desktop Size Options) */}
          {slot === 'in_article' && (
            <div className="space-y-4 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl">
              {/* Paragraph Number Selector */}
              <div className="space-y-1.5 p-4 bg-amber-50/80 border border-amber-200 rounded-xl">
                <label className="block text-xs font-bold text-amber-950">
                  Insert After Paragraph Number
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={paragraphIndex}
                    onChange={(e) => setParagraphIndex(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 px-3.5 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="text-[11px] text-amber-800 leading-snug">
                    Shows after Paragraph {paragraphIndex}. If that paragraph has an inline image attached, the ad renders <strong>above that inline image</strong>.
                  </span>
                </div>
              </div>

              {/* 3 Desktop Size Options */}
              <div className="space-y-3 pt-3 border-t border-neutral-200">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-neutral-800">
                    Desktop Banner Dimensions (Choose Size)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Option 1: 728x90 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSizeFormat('728x90');
                        setCustomWidth(728);
                        setCustomHeight(90);
                      }}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        sizeFormat === '728x90' || (customWidth === 728 && customHeight === 90 && sizeFormat !== '300x250' && sizeFormat !== '16:9')
                          ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-xs font-bold">728 × 90 px</div>
                      <div className={`text-[11px] mt-0.5 ${sizeFormat === '728x90' || (customWidth === 728 && customHeight === 90 && sizeFormat !== '300x250' && sizeFormat !== '16:9') ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Standard horizontal banner
                      </div>
                    </button>

                    {/* Option 2: 300x250 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSizeFormat('300x250');
                        setCustomWidth(300);
                        setCustomHeight(250);
                      }}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        sizeFormat === '300x250' || (customWidth === 300 && customHeight === 250)
                          ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-xs font-bold">300 × 250 px</div>
                      <div className={`text-[11px] mt-0.5 ${sizeFormat === '300x250' || (customWidth === 300 && customHeight === 250) ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Sidebar ad size (Rectangle)
                      </div>
                    </button>

                    {/* Option 3: 16:9 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSizeFormat('16:9');
                        setCustomWidth(800);
                        setCustomHeight(450);
                      }}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)
                          ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-xs font-bold">16:9 Aspect Ratio</div>
                      <div className={`text-[11px] mt-0.5 ${sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450) ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Same size as inline news image
                      </div>
                    </button>
                  </div>
                </div>

                {sizeFormat === '16:9' && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs font-semibold flex items-center gap-2">
                    <span><strong>16:9 Aspect Ratio Selected:</strong> Ad takes the exact layout space and proportion of an inline editorial news photo.</span>
                  </div>
                )}

                {sizeFormat === '300x250' && (
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-900 text-xs font-semibold flex items-center gap-2">
                    <span><strong>300x250 Medium Rectangle Selected:</strong> Compact box banner rendered centered inside the story body.</span>
                  </div>
                )}

                {(sizeFormat === '728x90' || (!sizeFormat && customWidth === 728)) && (
                  <div className="p-3 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-800 text-xs font-semibold flex items-center gap-2">
                    <span><strong>728x90 Standard Leaderboard Selected:</strong> Classic horizontal mid-article banner.</span>
                  </div>
                )}
              </div>

              {/* Mobile Size Options for In-Article Slot (300x250 Box vs 16:9 Aspect Ratio) */}
              <div className="space-y-3 pt-3 border-t border-neutral-200">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-neutral-800">
                    Mobile View Banner Dimensions (Choose Size)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Mobile Option 1: 300x250 */}
                    <button
                      type="button"
                      onClick={() => setMobileSizeFormat('300x250')}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        mobileSizeFormat === '300x250'
                          ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-xs font-bold">300 × 250 px</div>
                      <div className={`text-[11px] mt-0.5 ${mobileSizeFormat === '300x250' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Standard mobile rectangle box ad
                      </div>
                    </button>

                    {/* Mobile Option 2: 16:9 Aspect Ratio */}
                    <button
                      type="button"
                      onClick={() => setMobileSizeFormat('16:9')}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        mobileSizeFormat === '16:9'
                          ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-xs font-bold">16:9 Aspect Ratio</div>
                      <div className={`text-[11px] mt-0.5 ${mobileSizeFormat === '16:9' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        Same size as mobile view inline news image
                      </div>
                    </button>
                  </div>
                </div>

                {mobileSizeFormat === '16:9' && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs font-semibold flex items-center gap-2">
                    <span><strong>Mobile 16:9 Aspect Ratio:</strong> Ad takes the exact layout space and full-width proportions of a mobile inline news image.</span>
                  </div>
                )}

                {mobileSizeFormat === '300x250' && (
                  <div className="p-3 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-800 text-xs font-semibold flex items-center gap-2">
                    <span><strong>Mobile 300x250 Box:</strong> Standard centered mobile ad banner.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: Flight Schedule (Start & End Date with Time) */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="border-b border-neutral-200 pb-3">
            <h2 className="text-sm font-bold text-neutral-950 font-serif">3. Flight Schedule</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Start Date & Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-700">
                Campaign Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>

            {/* End Date & Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-700">
                Campaign End Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono font-semibold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Creative Type Selector & Uploaders */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
            <h2 className="text-sm font-bold text-neutral-950 font-serif">4. Ad Creative &amp; Media Assets</h2>
            <button
              type="button"
              onClick={() => setPreviewModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-neutral-700 hover:text-neutral-950 underline"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Real Size Preview</span>
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-neutral-700">Creative Format Type</label>
            <div className="grid grid-cols-2 gap-3 max-w-md">
              <button
                type="button"
                onClick={() => setType('image')}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  type === 'image'
                    ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Image Banner</span>
              </button>

              <button
                type="button"
                onClick={() => setType('code')}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  type === 'code'
                    ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <Code className="w-4 h-4" />
                <span>HTML Embed</span>
              </button>
            </div>
          </div>

          {/* Image Creatives (Desktop & Mobile upload placeholders) */}
          {type === 'image' && (
            <div className="space-y-5 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                {/* Desktop Upload Box & Premium Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                    <div className="flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-neutral-500" />
                      <span>
                        Desktop View Banner (
                        {autoDimensionFromImage && slot === 'leaderboard'
                          ? 'Auto Dimension / Any Size'
                          : slot === 'sidebar'
                          ? '300x250'
                          : `${customWidth || 728}x${customHeight || 90}`}
                        )
                      </span>
                    </div>
                    {imageUrl && (
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                        Uploaded
                      </span>
                    )}
                  </div>

                  {imageUrl ? (
                    <div className="relative border border-neutral-300 overflow-hidden bg-neutral-100 aspect-16/9 flex items-center justify-center group shadow-xs">
                      <img
                        src={imageUrl}
                        alt="Desktop Banner Preview"
                        className="w-full h-full object-contain"
                      />
                      {/* Interactive Action Toolbar directly inside the box */}
                      <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTab('desktop');
                            setPreviewModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Change</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleDesktopFileUpload}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-neutral-300 hover:border-neutral-400 bg-neutral-50 hover:bg-neutral-100 aspect-16/9 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors">
                      <Upload className="w-6 h-6 text-neutral-400 mb-1" />
                      <span className="text-xs font-semibold text-neutral-700">
                        Upload Desktop Banner (
                        {autoDimensionFromImage && slot === 'leaderboard'
                          ? 'Auto Dimension / Any Size'
                          : slot === 'sidebar'
                          ? '300x250'
                          : `${customWidth || 728}x${customHeight || 90}`}
                        )
                      </span>
                      <span className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, WebP</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleDesktopFileUpload}
                      />
                    </label>
                  )}
                </div>

                {/* Mobile Upload Box & Premium Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                    <div className="flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-neutral-500" />
                      <span>
                        Mobile View Banner (
                        {slot === 'in_article' && mobileSizeFormat === '16:9' ? '16:9 Aspect Ratio / 640x360' : '300x250'}
                        )
                      </span>
                    </div>
                    {mobileImageUrl && (
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                        Uploaded
                      </span>
                    )}
                  </div>

                  {mobileImageUrl ? (
                    <div className="relative border border-neutral-300 overflow-hidden bg-neutral-100 aspect-16/9 flex items-center justify-center group shadow-xs">
                      <img
                        src={mobileImageUrl}
                        alt="Mobile Banner Preview"
                        className="w-full h-full object-contain"
                      />
                      {/* Interactive Action Toolbar directly inside the box */}
                      <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTab('mobile');
                            setPreviewModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Change</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleMobileFileUpload}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setMobileImageUrl('')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-neutral-300 hover:border-neutral-400 bg-neutral-50 hover:bg-neutral-100 aspect-16/9 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors">
                      <Upload className="w-6 h-6 text-neutral-400 mb-1" />
                      <span className="text-xs font-semibold text-neutral-700">
                        Upload Mobile Banner ({slot === 'in_article' && mobileSizeFormat === '16:9' ? '16:9 Aspect Ratio / e.g. 640x360' : '300x250 Box'})
                      </span>
                      <span className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, WebP</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleMobileFileUpload}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Code Creatives (Two HTML Embeds: Desktop & Mobile) */}
          {type === 'code' && (
            <div className="space-y-5 pt-2">
              {/* Desktop Embed */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                  <div className="flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Desktop HTML / AdSense Embed Code</span>
                  </div>
                  {htmlCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewTab('desktop');
                        setPreviewModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-neutral-900 underline inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> Preview Code
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
                />
              </div>

              {/* Mobile Embed */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                  <div className="flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Mobile HTML / AdSense Embed Code</span>
                  </div>
                  {mobileHtmlCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewTab('mobile');
                        setPreviewModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-neutral-900 underline inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> Preview Code
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={mobileHtmlCode}
                  onChange={(e) => setMobileHtmlCode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-950 resize-none"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= REAL SIZE & HTML PREVIEW MODAL ================= */}
      {previewModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-neutral-200 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-neutral-950 font-serif">
                  Ad Creative Real-Size Preview
                </h3>
                <span className="text-xs text-neutral-500">
                  {name || 'Untitled Campaign'} • {companyName || 'Sponsor'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* View Tabs (Desktop vs Mobile) */}
            <div className="flex items-center gap-2 border-b border-neutral-200 pb-2">
              <button
                type="button"
                onClick={() => setPreviewTab('desktop')}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  previewTab === 'desktop'
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>Desktop View ({slot === 'sidebar' ? '300x250' : `${customWidth || 728}x${customHeight || 90}`})</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewTab('mobile')}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  previewTab === 'mobile'
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Mobile View (300x250)</span>
              </button>
            </div>

            {/* Rendered Preview Box */}
            <div className="p-6 bg-neutral-100 border border-neutral-200 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
              {previewTab === 'desktop' ? (
                <div className="space-y-2 w-full max-w-[980px] text-center">
                  <div className="text-[10px] uppercase font-bold text-neutral-400">
                    Advertisement
                  </div>

                  {type === 'image' ? (
                    imageUrl ? (
                      <div className={`border border-neutral-300 overflow-hidden bg-white inline-block shadow-sm ${
                        (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? 'aspect-16/9 w-[800px] max-w-full' : ''
                      }`}>
                        <a
                          href={linkUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group relative w-full h-full"
                        >
                          <img
                            src={imageUrl}
                            alt={name}
                            style={{
                              width: (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? '100%' : `${slot === 'sidebar' ? 300 : (customWidth || 728)}px`,
                              maxHeight: (sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? '450px' : `${slot === 'sidebar' ? 250 : (customHeight || 90)}px`,
                              maxWidth: '100%',
                            }}
                            className={(sizeFormat === '16:9' || (customWidth === 800 && customHeight === 450)) ? 'w-full h-full object-cover' : 'object-contain'}
                          />
                          <div className="absolute top-1 right-1 p-1 bg-neutral-900/70 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            <ExternalLink className="w-3 h-3" />
                          </div>
                        </a>
                      </div>
                    ) : (
                      <div className="p-8 text-neutral-400 text-xs font-sans">
                        No Desktop Banner image uploaded yet.
                      </div>
                    )
                  ) : htmlCode ? (
                    <div
                      className="border border-neutral-300 bg-white p-4 overflow-hidden shadow-sm inline-block min-w-[300px]"
                      dangerouslySetInnerHTML={{ __html: htmlCode }}
                    />
                  ) : (
                    <div className="p-8 text-neutral-400 text-xs font-sans">
                      No Desktop HTML code entered yet.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 max-w-[340px] w-full text-center">
                  <div className="text-[10px] uppercase font-bold text-neutral-400">
                    Advertisement
                  </div>

                  {type === 'image' ? (
                    (mobileImageUrl || imageUrl) ? (
                      <div className={`border border-neutral-300 overflow-hidden bg-white inline-block shadow-sm ${
                        (slot === 'in_article' && mobileSizeFormat === '16:9') ? 'aspect-16/9 w-full max-w-[340px]' : ''
                      }`}>
                        <a
                          href={linkUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group relative w-full h-full"
                        >
                          <img
                            src={mobileImageUrl || imageUrl}
                            alt={name}
                            className={`w-full ${(slot === 'in_article' && mobileSizeFormat === '16:9') ? 'h-full object-cover' : 'w-[300px] h-[250px] object-cover'}`}
                          />
                          <div className="absolute top-1 right-1 p-1 bg-neutral-900/70 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            <ExternalLink className="w-3 h-3" />
                          </div>
                        </a>
                      </div>
                    ) : (
                      <div className="p-8 text-neutral-400 text-xs font-sans">
                        No Mobile Banner image uploaded yet.
                      </div>
                    )
                  ) : (mobileHtmlCode || htmlCode) ? (
                    <div
                      className="border border-neutral-300 bg-white p-4 rounded overflow-hidden shadow-sm inline-block w-[300px]"
                      dangerouslySetInnerHTML={{ __html: mobileHtmlCode || htmlCode }}
                    />
                  ) : (
                    <div className="p-8 text-neutral-400 text-xs font-sans">
                      No Mobile HTML code entered yet.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2">
              {linkUrl && (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-neutral-700 hover:text-neutral-950 underline inline-flex items-center gap-1"
                >
                  <span>Test Destination Link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="ml-auto px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
