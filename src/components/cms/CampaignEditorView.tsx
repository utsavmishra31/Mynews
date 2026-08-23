'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  X,
  AlertCircle,
  FileCheck,
  Sparkles,
  Eye,
} from 'lucide-react';
import { AdCampaignItem, CmsSettingsRecord } from '@/lib/db/types';
import CustomDateTimePicker from '@/components/common/CustomDateTimePicker';
import CampaignPreviewModal from '@/components/cms/campaign-editor/CampaignPreviewModal';
import CampaignPlacementSection from '@/components/cms/campaign-editor/CampaignPlacementSection';
import CampaignCreativeSection from '@/components/cms/campaign-editor/CampaignCreativeSection';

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
            onClick={() => {
              setPreviewTab('desktop');
              setPreviewModalOpen(true);
            }}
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
        <CampaignPlacementSection
          slot={slot}
          setSlot={setSlot}
          linkUrl={linkUrl}
          setLinkUrl={setLinkUrl}
          leaderboardPosition={leaderboardPosition}
          setLeaderboardPosition={setLeaderboardPosition}
          autoDimensionFromImage={autoDimensionFromImage}
          setAutoDimensionFromImage={setAutoDimensionFromImage}
          customWidth={customWidth}
          setCustomWidth={setCustomWidth}
          customHeight={customHeight}
          setCustomHeight={setCustomHeight}
          paragraphIndex={paragraphIndex}
          setParagraphIndex={setParagraphIndex}
          sizeFormat={sizeFormat}
          setSizeFormat={setSizeFormat}
          mobileSizeFormat={mobileSizeFormat}
          setMobileSizeFormat={setMobileSizeFormat}
        />

        {/* SECTION 3: Flight Schedule (Start & End Date with Time) */}
        <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="border-b border-neutral-200 pb-3">
            <h2 className="text-sm font-bold text-neutral-950 font-serif">3. Flight Schedule</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Start Date & Time */}
            <div className="space-y-1.5">
              <CustomDateTimePicker
                label="Campaign Start Date & Time"
                value={startInput}
                onChange={setStartInput}
                placeholder="Select campaign start date & time"
              />
            </div>

            {/* End Date & Time */}
            <div className="space-y-1.5">
              <CustomDateTimePicker
                label="Campaign End Date & Time"
                value={endInput}
                onChange={setEndInput}
                placeholder="Select campaign end date & time"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Creative Type Selector & Uploaders */}
        <CampaignCreativeSection
          type={type}
          setType={setType}
          slot={slot}
          autoDimensionFromImage={autoDimensionFromImage}
          customWidth={customWidth}
          customHeight={customHeight}
          mobileSizeFormat={mobileSizeFormat}
          imageUrl={imageUrl}
          setImageUrl={setImageUrl}
          mobileImageUrl={mobileImageUrl}
          setMobileImageUrl={setMobileImageUrl}
          htmlCode={htmlCode}
          setHtmlCode={setHtmlCode}
          mobileHtmlCode={mobileHtmlCode}
          setMobileHtmlCode={setMobileHtmlCode}
          handleDesktopFileUpload={handleDesktopFileUpload}
          handleMobileFileUpload={handleMobileFileUpload}
          onOpenPreview={(tab) => {
            if (tab) setPreviewTab(tab);
            setPreviewModalOpen(true);
          }}
        />
      </main>

      {/* ================= REAL SIZE & HTML PREVIEW MODAL ================= */}
      <CampaignPreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        name={name}
        companyName={companyName}
        slot={slot}
        customWidth={customWidth}
        customHeight={customHeight}
        sizeFormat={sizeFormat}
        mobileSizeFormat={mobileSizeFormat}
        previewTab={previewTab}
        setPreviewTab={setPreviewTab}
        type={type}
        imageUrl={imageUrl}
        mobileImageUrl={mobileImageUrl}
        linkUrl={linkUrl}
        htmlCode={htmlCode}
        mobileHtmlCode={mobileHtmlCode}
      />
    </div>
  );
}
