'use client';

import React, { useState, useEffect, useRef } from 'react';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import StoryEditorHeader from '@/components/cms/StoryEditorHeader';
import StoryLivePreview, { InlineImageItem } from '@/components/cms/StoryLivePreview';
import StoryWritingCanvas from '@/components/cms/StoryWritingCanvas';
import StoryMetadataSidebar from '@/components/cms/StoryMetadataSidebar';
import { ArticleRecord, AuthorItem, CmsSettingsRecord } from '@/lib/db/types';
import { calculateReadTime } from '@/lib/dateUtils';
import { slugify } from '@/lib/articlesData';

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

  // Dynamic Settings (Categories & Authors from DB)
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([
    'World',
    'Science',
    'Technology',
    'Business',
    'Environment',
    'Innovation',
    'Food Tech',
    'Deep Dive',
    'Security',
  ]);
  const [dynamicAuthors, setDynamicAuthors] = useState<AuthorItem[]>([
    {
      id: 'author-1',
      name: 'Sarah Jenkins',
      role: 'Chief International & Climate Correspondent',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    },
  ]);

  // Main Left Side Content State
  const [title, setTitle] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageCaption, setImageCaption] = useState<string>('');

  // Dynamic Paragraphs with auto Enter -> new line
  const [paragraphs, setParagraphs] = useState<string[]>(['']);
  
  // Dynamic Inline Images attached to specific paragraph index
  const [inlineImages, setInlineImages] = useState<InlineImageItem[]>([]);

  // Right Side Meta State
  const [slug, setSlug] = useState<string>('');
  const [isSlugManual, setIsSlugManual] = useState<boolean>(false);
  const [category, setCategory] = useState<string>('World');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('author-1');
  const [authorName, setAuthorName] = useState<string>('Sarah Jenkins');
  const [authorRole, setAuthorRole] = useState<string>('Chief International & Climate Correspondent');
  const [authorAvatar, setAuthorAvatar] = useState<string>('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');

  // Sidebar Curated Recommendations (5 slots)
  const [availableArticles, setAvailableArticles] = useState<ArticleRecord[]>([]);
  const [sidebarStory1, setSidebarStory1] = useState<string>('');
  const [sidebarStory2, setSidebarStory2] = useState<string>('');
  const [sidebarStory3, setSidebarStory3] = useState<string>('');
  const [sidebarStory4, setSidebarStory4] = useState<string>('');
  const [sidebarStory5, setSidebarStory5] = useState<string>('');

  // 16:9 Image Cropper State (Featured and Inline)
  const [cropperOpen, setCropperOpen] = useState<boolean>(false);
  const [cropperImageSrc, setCropperImageSrc] = useState<string>('');
  const [cropperTarget, setCropperTarget] = useState<'featured' | { type: 'inline'; id: string }>('featured');
  const [status, setStatus] = useState<'published' | 'draft'>(initialSlug ? 'published' : 'draft');
  const [isTopStory, setIsTopStory] = useState<boolean>(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string>('');

  // Drag & Drop State for Inline Images
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);
  const [dragOverParaIndex, setDragOverParaIndex] = useState<number | null>(null);

  // Top stories for preview
  const [topStoriesList, setTopStoriesList] = useState<ArticleRecord[]>([]);

  // Paragraph input refs for smooth Enter navigation
  const paragraphRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  // Title textarea ref for auto-height
  const titleTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // 1. Fetch Dynamic Dropdown Settings from /api/settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.status === 'success' && data.settings) {
          const settings = data.settings as CmsSettingsRecord;
          if (Array.isArray(settings.categories) && settings.categories.length > 0) {
            setDynamicCategories(settings.categories);
            if (!initialSlug) setCategory(settings.categories[0]);
          }
          if (Array.isArray(settings.authors) && settings.authors.length > 0) {
            setDynamicAuthors(settings.authors);
            if (!initialSlug) {
              const first = settings.authors[0];
              setSelectedAuthorId(first.id);
              setAuthorName(first.name);
              setAuthorRole(first.role);
              setAuthorAvatar(first.avatar);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to fetch CMS settings:', err);
      }
    }
    loadSettings();
  }, [initialSlug]);

  // 2. Fetch top stories and all available articles for sidebar curated recommendations
  useEffect(() => {
    async function loadArticles() {
      try {
        const [topRes, allRes] = await Promise.all([
          fetch('/api/articles?limit=5'),
          fetch('/api/articles?limit=100'),
        ]);
        const topJson = await topRes.json();
        const allJson = await allRes.json();

        if (topJson.status === 'success' && Array.isArray(topJson.articles)) {
          setTopStoriesList(topJson.articles);
        }
        if (allJson.status === 'success' && Array.isArray(allJson.articles)) {
          setAvailableArticles(allJson.articles);
        }
      } catch (e) {
        console.warn('Could not fetch articles list', e);
      }
    }
    loadArticles();
  }, []);

  // 3. Load article if editing
  useEffect(() => {
    async function loadArticle() {
      if (!initialSlug) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await fetch(`/api/articles/${encodeURIComponent(initialSlug)}`);
        const json = await res.json();
        if (json.status === 'success' && json.article) {
          const a = json.article as ArticleRecord;
          setTitle(a.title || '');
          setSlug(a.slug || '');
          setIsSlugManual(true);
          setCategory(a.category || 'World');

          const loadedParagraphs = Array.isArray(a.paragraphs) && a.paragraphs.length > 0
            ? a.paragraphs.map((p) => (typeof p === 'string' ? p : p.text))
            : Array.isArray(a.content) && a.content.length > 0
            ? a.content
            : [''];

          setParagraphs(loadedParagraphs);

          if (a.imageUrl) setImageUrl(a.imageUrl);
          if (a.imageCaption) setImageCaption(a.imageCaption);
          
          const loadedInlineImages: InlineImageItem[] = Array.isArray(a.inlineImages)
            ? a.inlineImages.map((img, idx) => ({
                id: `inline-${idx}-${Date.now()}`,
                imageUrl: img.imageUrl,
                caption: img.caption || '',
                paragraphIndex: img.paragraphIndex ?? 0,
              }))
            : [];
          setInlineImages(loadedInlineImages);

          if (a.authorName) setAuthorName(a.authorName);
          if (a.authorRole) setAuthorRole(a.authorRole);
          if (a.authorAvatar) setAuthorAvatar(a.authorAvatar);
          if (a.status) setStatus(a.status);
          if (a.isTopStory !== undefined) setIsTopStory(a.isTopStory);

          if (a.sidebarStory1) setSidebarStory1(a.sidebarStory1);
          if (a.sidebarStory2) setSidebarStory2(a.sidebarStory2);
          if (a.sidebarStory3) setSidebarStory3(a.sidebarStory3);
          if (a.sidebarStory4) setSidebarStory4(a.sidebarStory4);
          if (a.sidebarStory5) setSidebarStory5(a.sidebarStory5);

          // Store initial snapshot to track modifications
          setSavedSnapshot(
            JSON.stringify({
              title: (a.title || '').trim(),
              slug: (a.slug || '').trim(),
              category: (a.category || 'World').trim(),
              paragraphs: loadedParagraphs,
              imageUrl: (a.imageUrl || '').trim(),
              imageCaption: (a.imageCaption || '').trim(),
              inlineImages: loadedInlineImages.map((img) => ({
                imageUrl: img.imageUrl,
                caption: img.caption,
                paragraphIndex: img.paragraphIndex,
              })),
              authorName: (a.authorName || '').trim(),
              authorRole: (a.authorRole || '').trim(),
              authorAvatar: (a.authorAvatar || '').trim(),
              isTopStory: Boolean(a.isTopStory),
              sidebarStory1: a.sidebarStory1 || '',
              sidebarStory2: a.sidebarStory2 || '',
              sidebarStory3: a.sidebarStory3 || '',
              sidebarStory4: a.sidebarStory4 || '',
              sidebarStory5: a.sidebarStory5 || '',
            })
          );
        }
      } catch (err) {
        console.error('Failed to load article:', err);
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [initialSlug]);

  // Title change syncs slug and auto-resizes height
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isSlugManual) {
      setSlug(slugify(val));
    }
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  }, [title]);

  // Author Dropdown Selection Handler
  const handleAuthorSelect = (authorId: string) => {
    setSelectedAuthorId(authorId);
    const found = dynamicAuthors.find((a) => a.id === authorId);
    if (found) {
      setAuthorName(found.name);
      setAuthorRole(found.role);
      setAuthorAvatar(found.avatar);
    }
  };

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
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        onSuccess(data.url);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        if (loadEvt.target?.result) {
          onSuccess(loadEvt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Dynamic Paragraph Keyboard Handlers
  const handleParagraphKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const textarea = e.currentTarget;
      const cursorStart = textarea.selectionStart ?? paragraphs[index].length;
      const currentText = paragraphs[index] || '';

      const textBefore = currentText.slice(0, cursorStart);
      const textAfter = currentText.slice(cursorStart);

      const updated = [...paragraphs];
      updated[index] = textBefore;
      updated.splice(index + 1, 0, textAfter);

      // Shift inline image paragraph indexes after the split point
      const updatedInline = inlineImages.map((img) => {
        if (img.paragraphIndex > index) {
          return { ...img, paragraphIndex: img.paragraphIndex + 1 };
        }
        return img;
      });

      setParagraphs(updated);
      setInlineImages(updatedInline);

      setTimeout(() => {
        const nextEl = paragraphRefs.current[index + 1];
        if (nextEl) {
          nextEl.focus();
          nextEl.setSelectionRange(0, 0);
          nextEl.style.height = 'auto';
          nextEl.style.height = `${nextEl.scrollHeight}px`;
        }
        const currentEl = paragraphRefs.current[index];
        if (currentEl) {
          currentEl.style.height = 'auto';
          currentEl.style.height = `${currentEl.scrollHeight}px`;
        }
      }, 50);
    } else if (e.key === 'Backspace' && !e.shiftKey) {
      const textarea = e.currentTarget;
      const cursorStart = textarea.selectionStart ?? 0;
      const cursorEnd = textarea.selectionEnd ?? 0;

      if (cursorStart === 0 && cursorEnd === 0 && index > 0) {
        e.preventDefault();
        const prevText = paragraphs[index - 1] || '';
        const currentText = paragraphs[index] || '';
        const prevTextLength = prevText.length;

        const updated = [...paragraphs];
        updated[index - 1] = prevText + currentText;
        updated.splice(index, 1);

        const updatedInline = inlineImages.map((img) => {
          if (img.paragraphIndex === index) {
            return { ...img, paragraphIndex: index - 1 };
          }
          if (img.paragraphIndex > index) {
            return { ...img, paragraphIndex: img.paragraphIndex - 1 };
          }
          return img;
        });

        setParagraphs(updated);
        setInlineImages(updatedInline);

        setTimeout(() => {
          const prevEl = paragraphRefs.current[index - 1];
          if (prevEl) {
            prevEl.focus();
            prevEl.setSelectionRange(prevTextLength, prevTextLength);
            prevEl.style.height = 'auto';
            prevEl.style.height = `${prevEl.scrollHeight}px`;
          }
        }, 50);
      }
    }
  };

  const handleParagraphChange = (index: number, text: string) => {
    const updated = [...paragraphs];
    updated[index] = text;
    setParagraphs(updated);
    const el = paragraphRefs.current[index];
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  // Auto-grow paragraph textareas
  useEffect(() => {
    paragraphRefs.current.forEach((el) => {
      if (el) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
      }
    });
  }, [paragraphs]);

  // Inline Image Upload & Crop
  const handleUploadInlineForParagraph = (
    paragraphIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    handleFileUpload(e, (url) => {
      const newId = `img-${Date.now()}`;
      const newImg: InlineImageItem = {
        id: newId,
        imageUrl: url,
        caption: '',
        paragraphIndex,
      };
      setInlineImages((prev) => [...prev, newImg]);
      setCropperTarget({ type: 'inline', id: newId });
      setCropperImageSrc(url);
      setCropperOpen(true);
    });
  };

  const handleUpdateInlineImage = (
    id: string,
    field: 'imageUrl' | 'caption',
    value: string
  ) => {
    setInlineImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, [field]: value } : img))
    );
  };

  const handleDeleteInlineImage = (id: string) => {
    setInlineImages((prev) => prev.filter((img) => img.id !== id));
  };

  // Drag and drop image swap helper
  const handleSwapOrMoveInlineImageToParagraph = (draggedId: string, targetParaIndex: number) => {
    setInlineImages((prev) => {
      const draggedItem = prev.find((img) => img.id === draggedId);
      if (!draggedItem) return prev;

      const sourceParaIndex = draggedItem.paragraphIndex;
      if (sourceParaIndex === targetParaIndex) return prev;

      const targetImages = prev.filter((img) => img.paragraphIndex === targetParaIndex);

      if (targetImages.length > 0) {
        const firstTargetId = targetImages[0].id;
        return prev.map((img) => {
          if (img.id === draggedId) return { ...img, paragraphIndex: targetParaIndex };
          if (img.id === firstTargetId) return { ...img, paragraphIndex: sourceParaIndex };
          return img;
        });
      } else {
        return prev.map((img) =>
          img.id === draggedId ? { ...img, paragraphIndex: targetParaIndex } : img
        );
      }
    });
  };

  // Save / Publish
  const handleSave = async (submitStatus: 'published' | 'draft') => {
    setErrorMessage(null);
    setSaveSuccess(null);

    if (!title.trim()) {
      setErrorMessage('Please enter a headline / title for the story.');
      return;
    }

    setSaving(true);
    const finalSlug = slug.trim() || slugify(title);

    const filteredParagraphs = paragraphs.filter((p) => p.trim().length > 0);
    const validParagraphs = filteredParagraphs.length > 0 
      ? filteredParagraphs 
      : ['Story description and content...'];

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      category,
      paragraphs: validParagraphs.map((text) => ({ text })),
      content: validParagraphs,
      description: validParagraphs[0] || '',
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
      imageCaption: imageCaption.trim() || `Featured visual coverage for ${title}`,
      inlineImages: inlineImages.map((img) => ({
        imageUrl: img.imageUrl,
        caption: img.caption,
        paragraphIndex: img.paragraphIndex,
      })),
      authorName: authorName.trim() || 'Staff Reporter',
      authorRole: authorRole.trim() || 'Editorial Desk',
      authorAvatar: authorAvatar.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      status: submitStatus,
      isTopStory,
      sidebarStory1: sidebarStory1 || undefined,
      sidebarStory2: sidebarStory2 || undefined,
      sidebarStory3: sidebarStory3 || undefined,
      sidebarStory4: sidebarStory4 || undefined,
      sidebarStory5: sidebarStory5 || undefined,
      publishedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStatus(submitStatus);
        setSlug(data.slug);
        const sectionSlug = category ? slugify(category) : 'news';
        
        if (submitStatus === 'draft') {
          onExit();
          return;
        }

        setSaveSuccess(
          `Story published successfully! View at /${sectionSlug}/${data.slug}`
        );
      } else {
        setErrorMessage(data.message || 'Failed to save story.');
      }
    } catch (err) {
      console.error('Error saving story:', err);
      setErrorMessage('Network error while saving story.');
    } finally {
      setSaving(false);
    }
  };

  const dynamicReadTime = calculateReadTime(paragraphs);

  // Check if form is modified compared to loaded snapshot
  const currentSnapshot = JSON.stringify({
    title: title.trim(),
    slug: slug.trim(),
    category: category.trim(),
    paragraphs: paragraphs.map((p) => (typeof p === 'string' ? p : (p as any)?.text || '')),
    imageUrl: imageUrl.trim(),
    imageCaption: imageCaption.trim(),
    inlineImages: inlineImages.map((img) => ({
      imageUrl: img.imageUrl,
      caption: img.caption,
      paragraphIndex: img.paragraphIndex,
    })),
    authorName: authorName.trim(),
    authorRole: authorRole.trim(),
    authorAvatar: authorAvatar.trim(),
    isTopStory: Boolean(isTopStory),
    sidebarStory1: sidebarStory1 || '',
    sidebarStory2: sidebarStory2 || '',
    sidebarStory3: sidebarStory3 || '',
    sidebarStory4: sidebarStory4 || '',
    sidebarStory5: sidebarStory5 || '',
  });

  const isStoryEdited = Boolean(!initialSlug || (savedSnapshot && savedSnapshot !== currentSnapshot));

  // Resolved sidebar stories for live preview (Curated recommendations or fallback to top stories)
  const curatedPreviewStories = [sidebarStory1, sidebarStory2, sidebarStory3, sidebarStory4, sidebarStory5]
    .filter(Boolean)
    .map((sSlug) => availableArticles.find((a) => a.slug === sSlug))
    .filter(Boolean) as ArticleRecord[];

  const previewDisplaySidebarStories = curatedPreviewStories.length > 0 
    ? curatedPreviewStories 
    : topStoriesList.slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-neutral-600 font-sans">
          <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
          <span>Loading story editor...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans pb-24">
      {/* Top Header Bar & Notifications */}
      <StoryEditorHeader
        initialSlug={initialSlug}
        status={status}
        onExit={onExit}
        onOpenSettings={onOpenSettings}
        isPreviewOpen={isPreviewOpen}
        setIsPreviewOpen={setIsPreviewOpen}
        saving={saving}
        isStoryEdited={isStoryEdited}
        handleSave={handleSave}
        saveSuccess={saveSuccess}
        errorMessage={errorMessage}
        category={category}
        slug={slug}
        onOpenPuckEditor={onOpenPuckEditor}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {isPreviewOpen ? (
          /* ================= FULL PUBLISHED BLOG LAYOUT PREVIEW ================= */
          <StoryLivePreview
            title={title}
            slug={slug}
            category={category}
            paragraphs={paragraphs}
            imageUrl={imageUrl}
            imageCaption={imageCaption}
            inlineImages={inlineImages}
            authorName={authorName}
            authorRole={authorRole}
            authorAvatar={authorAvatar}
            dynamicReadTime={dynamicReadTime}
            curatedPreviewStories={curatedPreviewStories}
            previewDisplaySidebarStories={previewDisplaySidebarStories}
            onClosePreview={() => setIsPreviewOpen(false)}
          />
        ) : (
          /* ================= CLEAN WRITING EDITOR MODE ================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDE: Clean writing canvas */}
            <StoryWritingCanvas
              imageUrl={imageUrl}
              setImageUrl={setImageUrl}
              imageCaption={imageCaption}
              setImageCaption={setImageCaption}
              title={title}
              handleTitleChange={handleTitleChange}
              titleTextareaRef={titleTextareaRef}
              paragraphs={paragraphs}
              paragraphRefs={paragraphRefs}
              handleParagraphChange={handleParagraphChange}
              handleParagraphKeyDown={handleParagraphKeyDown}
              inlineImages={inlineImages}
              handleUploadInlineForParagraph={handleUploadInlineForParagraph}
              handleUpdateInlineImage={handleUpdateInlineImage}
              handleDeleteInlineImage={handleDeleteInlineImage}
              dragOverParaIndex={dragOverParaIndex}
              setDragOverParaIndex={setDragOverParaIndex}
              draggingImageId={draggingImageId}
              setDraggingImageId={setDraggingImageId}
              handleSwapOrMoveInlineImageToParagraph={handleSwapOrMoveInlineImageToParagraph}
              handleFileUpload={handleFileUpload}
              setCropperTarget={setCropperTarget}
              setCropperImageSrc={setCropperImageSrc}
              setCropperOpen={setCropperOpen}
              dynamicReadTime={dynamicReadTime}
            />

            {/* RIGHT SIDE: Metadata, Dropdowns & Curated Recommendations (4 Cols) */}
            <StoryMetadataSidebar
              category={category}
              setCategory={setCategory}
              dynamicCategories={dynamicCategories}
              selectedAuthorId={selectedAuthorId}
              handleAuthorSelect={handleAuthorSelect}
              dynamicAuthors={dynamicAuthors}
              authorName={authorName}
              authorRole={authorRole}
              authorAvatar={authorAvatar}
              onOpenSettings={onOpenSettings}
              availableArticles={availableArticles}
              slug={slug}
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
              status={status}
              isTopStory={isTopStory}
              setIsTopStory={setIsTopStory}
              isSlugManual={isSlugManual}
              setIsSlugManual={setIsSlugManual}
              setSlug={setSlug}
            />
          </div>
        )}
      </main>

      {/* 16:9 Interactive Image Cropper & Positioner Modal */}
      <ImageCropperModal
        isOpen={cropperOpen}
        imageSrc={cropperImageSrc}
        aspectRatio={16 / 9}
        onClose={() => setCropperOpen(false)}
        onCropComplete={(croppedUrl) => {
          if (cropperTarget === 'featured') {
            setImageUrl(croppedUrl);
          } else if (typeof cropperTarget === 'object' && cropperTarget.type === 'inline') {
            handleUpdateInlineImage(cropperTarget.id, 'imageUrl', croppedUrl);
          }
        }}
      />
    </div>
  );
}
