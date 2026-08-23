'use client';

import React, { useState, useEffect } from 'react';
import { 
  Check, 
  AlertCircle, 
  Upload, 
  Crop, 
  Image as ImageIcon, 
  X,
  ExternalLink 
} from 'lucide-react';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import { ArticleRecord, AuthorItem, CmsSettingsRecord } from '@/lib/db/types';
import { calculateReadTime, formatPublishTime } from '@/lib/dateUtils';
import { slugify } from '@/lib/articlesData';
import StoryEditorHeader from './story-editor/StoryEditorHeader';
import StoryMetadataPanel from './story-editor/StoryMetadataPanel';
import StoryParagraphsEditor from './story-editor/StoryParagraphsEditor';
import StorySidebarPicker from './story-editor/StorySidebarPicker';
import StoryPreviewDrawer from './story-editor/StoryPreviewDrawer';

interface StoryEditorViewProps {
  initialSlug?: string;
  onExit: () => void;
  onOpenPuckEditor?: (slug: string) => void;
  onOpenSettings?: () => void;
}

export default function StoryEditorView({
  initialSlug,
  onExit,
  onOpenPuckEditor,
  onOpenSettings,
}: StoryEditorViewProps) {
  const [loading, setLoading] = useState<boolean>(Boolean(initialSlug));
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  // Dynamic Settings
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([
    'World', 'Science', 'Technology', 'Business', 'Environment', 'Innovation', 'Food Tech', 'Deep Dive', 'Security'
  ]);
  const [dynamicAuthors, setDynamicAuthors] = useState<AuthorItem[]>([
    {
      id: 'author-1',
      name: 'Sarah Jenkins',
      role: 'Chief International & Climate Correspondent',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    },
  ]);

  // Main Content State
  const [title, setTitle] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageCaption, setImageCaption] = useState<string>('');
  const [paragraphs, setParagraphs] = useState<string[]>(['']);
  const [inlineImages, setInlineImages] = useState<
    { id: string; imageUrl: string; caption: string; paragraphIndex: number }[]
  >([]);

  // Metadata State
  const [slug, setSlug] = useState<string>('');
  const [isSlugManual, setIsSlugManual] = useState<boolean>(false);
  const [category, setCategory] = useState<string>('World');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('author-1');
  const [authorName, setAuthorName] = useState<string>('Sarah Jenkins');
  const [authorRole, setAuthorRole] = useState<string>('Chief International & Climate Correspondent');
  const [authorAvatar, setAuthorAvatar] = useState<string>(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
  );
  const [isTopStory, setIsTopStory] = useState<boolean>(false);
  const [status, setStatus] = useState<'published' | 'draft'>(initialSlug ? 'published' : 'draft');
  const [publishedAt, setPublishedAt] = useState<string>(new Date().toISOString());

  // Sidebar Story Recommendations
  const [availableArticles, setAvailableArticles] = useState<ArticleRecord[]>([]);
  const [sidebarStory1, setSidebarStory1] = useState<string>('');
  const [sidebarStory2, setSidebarStory2] = useState<string>('');
  const [sidebarStory3, setSidebarStory3] = useState<string>('');
  const [sidebarStory4, setSidebarStory4] = useState<string>('');
  const [sidebarStory5, setSidebarStory5] = useState<string>('');

  // 16:9 Image Cropper State
  const [cropperOpen, setCropperOpen] = useState<boolean>(false);
  const [cropperImageSrc, setCropperImageSrc] = useState<string>('');
  const [cropperTarget, setCropperTarget] = useState<'featured' | { type: 'inline'; id: string }>('featured');

  // Auto-slug Generation
  useEffect(() => {
    if (!isSlugManual && title) {
      setSlug(slugify(title));
    }
  }, [title, isSlugManual]);

  // Load CMS Settings and Articles
  useEffect(() => {
    async function loadData() {
      try {
        const [settingsRes, articlesRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/articles?limit=50'),
        ]);
        const settingsData = await settingsRes.json();
        const articlesData = await articlesRes.json();

        if (settingsData.status === 'success' && settingsData.settings) {
          const s = settingsData.settings as CmsSettingsRecord;
          if (s.categories && s.categories.length > 0) setDynamicCategories(s.categories);
          if (s.authors && s.authors.length > 0) {
            setDynamicAuthors(s.authors);
            if (!initialSlug) {
              setSelectedAuthorId(s.authors[0].id);
              setAuthorName(s.authors[0].name);
              setAuthorRole(s.authors[0].role);
              setAuthorAvatar(s.authors[0].avatar);
            }
          }
        }

        if (articlesData.status === 'success' && Array.isArray(articlesData.articles)) {
          setAvailableArticles(articlesData.articles);
        }
      } catch (e) {
        console.error('Error loading settings/articles:', e);
      }
    }
    loadData();
  }, [initialSlug]);

  // Load existing article if editing
  useEffect(() => {
    if (!initialSlug) return;
    async function loadArticle() {
      setLoading(true);
      try {
        const res = await fetch(`/api/articles/${initialSlug}`);
        const data = await res.json();
        if (data.status === 'success' && data.article) {
          const a = data.article as ArticleRecord;
          setTitle(a.title || '');
          setSlug(a.slug || initialSlug || '');
          setIsSlugManual(true);
          setCategory(a.category || 'World');
          setAuthorName(a.authorName || 'Staff Reporter');
          setAuthorRole(a.authorRole || 'Editorial Desk');
          setAuthorAvatar(a.authorAvatar || '');
          setImageUrl(a.imageUrl || '');
          setImageCaption(a.imageCaption || '');
          setIsTopStory(Boolean(a.isTopStory));
          setStatus(a.status || 'published');
          setPublishedAt(a.publishedAt || new Date().toISOString());

          if (Array.isArray(a.paragraphs) && a.paragraphs.length > 0) {
            setParagraphs(a.paragraphs.map((p) => p.text));
          } else if (Array.isArray(a.content) && a.content.length > 0) {
            setParagraphs(a.content);
          } else {
            setParagraphs(['']);
          }

          if (Array.isArray(a.inlineImages)) {
            setInlineImages(
              a.inlineImages.map((img, i) => ({
                id: `inline-${Date.now()}-${i}`,
                imageUrl: img.imageUrl,
                caption: img.caption || '',
                paragraphIndex: img.paragraphIndex || 0,
              }))
            );
          }

          setSidebarStory1(a.sidebarStory1 || '');
          setSidebarStory2(a.sidebarStory2 || '');
          setSidebarStory3(a.sidebarStory3 || '');
          setSidebarStory4(a.sidebarStory4 || '');
          setSidebarStory5(a.sidebarStory5 || '');
        }
      } catch (e) {
        console.error('Error loading article:', e);
      } finally {
        setLoading(false);
      }
    }
    loadArticle();
  }, [initialSlug]);

  // File Upload Helper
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
      console.error('Image upload failed:', err);
    }
  };

  const readTime = calculateReadTime(paragraphs.filter(Boolean));

  // Save / Publish Handler
  const handleSave = async (targetStatus: 'published' | 'draft') => {
    setErrorMessage(null);
    setSaveSuccess(null);

    if (!title.trim()) {
      setErrorMessage('Please enter a headline title for the article.');
      return;
    }
    if (!slug.trim()) {
      setErrorMessage('Please enter a valid URL slug.');
      return;
    }

    setSaving(true);

    const articlePayload: ArticleRecord = {
      slug: slug.trim(),
      title: title.trim(),
      description: paragraphs[0] ? paragraphs[0].slice(0, 160) : title.trim(),
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
      imageCaption: imageCaption.trim(),
      category: category.trim(),
      authorName: authorName.trim(),
      authorRole: authorRole.trim(),
      authorAvatar: authorAvatar.trim(),
      publishedAt: publishedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      readTime,
      status: targetStatus,
      isTopStory,
      paragraphs: paragraphs.map((text) => ({ text })),
      content: paragraphs,
      inlineImages: inlineImages.map((img) => ({
        imageUrl: img.imageUrl,
        caption: img.caption,
        paragraphIndex: img.paragraphIndex,
      })),
      sidebarStory1: sidebarStory1 || undefined,
      sidebarStory2: sidebarStory2 || undefined,
      sidebarStory3: sidebarStory3 || undefined,
      sidebarStory4: sidebarStory4 || undefined,
      sidebarStory5: sidebarStory5 || undefined,
    };

    try {
      const res = await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(articlePayload),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSaveSuccess(
          targetStatus === 'published'
            ? 'Article published successfully and live on site!'
            : 'Article draft saved successfully!'
        );
        setTimeout(() => {
          onExit();
        }, 1200);
      } else {
        setErrorMessage(data.message || 'Failed to save article.');
      }
    } catch (e) {
      console.error('Error saving article:', e);
      setErrorMessage('Network error while saving article.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-neutral-600 font-sans">
          <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
          <span>Loading Story Editor...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-serif p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <StoryEditorHeader
          initialSlug={initialSlug}
          slug={slug}
          saving={saving}
          onExit={onExit}
          onPreview={() => setIsPreviewOpen(true)}
          onSaveDraft={() => handleSave('draft')}
          onPublish={() => handleSave('published')}
          onOpenPuckEditor={onOpenPuckEditor}
        />

        {/* Notifications */}
        {saveSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs font-sans">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 shadow-xs font-sans">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 2-Column Main Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Content Column */}
          <main className="lg:col-span-8 space-y-6">
            {/* Title & Featured Image */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-6">
              {/* Title Input */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700 font-sans">Headline Title</label>
                <textarea
                  rows={2}
                  placeholder="Enter a compelling headline title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-2xl sm:text-3xl font-black text-neutral-950 bg-transparent border-b border-neutral-200 focus:border-neutral-950 focus:outline-hidden resize-none leading-tight font-serif pb-2"
                />
              </div>

              {/* Featured Image */}
              <div className="space-y-3 font-sans">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-neutral-700">16:9 Featured Cover Image</label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="relative border-2 border-dashed border-neutral-300 rounded-xl p-4 bg-neutral-50 flex flex-col items-center justify-center text-center space-y-2 min-h-48 overflow-hidden">
                  {imageUrl ? (
                    <div className="w-full relative group">
                      <img
                        src={imageUrl}
                        alt="Featured Cover Preview"
                        className="w-full aspect-16/9 object-cover rounded-lg shadow-2xs"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <ImageIcon className="w-8 h-8 text-neutral-400 mx-auto" />
                      <span className="text-xs text-neutral-500 block">Upload 16:9 high-resolution story photo</span>
                    </div>
                  )}

                  <div className="flex gap-2 w-full pt-2">
                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, (url) => setImageUrl(url))}
                      />
                    </label>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCropperImageSrc(imageUrl);
                          setCropperTarget('featured');
                          setCropperOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Crop (16:9)</span>
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Photo caption and editorial credit..."
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs"
                />
              </div>

              {/* Paragraphs and Inline Images */}
              <StoryParagraphsEditor
                paragraphs={paragraphs}
                setParagraphs={setParagraphs}
                inlineImages={inlineImages}
                setInlineImages={setInlineImages}
                onOpenCropperForInline={(item) => {
                  setCropperImageSrc(item.imageUrl);
                  setCropperTarget({ type: 'inline', id: item.id });
                  setCropperOpen(true);
                }}
                onFileUpload={handleFileUpload}
              />
            </div>

            {/* Sidebar Recommendations */}
            <StorySidebarPicker
              availableArticles={availableArticles}
              sidebarStory1={sidebarStory1}
              setSidebarStory1={setSidebarStory1}
              sidebarStory2={sidebarStory2}
              setSidebarStory2={setSidebarStory2}
              sidebarStory3={sidebarStory3}
              setSidebarStory3={setSidebarStory3}
              sidebarStory4={sidebarStory4}
              setSidebarStory4={setSidebarStory4}
              sidebarStory5={sidebarStory5}
              setSidebarStory5={setSidebarStory5}
            />
          </main>

          {/* Right Sidebar Metadata */}
          <StoryMetadataPanel
            slug={slug}
            setSlug={setSlug}
            isSlugManual={isSlugManual}
            setIsSlugManual={setIsSlugManual}
            category={category}
            setCategory={setCategory}
            dynamicCategories={dynamicCategories}
            selectedAuthorId={selectedAuthorId}
            setSelectedAuthorId={setSelectedAuthorId}
            dynamicAuthors={dynamicAuthors}
            authorName={authorName}
            authorRole={authorRole}
            authorAvatar={authorAvatar}
            setAuthorName={setAuthorName}
            setAuthorRole={setAuthorRole}
            setAuthorAvatar={setAuthorAvatar}
            isTopStory={isTopStory}
            setIsTopStory={setIsTopStory}
            readTime={readTime}
            onOpenSettings={onOpenSettings}
          />
        </div>

        {/* Live Preview Modal */}
        <StoryPreviewDrawer
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          title={title}
          category={category}
          authorName={authorName}
          authorRole={authorRole}
          authorAvatar={authorAvatar}
          publishedAt={publishedAt}
          updatedAt={new Date().toISOString()}
          readTime={readTime}
          imageUrl={imageUrl}
          imageCaption={imageCaption}
          paragraphs={paragraphs}
          inlineImages={inlineImages}
          availableArticles={availableArticles}
          sidebarStory1={sidebarStory1}
          sidebarStory2={sidebarStory2}
          sidebarStory3={sidebarStory3}
          sidebarStory4={sidebarStory4}
          sidebarStory5={sidebarStory5}
        />

        {/* 16:9 Image Cropper Modal */}
        <ImageCropperModal
          isOpen={cropperOpen}
          imageSrc={cropperImageSrc}
          aspectRatio={16 / 9}
          onClose={() => setCropperOpen(false)}
          onCropComplete={(croppedUrl) => {
            if (cropperTarget === 'featured') {
              setImageUrl(croppedUrl);
            } else if (typeof cropperTarget === 'object' && cropperTarget.type === 'inline') {
              setInlineImages((prev) =>
                prev.map((img) =>
                  img.id === cropperTarget.id ? { ...img, imageUrl: croppedUrl } : img
                )
              );
            }
            setCropperOpen(false);
          }}
        />
      </div>
    </div>
  );
}
