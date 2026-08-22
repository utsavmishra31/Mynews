'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Send, 
  Eye, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Clock, 
  User, 
  Check, 
  ExternalLink, 
  Star,
  Upload,
  AlertCircle,
  Sparkles,
  Settings,
  X,
  FileText,
  Crop,
  GripVertical
} from 'lucide-react';
import Link from 'next/link';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import ShareButton from '@/components/blog/ShareButton';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import { ArticleRecord, AuthorItem, CmsSettingsRecord } from '@/lib/db/types';
import { calculateReadTime, formatPublishTime } from '@/lib/dateUtils';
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
  const [inlineImages, setInlineImages] = useState<
    { id: string; imageUrl: string; caption: string; paragraphIndex: number }[]
  >([]);

  // Right Side Meta State
  const [slug, setSlug] = useState<string>('');
  const [isSlugManual, setIsSlugManual] = useState<boolean>(false);
  const [category, setCategory] = useState<string>('World');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('author-1');
  const [authorName, setAuthorName] = useState<string>('Sarah Jenkins');
  const [authorRole, setAuthorRole] = useState<string>('Chief International & Climate Correspondent');
  const [authorAvatar, setAuthorAvatar] = useState<string>('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80');

  // 16:9 Image Cropper State (Featured and Inline)
  const [cropperOpen, setCropperOpen] = useState<boolean>(false);
  const [cropperImageSrc, setCropperImageSrc] = useState<string>('');
  const [cropperTarget, setCropperTarget] = useState<'featured' | { type: 'inline'; id: string }>('featured');
  const [status, setStatus] = useState<'published' | 'draft'>(initialSlug ? 'published' : 'draft');
  const [isTopStory, setIsTopStory] = useState<boolean>(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string>('');

  // Is story actually published in the system
  const isPublished = Boolean(initialSlug && status === 'published');

  // Drag & Drop State for Inline Images
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);
  const [dragOverParaIndex, setDragOverParaIndex] = useState<number | null>(null);
  const [dragOverImageId, setDragOverImageId] = useState<string | null>(null);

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

  // 2. Fetch top stories for preview
  useEffect(() => {
    async function loadTopStories() {
      try {
        const res = await fetch('/api/articles?limit=5');
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.articles)) {
          setTopStoriesList(json.articles);
        }
      } catch (e) {
        console.warn('Could not fetch top stories preview', e);
      }
    }
    loadTopStories();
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
          
          const loadedInlineImages = Array.isArray(a.inlineImages)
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
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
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

  // Dynamic Paragraph Keyboard Handlers (Enter -> Split paragraph at cursor, Backspace at pos 0 -> Merge with previous)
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

      // When at the very beginning of a paragraph, merge with the previous paragraph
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

  // Auto-grow paragraph textareas so all lines are shown without scrollbars
  useEffect(() => {
    paragraphRefs.current.forEach((el) => {
      if (el) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
      }
    });
  }, [paragraphs]);

  // Inline Image Upload & Crop for specific paragraph (Appends without removing existing)
  const handleUploadInlineForParagraph = (
    paragraphIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    handleFileUpload(e, (url) => {
      const newId = `img-${Date.now()}`;
      const newImg = {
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

  // Silky Smooth Auto-scroll with continuous requestAnimationFrame loop during drag
  const dragScrollSpeedRef = useRef<number>(0);
  const dragScrollAnimRef = useRef<number | null>(null);

  useEffect(() => {
    if (!draggingImageId) {
      dragScrollSpeedRef.current = 0;
      if (dragScrollAnimRef.current !== null) {
        cancelAnimationFrame(dragScrollAnimRef.current);
        dragScrollAnimRef.current = null;
      }
      return;
    }

    const scrollLoop = () => {
      if (dragScrollSpeedRef.current !== 0) {
        window.scrollBy(0, dragScrollSpeedRef.current);
      }
      dragScrollAnimRef.current = requestAnimationFrame(scrollLoop);
    };

    dragScrollAnimRef.current = requestAnimationFrame(scrollLoop);

    const handleGlobalDragOver = (e: DragEvent) => {
      e.preventDefault();
      const edgeZone = 160; // 160px from top or bottom edge
      const y = e.clientY;
      const h = window.innerHeight;

      if (y < edgeZone) {
        // Distance from top edge (closer to top = faster decent speed)
        const intensity = (edgeZone - Math.max(0, y)) / edgeZone;
        dragScrollSpeedRef.current = -Math.round(8 + intensity * 18);
      } else if (y > h - edgeZone) {
        // Distance from bottom edge (closer to bottom = faster decent speed)
        const intensity = (y - (h - edgeZone)) / edgeZone;
        dragScrollSpeedRef.current = Math.round(8 + intensity * 18);
      } else {
        dragScrollSpeedRef.current = 0;
      }
    };

    const handleStopDrag = () => {
      dragScrollSpeedRef.current = 0;
      if (dragScrollAnimRef.current !== null) {
        cancelAnimationFrame(dragScrollAnimRef.current);
        dragScrollAnimRef.current = null;
      }
    };

    window.addEventListener('dragover', handleGlobalDragOver, { passive: false });
    window.addEventListener('dragend', handleStopDrag);
    window.addEventListener('drop', handleStopDrag);

    return () => {
      handleStopDrag();
      window.removeEventListener('dragover', handleGlobalDragOver);
      window.removeEventListener('dragend', handleStopDrag);
      window.removeEventListener('drop', handleStopDrag);
    };
  }, [draggingImageId]);

  // Swap or Move inline image to a target paragraph
  const handleSwapOrMoveInlineImageToParagraph = (draggedId: string, targetParaIndex: number) => {
    setInlineImages((prev) => {
      const draggedItem = prev.find((img) => img.id === draggedId);
      if (!draggedItem) return prev;

      const sourceParaIndex = draggedItem.paragraphIndex;
      if (sourceParaIndex === targetParaIndex) return prev;

      // Check if target paragraph already has images
      const targetImages = prev.filter((img) => img.paragraphIndex === targetParaIndex);

      if (targetImages.length > 0) {
        // Swap: target's first image goes to sourceParaIndex, draggedItem goes to targetParaIndex
        const firstTargetId = targetImages[0].id;
        return prev.map((img) => {
          if (img.id === draggedId) return { ...img, paragraphIndex: targetParaIndex };
          if (img.id === firstTargetId) return { ...img, paragraphIndex: sourceParaIndex };
          return img;
        });
      } else {
        // Move to target paragraph
        return prev.map((img) =>
          img.id === draggedId ? { ...img, paragraphIndex: targetParaIndex } : img
        );
      }
    });
  };

  // Swap exact positions between two inline images
  const handleSwapInlineImages = (
    draggedId: string,
    targetImageId: string,
    targetParaIndex: number
  ) => {
    if (draggedId === targetImageId) return;

    setInlineImages((prev) => {
      const draggedItem = prev.find((img) => img.id === draggedId);
      const targetItem = prev.find((img) => img.id === targetImageId);
      if (!draggedItem || !targetItem) return prev;

      const sourceParaIndex = draggedItem.paragraphIndex;

      // If in different paragraphs, swap their paragraph indices
      if (sourceParaIndex !== targetParaIndex) {
        return prev.map((img) => {
          if (img.id === draggedId) return { ...img, paragraphIndex: targetParaIndex };
          if (img.id === targetImageId) return { ...img, paragraphIndex: sourceParaIndex };
          return img;
        });
      }

      // If in same paragraph, swap their array positions
      const draggedIdx = prev.findIndex((img) => img.id === draggedId);
      const targetIdx = prev.findIndex((img) => img.id === targetImageId);
      const next = [...prev];
      const temp = next[draggedIdx];
      next[draggedIdx] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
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
          // Immediately exit to stories list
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
  });

  const isStoryEdited = Boolean(!initialSlug || (savedSnapshot && savedSnapshot !== currentSnapshot));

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
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onExit}
              className="p-2 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
              title="Back to Stories"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-neutral-950 font-serif">
                {initialSlug ? 'Edit News Story' : 'Create New Story'}
              </span>
              {status === 'published' ? (
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                  PUBLISHED
                </span>
              ) : (
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">
                  DRAFT
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 border border-neutral-200 transition-colors cursor-pointer rounded-lg"
                title="Manage Dropdown Dynamic Fields"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Dropdown Settings</span>
              </button>
            )}

            <button
              onClick={() => setIsPreviewOpen(!isPreviewOpen)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer rounded-lg ${
                isPreviewOpen
                  ? 'bg-neutral-950 text-white border-neutral-950'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isPreviewOpen ? 'Return to Editor' : 'Live Preview'}</span>
            </button>

            {/* Save as Draft Button (Only visible for new stories or unpublished drafts) */}
            {status !== 'published' && (
              <button
                onClick={() => handleSave('draft')}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white text-neutral-800 border border-neutral-300 hover:bg-neutral-100 hover:border-neutral-400 transition-all cursor-pointer shadow-xs disabled:opacity-50 rounded-lg"
              >
                {saving ? (
                  <div className="w-3.5 h-3.5 border-2 border-neutral-800 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 text-neutral-700" />
                )}
                <span>Save as Draft</span>
              </button>
            )}

            {/* Publish / Update Story Button (Disabled when published story has no unsaved changes) */}
            <button
              onClick={() => handleSave('published')}
              disabled={saving || (status === 'published' && Boolean(initialSlug) && !isStoryEdited)}
              className={`inline-flex items-center gap-2 px-5 py-2 text-xs font-bold transition-all rounded-lg shadow-xs ${
                status === 'published' && Boolean(initialSlug) && !isStoryEdited
                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-200'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer'
              } disabled:opacity-60`}
              title={status === 'published' && Boolean(initialSlug) && !isStoryEdited ? 'No changes made to update' : undefined}
            >
              {saving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{status === 'published' ? 'Update Story' : 'Publish Story'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Notifications */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {saveSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
            <div className="flex items-center gap-3">
              {status === 'published' && (
                <Link
                  href={`/${category ? slugify(category) : 'news'}/${slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-900 underline hover:text-emerald-950"
                >
                  View Live Page <ExternalLink className="w-3 h-3" />
                </Link>
              )}
              {onOpenPuckEditor && (
                <button
                  onClick={() => onOpenPuckEditor(slug)}
                  className="px-2.5 py-1 bg-emerald-900 text-white text-xs font-medium hover:bg-emerald-800 transition-colors cursor-pointer"
                >
                  Open in Puck
                </button>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {isPreviewOpen ? (
          /* ================= FULL PUBLISHED BLOG LAYOUT PREVIEW ================= */
          <div className="bg-white border border-neutral-200 p-6 sm:p-10 shadow-xs space-y-8 font-serif">
            <div className="bg-neutral-100 border border-neutral-200 p-3 text-xs text-neutral-600 flex items-center justify-between font-sans">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neutral-800" />
                <span><strong>Preview Mode:</strong> This shows how your article renders when published at <code>/{category ? slugify(category) : 'news'}/{slug || 'story-preview'}</code></span>
              </div>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="font-bold underline text-neutral-900 hover:text-neutral-950 cursor-pointer"
              >
                Return to Editor
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Main Article Column (8 Cols) */}
              <article className="lg:col-span-8 space-y-6">
                <div className="space-y-3">
                  <span className="inline-block px-2.5 py-1 rounded bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs font-bold uppercase tracking-wider font-sans">
                    {category || 'News'}
                  </span>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-snug tracking-tight font-serif">
                    {title || 'Untitled Breaking News Story'}
                  </h1>
                </div>

                {/* Author, Dates, Read Time & Share Toolbar */}
                <div className="border-y border-neutral-200 py-4 flex flex-wrap items-center justify-between gap-4 font-sans">
                  <div className="flex items-center gap-3">
                    {authorAvatar ? (
                      <img
                        src={authorAvatar}
                        alt={authorName}
                        className="w-11 h-11 rounded-full object-cover border border-neutral-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-700">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-sm text-neutral-950">{authorName || 'Staff Reporter'}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="text-xs text-neutral-600 space-y-0.5">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Published: <strong>{formatPublishTime(new Date().toISOString())}</strong></span>
                      </div>
                    </div>

                    <div className="h-6 w-px bg-neutral-200 hidden sm:block" />

                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-neutral-100 text-neutral-700">
                      {dynamicReadTime}
                    </span>

                    <ShareButton title={title || 'News Story'} />
                  </div>
                </div>

                {/* Main Featured Cover Image */}
                {imageUrl && (
                  <figure className="space-y-2">
                    <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                      <img
                        src={imageUrl}
                        alt={title || 'Featured News Image'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {imageCaption && (
                      <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1 font-sans">
                        {imageCaption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {/* Story Description & Full Dynamic Body Content */}
                <div className="prose max-w-none text-neutral-800 space-y-5 text-base sm:text-lg leading-relaxed pt-2">
                  {paragraphs.map((pText, pIdx) => {
                    const matchedInlines = inlineImages.filter((img) => img.paragraphIndex === pIdx);
                    return (
                      <React.Fragment key={pIdx}>
                        {pText && <p className="text-neutral-900 font-medium leading-relaxed">{pText}</p>}
                        
                        {/* Dynamic In-Article Ad Slot (rendered ABOVE inline image) */}
                        <DynamicAdSlot
                          slot="in_article"
                          matchParagraphIndex={pIdx + 1}
                          className="my-6"
                        />

                        {matchedInlines.map((matchedInline) => (
                          <figure key={matchedInline.id} className="my-6 space-y-2">
                            <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                              <img
                                src={matchedInline.imageUrl}
                                alt={matchedInline.caption || 'Inline Image'}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {matchedInline.caption && (
                              <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1 font-sans">
                                {matchedInline.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Article Footer Share Toolbar */}
                <div className="border-t border-neutral-200 pt-6 mt-8 flex items-center justify-end font-sans">
                  <ShareButton title={title || 'News Story'} />
                </div>
              </article>

              {/* Right Sidebar */}
              <aside className="lg:col-span-4 space-y-6 font-sans">
                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                    <h3 className="text-base font-extrabold text-neutral-950 uppercase tracking-wide">
                      Top Stories Right Now
                    </h3>
                  </div>
                  <div className="space-y-4 divide-y divide-neutral-200">
                    {topStoriesList.slice(0, 5).map((story, sIdx) => (
                      <div key={sIdx} className="pt-4 first:pt-0 flex gap-3.5 items-start">
                        <div className="w-24 h-16 shrink-0 overflow-hidden bg-neutral-200 border border-neutral-200">
                          <img
                            src={story.imageUrl}
                            alt={story.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                            {story.category}
                          </span>
                          <h4 className="text-xs font-bold text-neutral-950 line-clamp-2 leading-snug font-serif">
                            {story.title}
                          </h4>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dynamic Sidebar Ad Slot */}
                <DynamicAdSlot slot="sidebar" />
              </aside>
            </div>
          </div>
        ) : (
          /* ================= CLEAN WRITING EDITOR MODE ================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDE: Clean, distraction-free writing canvas (8 Cols) */}
            <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8">
              {/* Top Featured Cover Image Box (Static, Not Draggable) */}
              <div className="space-y-3">
                {imageUrl ? (
                  <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 group/featured">
                    <img
                      src={imageUrl}
                      alt="Story Featured Image"
                      className="w-full h-full object-cover select-none"
                    />

                    <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover/featured:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-2 p-4">
                      <button
                        type="button"
                        onClick={() => {
                          setCropperTarget('featured');
                          setCropperImageSrc(imageUrl);
                          setCropperOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-neutral-950 text-xs font-bold cursor-pointer hover:bg-neutral-100 transition-colors shadow-xs"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Crop / Reposition</span>
                      </button>

                      <label className="px-4 py-2 bg-white/90 text-neutral-950 text-xs font-bold cursor-pointer hover:bg-white transition-colors shadow-xs">
                        Change Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => {
                              setImageUrl(url);
                              setCropperTarget('featured');
                              setCropperImageSrc(url);
                              setCropperOpen(true);
                            })
                          }
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="px-4 py-2 bg-rose-600 text-white text-xs font-bold cursor-pointer hover:bg-rose-700 transition-colors shadow-xs"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="w-full aspect-16/7 border-2 border-dashed border-neutral-300 hover:border-neutral-950 bg-neutral-50 hover:bg-neutral-100/70 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all group">
                    <div className="p-3.5 bg-white group-hover:scale-110 transition-transform shadow-xs text-neutral-700 mb-2 border border-neutral-200">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-sm text-neutral-900 block">
                      Click to Upload Featured Image from Device
                    </span>
                    <span className="text-xs text-neutral-500 mt-1 block">
                      Supports high-resolution JPG, PNG, WebP (with 16:9 positioning cropper)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => {
                          setImageUrl(url);
                          setCropperTarget('featured');
                          setCropperImageSrc(url);
                          setCropperOpen(true);
                        })
                      }
                    />
                  </label>
                )}

                {/* Caption input */}
                <div>
                  <input
                    type="text"
                    placeholder="Featured Image Caption / Photo credit..."
                    value={imageCaption}
                    onChange={(e) => setImageCaption(e.target.value)}
                    className="w-full px-3.5 py-2 border border-neutral-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950 font-sans"
                  />
                </div>
              </div>

              {/* Title Textarea (Auto-wraps, No Horizontal Scroll) */}
              <div className="pt-2">
                <textarea
                  ref={titleTextareaRef}
                  rows={1}
                  placeholder="Title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full text-2xl sm:text-3xl font-extrabold text-neutral-950 border-0 outline-none focus:outline-none focus:ring-0 px-0 py-1 font-serif placeholder:text-neutral-300 bg-transparent resize-none overflow-hidden leading-snug break-words"
                />
              </div>

              {/* Description & Dynamic Paragraphs */}
              <div className="space-y-5 pt-2">
                {paragraphs.map((paraText, pIdx) => {
                  const inlineImgsForThis = inlineImages.filter((img) => img.paragraphIndex === pIdx);
                  const isDragTarget = dragOverParaIndex === pIdx;

                  return (
                    <div
                      key={pIdx}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverParaIndex !== pIdx) setDragOverParaIndex(pIdx);
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                        setDragOverParaIndex(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const imgId = e.dataTransfer.getData('text/plain') || draggingImageId;
                        if (imgId) {
                          handleSwapOrMoveInlineImageToParagraph(imgId, pIdx);
                        }
                        setDraggingImageId(null);
                        setDragOverParaIndex(null);
                      }}
                      className={`relative group/para space-y-3 transition-all ${
                        isDragTarget ? 'bg-neutral-100/80 ring-2 ring-neutral-950 ring-dashed p-1 -m-1' : ''
                      }`}
                    >
                      {/* Hover + Icon to Add Inline Image (Moved closer to paragraph text) */}
                      <div className="absolute -left-6 sm:-left-7 top-2 z-10 flex items-center justify-center">
                        <label
                          className="w-5 h-5 rounded-full border border-neutral-300 bg-white hover:bg-neutral-950 hover:text-white text-neutral-500 transition-all opacity-0 group-hover/para:opacity-100 flex items-center justify-center cursor-pointer shadow-xs"
                          title="Add inline image after this line"
                        >
                          <Plus className="w-3 h-3" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadInlineForParagraph(pIdx, e)}
                          />
                        </label>
                      </div>

                      {/* Paragraph Textarea (px-0 so it lines up with title and image) */}
                      <textarea
                        ref={(el) => {
                          paragraphRefs.current[pIdx] = el;
                        }}
                        rows={1}
                        placeholder={pIdx === 0 ? "Tell your story... (Press 'Enter' for new paragraph)" : 'Continue writing...'}
                        value={paraText}
                        onChange={(e) => handleParagraphChange(pIdx, e.target.value)}
                        onKeyDown={(e) => handleParagraphKeyDown(pIdx, e)}
                        className="w-full px-0 py-1 bg-transparent text-base sm:text-lg leading-relaxed text-neutral-900 font-medium border-0 outline-none focus:outline-none focus:ring-0 font-serif resize-none overflow-hidden placeholder:font-sans placeholder:text-neutral-300 placeholder:font-normal"
                      />

                      {/* Render All Inline Images attached to this paragraph with Intra-Paragraph & Cross-Paragraph Drag/Drop */}
                      {inlineImgsForThis.map((inlineImg) => {
                        const isImageDropTarget = dragOverImageId === inlineImg.id && draggingImageId !== inlineImg.id;

                        return (
                          <div
                            key={inlineImg.id}
                            draggable
                            onDragStart={(e) => {
                              e.stopPropagation();
                              e.dataTransfer.setData('text/plain', inlineImg.id);
                              e.dataTransfer.effectAllowed = 'move';
                              setDraggingImageId(inlineImg.id);
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverImageId !== inlineImg.id) {
                                setDragOverImageId(inlineImg.id);
                              }
                            }}
                            onDragLeave={(e) => {
                              if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                              if (dragOverImageId === inlineImg.id) {
                                setDragOverImageId(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const draggedId = e.dataTransfer.getData('text/plain') || draggingImageId;
                              if (draggedId && draggedId !== inlineImg.id) {
                                handleSwapInlineImages(draggedId, inlineImg.id, pIdx);
                              }
                              setDraggingImageId(null);
                              setDragOverImageId(null);
                              setDragOverParaIndex(null);
                            }}
                            onDragEnd={() => {
                              setDraggingImageId(null);
                              setDragOverImageId(null);
                              setDragOverParaIndex(null);
                            }}
                            className={`space-y-2 py-2 font-sans transition-all rounded-xl ${
                              draggingImageId === inlineImg.id ? 'opacity-30 scale-95' : 'opacity-100'
                            } ${
                              isImageDropTarget ? 'ring-2 ring-neutral-950 ring-offset-2 scale-[1.01]' : ''
                            }`}
                          >
                            {/* 16:9 Image Box with Hover Controls & Drag Grip */}
                            <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 group/img">
                              <img
                                src={inlineImg.imageUrl}
                                alt={inlineImg.caption || 'Inline Image'}
                                className="w-full h-full object-cover select-none"
                                draggable={false}
                              />

                              {/* Drag Grip Handle */}
                              <div
                                className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-neutral-950/80 hover:bg-neutral-950 text-white text-[11px] font-bold cursor-grab active:cursor-grabbing flex items-center gap-1 shadow-xs z-10 transition-colors"
                                title="Drag to reorder in this paragraph or move to any other paragraph"
                              >
                                <GripVertical className="w-3.5 h-3.5" />
                                <span>Drag to reorder</span>
                              </div>
                            
                            {/* Hover Overlay: Crop, Change, Delete */}
                            <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-2 p-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setCropperTarget({ type: 'inline', id: inlineImg.id });
                                  setCropperImageSrc(inlineImg.imageUrl);
                                  setCropperOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-neutral-950 text-xs font-bold cursor-pointer hover:bg-neutral-100 transition-colors shadow-xs"
                              >
                                <Crop className="w-3.5 h-3.5" />
                                <span>Crop / Reposition</span>
                              </button>

                              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/90 text-neutral-950 text-xs font-bold cursor-pointer hover:bg-white transition-colors shadow-xs">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Change Image</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleFileUpload(e, (url) => {
                                      handleUpdateInlineImage(inlineImg.id, 'imageUrl', url);
                                      setCropperTarget({ type: 'inline', id: inlineImg.id });
                                      setCropperImageSrc(url);
                                      setCropperOpen(true);
                                    })
                                  }
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => handleDeleteInlineImage(inlineImg.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 text-white text-xs font-bold cursor-pointer hover:bg-rose-700 transition-colors shadow-xs"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>

                          {/* Caption Field Underneath */}
                          <div>
                            <input
                              type="text"
                              placeholder="Inline photo caption / attribution..."
                              value={inlineImg.caption}
                              onChange={(e) =>
                                handleUpdateInlineImage(
                                  inlineImg.id,
                                  'caption',
                                  e.target.value
                                )
                              }
                              className="w-full px-3.5 py-2 border border-neutral-200 text-xs font-sans text-neutral-800 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

              {/* Bottom helper tip */}
              <div className="pt-6 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-400 font-sans">
                <span>Tip: Press <strong>Enter</strong> to create a new paragraph • Click <strong>+</strong> on any line to add inline image</span>
                <span>{dynamicReadTime}</span>
              </div>
            </div>

            {/* RIGHT SIDE: All Settings & Dynamic Fields in Dropdowns (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Card 1: Desk & Author Selection via Dropdowns */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-950">
                    Desk &amp; Author
                  </h3>
                  {onOpenSettings && (
                    <button
                      onClick={onOpenSettings}
                      className="text-[11px] text-neutral-500 hover:text-neutral-950 font-semibold underline cursor-pointer"
                    >
                      Edit Dropdowns
                    </button>
                  )}
                </div>

                {/* Category / Desk Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-neutral-700">
                    Category / Editorial Desk:
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
                  >
                    {dynamicCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Author Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-neutral-700">
                    Staff Journalist / Author:
                  </label>
                  <select
                    value={selectedAuthorId}
                    onChange={(e) => handleAuthorSelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-neutral-950 cursor-pointer"
                  >
                    {dynamicAuthors.map((auth) => (
                      <option key={auth.id} value={auth.id}>
                        {auth.name} ({auth.role.split('&')[0]})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Author Preview */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 border border-neutral-200/80">
                  <img
                    src={authorAvatar}
                    alt={authorName}
                    className="w-10 h-10 rounded-full object-cover border border-neutral-200 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-neutral-950 truncate">{authorName}</div>
                    <div className="text-[11px] text-neutral-500 truncate">{authorRole}</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Publishing Controls & URL Slug */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5 shadow-xs">
                <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-950 border-b border-neutral-200 pb-3">
                  Publishing Settings
                </h3>

                {/* Status Indicator */}
                {status === 'published' ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between font-sans">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">Status: Published Story</span>
                    </div>
                    <Check className="w-4 h-4 text-emerald-600" />
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between font-sans">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Status: Draft (Unpublished)</span>
                    </div>
                    <span className="text-[11px] font-bold text-amber-800">Draft</span>
                  </div>
                )}

                {/* Top Story / Breaking Toggle */}
                <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-900">
                      <Star className={`w-4 h-4 ${isTopStory ? 'text-amber-500 fill-amber-500' : 'text-neutral-400'}`} />
                      <span>Top / Breaking Story</span>
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Priority feature in sidebars &amp; feeds
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isTopStory}
                    onChange={(e) => setIsTopStory(e.target.checked)}
                    className="w-4 h-4 accent-neutral-950 cursor-pointer"
                  />
                </div>

                {/* URL Slug */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-neutral-600">
                    <span className="font-semibold text-neutral-800">Article URL:</span>
                    <button
                      type="button"
                      onClick={() => setIsSlugManual(!isSlugManual)}
                      className="text-neutral-900 underline text-[11px] font-medium cursor-pointer"
                    >
                      {isSlugManual ? 'Reset Auto' : 'Edit Slug'}
                    </button>
                  </div>
                  {isSlugManual ? (
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                      className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg text-xs font-mono text-neutral-900 focus:outline-hidden"
                    />
                  ) : (
                    <div className="p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg font-mono text-[11px] text-neutral-700 break-all leading-relaxed">
                      /{category ? slugify(category) : 'news'}/<strong>{slug || 'headline-slug'}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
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
