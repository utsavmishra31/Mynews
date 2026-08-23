'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  X,
  AlertCircle,
  FileCheck,
  Save,
  Monitor,
  Smartphone
} from 'lucide-react';
import { AdCampaignItem, CmsSettingsRecord } from '@/lib/db/types';
import CampaignBasicDetails from './campaign-editor/CampaignBasicDetails';
import CampaignSlotConfig from './campaign-editor/CampaignSlotConfig';
import CampaignCreativeUpload from './campaign-editor/CampaignCreativeUpload';
import CampaignSchedulePicker from './campaign-editor/CampaignSchedulePicker';
import CampaignDevicePreview from './campaign-editor/CampaignDevicePreview';

interface CampaignEditorViewProps {
  initialCampaignId?: string | null;
  onExit: () => void;
}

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
          }
        }
      } catch (e) {
        console.error('Failed to load campaign:', e);
      } finally {
        setLoading(false);
      }
    }
    loadCampaign();
  }, [initialCampaignId]);

  // Quick Date Range Helper
  const setQuickDateRange = (days: number) => {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    setStartInput(getLocalDatetimeString(now));
    setEndInput(getLocalDatetimeString(future));
  };

  // Upload File Helper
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
      console.error('Banner upload failed:', err);
    }
  };

  // Save Campaign Handler
  const handleSave = async (statusOverride?: 'active' | 'inactive' | 'draft') => {
    setValidationError(null);

    // Validation
    if (!name.trim()) {
      setValidationError('Please enter a Campaign Name');
      return;
    }
    if (!companyName.trim()) {
      setValidationError('Please specify the Brand Sponsor / Company Name');
      return;
    }
    if (type === 'image' && !imageUrl.trim() && !mobileImageUrl.trim()) {
      setValidationError('Please upload or provide at least one banner image');
      return;
    }
    if (type === 'code' && !htmlCode.trim()) {
      setValidationError('Please provide the HTML / AdSense script code');
      return;
    }

    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      const currentSettings: CmsSettingsRecord = data.settings || { categories: [], authors: [], campaigns: [] };
      const currentCampaigns = currentSettings.campaigns || [];

      const startUtcIso = startInput ? new Date(startInput).toISOString() : undefined;
      const endUtcIso = endInput ? new Date(endInput).toISOString() : undefined;

      const campaignRecord: AdCampaignItem = {
        id: campaignId,
        name: name.trim(),
        companyName: companyName.trim(),
        slot,
        leaderboardPosition: slot === 'leaderboard' ? leaderboardPosition : undefined,
        paragraphIndex: slot === 'in_article' ? paragraphIndex : undefined,
        sizeFormat,
        mobileSizeFormat,
        customWidth: sizeFormat === 'custom' ? customWidth : undefined,
        customHeight: sizeFormat === 'custom' ? customHeight : undefined,
        type,
        startDate: startUtcIso,
        endDate: endUtcIso,
        imageUrl: type === 'image' ? imageUrl.trim() : undefined,
        mobileImageUrl: type === 'image' ? mobileImageUrl.trim() : undefined,
        linkUrl: type === 'image' ? linkUrl.trim() : undefined,
        htmlCode: type === 'code' ? htmlCode : undefined,
        mobileHtmlCode: type === 'code' ? mobileHtmlCode : undefined,
        status: statusOverride || 'active',
        updatedAt: new Date().toISOString(),
      };

      const existingIndex = currentCampaigns.findIndex((c) => c.id === campaignId);
      let updatedList: AdCampaignItem[];
      if (existingIndex >= 0) {
        updatedList = [...currentCampaigns];
        updatedList[existingIndex] = { ...updatedList[existingIndex], ...campaignRecord };
      } else {
        updatedList = [
          ...currentCampaigns,
          { ...campaignRecord, createdAt: new Date().toISOString() },
        ];
      }

      const saveRes = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaigns: updatedList }),
      });

      const saveData = await saveRes.json();
      if (saveData.status === 'success') {
        setSaveSuccess(true);
        setTimeout(() => {
          onExit();
        }, 1200);
      } else {
        setValidationError(saveData.message || 'Failed to save campaign');
      }
    } catch (err) {
      console.error('Error saving campaign:', err);
      setValidationError('Network error while saving campaign');
    } finally {
      setSaving(false);
    }
  };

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
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold hover:bg-neutral-100 transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Campaigns</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="px-4 py-2 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('active')}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              {saving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Publish Campaign</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        {saveSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Campaign saved and live across all matching placements!</span>
          </div>
        )}

        {validationError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Component Panels */}
        <div className="space-y-6">
          <CampaignBasicDetails
            name={name}
            setName={setName}
            companyName={companyName}
            setCompanyName={setCompanyName}
            type={type}
            setType={setType}
            linkUrl={linkUrl}
            setLinkUrl={setLinkUrl}
          />

          <CampaignSlotConfig
            slot={slot}
            setSlot={setSlot}
            leaderboardPosition={leaderboardPosition}
            setLeaderboardPosition={setLeaderboardPosition}
            sizeFormat={sizeFormat}
            setSizeFormat={setSizeFormat}
            mobileSizeFormat={mobileSizeFormat}
            setMobileSizeFormat={setMobileSizeFormat}
            customWidth={customWidth}
            setCustomWidth={setCustomWidth}
            customHeight={customHeight}
            setCustomHeight={setCustomHeight}
            paragraphIndex={paragraphIndex}
            setParagraphIndex={setParagraphIndex}
          />

          <CampaignCreativeUpload
            type={type}
            imageUrl={imageUrl}
            setImageUrl={setImageUrl}
            mobileImageUrl={mobileImageUrl}
            setMobileImageUrl={setMobileImageUrl}
            htmlCode={htmlCode}
            setHtmlCode={setHtmlCode}
            mobileHtmlCode={mobileHtmlCode}
            setMobileHtmlCode={setMobileHtmlCode}
            onFileUpload={handleFileUpload}
          />

          <CampaignSchedulePicker
            startInput={startInput}
            setStartInput={setStartInput}
            endInput={endInput}
            setEndInput={setEndInput}
            onSetQuickRange={setQuickDateRange}
          />

          <CampaignDevicePreview
            type={type}
            imageUrl={imageUrl}
            mobileImageUrl={mobileImageUrl}
            linkUrl={linkUrl}
            htmlCode={htmlCode}
            mobileHtmlCode={mobileHtmlCode}
            sizeFormat={sizeFormat}
            mobileSizeFormat={mobileSizeFormat}
            previewTab={previewTab}
            setPreviewTab={setPreviewTab}
            onOpenModal={() => setPreviewModalOpen(true)}
          />
        </div>

        {/* Fullscreen Preview Modal */}
        {previewModalOpen && (
          <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <div className="font-bold text-sm text-neutral-900">Campaign Preview Simulation</div>
                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 bg-neutral-100 rounded-xl flex items-center justify-center min-h-80">
                {type === 'image' && (imageUrl || mobileImageUrl) ? (
                  <img
                    src={previewTab === 'mobile' && mobileImageUrl ? mobileImageUrl : imageUrl}
                    alt="Full Preview"
                    className="max-h-96 object-contain rounded-lg shadow-md"
                  />
                ) : type === 'code' && (htmlCode || mobileHtmlCode) ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: previewTab === 'mobile' && mobileHtmlCode ? mobileHtmlCode : htmlCode,
                    }}
                  />
                ) : (
                  <span className="text-xs text-neutral-400">No creative to preview</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
