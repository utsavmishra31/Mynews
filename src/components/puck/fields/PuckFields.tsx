'use client';

import React, { useState, useEffect } from 'react';
import { Upload, Crop } from 'lucide-react';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import { ARTICLES_DATA, getArticleBySlug, Article, slugify } from '@/lib/articlesData';

// Image Upload Field for Puck
export const PuckImageUploadField = ({
  value,
  onChange,
  label = 'Upload Image',
}: {
  value?: string;
  onChange: (v: string) => void;
  label?: string;
}) => {
  const [uploading, setUploading] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropperSrc, setCropperSrc] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'success' && data.url) {
        onChange(data.url);
        setCropperSrc(data.url);
        setCropperOpen(true);
      }
    } catch (err) {
      console.error('Puck upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2 w-full font-sans my-1">
      {label && <label className="block text-[11px] font-bold text-neutral-700 uppercase tracking-wider">{label}</label>}
      {value && (
        <div className="relative aspect-16/9 w-full overflow-hidden bg-neutral-100 border border-neutral-200 group">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => {
              setCropperSrc(value);
              setCropperOpen(true);
            }}
            className="absolute top-2 right-2 p-1.5 bg-neutral-950/80 hover:bg-neutral-950 text-white rounded text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center gap-1"
            title="Crop / Position Image"
          >
            <Crop className="w-3 h-3" />
            <span>Crop 16:9</span>
          </button>
        </div>
      )}
      <label className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-neutral-950 hover:bg-neutral-800 text-white rounded text-xs font-bold cursor-pointer transition-colors text-center shadow-xs">
        <Upload className="w-3.5 h-3.5" />
        <span>{uploading ? 'Uploading...' : value ? 'Change Device Image' : 'Upload from Device'}</span>
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
      </label>

      <ImageCropperModal
        isOpen={cropperOpen}
        imageSrc={cropperSrc}
        aspectRatio={16 / 9}
        onClose={() => setCropperOpen(false)}
        onCropComplete={(croppedUrl) => {
          onChange(croppedUrl);
        }}
      />
    </div>
  );
};

// Category Dropdown Field with CMS settings integration
export const PuckCategoryDropdownField = ({
  value,
  onChange,
  label,
}: {
  value?: string;
  onChange: (val: string) => void;
  label?: string;
}) => {
  const [categories, setCategories] = useState<string[]>([
    'World',
    'India',
    'USA',
    'Science & Tech',
    'Business',
    'Politics',
    'Climate',
  ]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.status === 'success' && data.settings?.categories && Array.isArray(data.settings.categories) && data.settings.categories.length > 0) {
          setCategories(data.settings.categories);
        }
      } catch (err) {
        console.warn('Failed to load CMS categories in Puck:', err);
      }
    }
    loadCategories();
  }, []);

  return (
    <div className="space-y-1.5 w-full font-sans my-1">
      {label && <label className="block text-[11px] font-bold text-neutral-700 uppercase tracking-wider">{label}</label>}
      <select
        value={value || categories[0] || 'World'}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-2 rounded-lg text-xs outline-none cursor-pointer shadow-2xs"
      >
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  );
};

// Global cache for CMS authors
export let cachedCmsAuthors: { id: string; name: string; avatar?: string; role?: string; bio?: string }[] = [];

export function getAuthorProfile(name?: string) {
  if (!name || name === 'New Author Name' || name === 'Author Full Name') {
    return {
      name: name || 'New Author Name',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: 'Author biography and verified investigative coverage background for MyNews.',
    };
  }

  const foundCms = cachedCmsAuthors.find(
    (a) => a.name.toLowerCase().trim() === name.toLowerCase().trim() ||
           a.id.toLowerCase() === name.toLowerCase().trim()
  );
  if (foundCms) {
    return {
      name: foundCms.name,
      avatar: foundCms.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: foundCms.bio || `${foundCms.name} has reported on international developments, verified field investigations, and news analysis for MyNews.`,
    };
  }

  const foundArticle = ARTICLES_DATA.find(
    (a) => a.authorName.toLowerCase().includes(name.toLowerCase()) ||
           name.toLowerCase().includes(a.authorName.toLowerCase())
  );
  if (foundArticle) {
    return {
      name: foundArticle.authorName,
      avatar: foundArticle.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: `${foundArticle.authorName} is an editorial correspondent specializing in verified investigative journalism, field reporting, and news analysis for MyNews.`,
    };
  }

  return {
    name,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    bio: `${name} is an editorial contributor reporting verified stories and investigations for MyNews.`,
  };
}

// Author Dropdown Field with CMS settings integration
export const PuckAuthorDropdownField = ({
  value,
  onChange,
  label,
}: {
  value?: string;
  onChange: (val: string) => void;
  label?: string;
}) => {
  const [authors, setAuthors] = useState<{ id: string; name: string; avatar?: string; role?: string; bio?: string }[]>([
    { id: 'author-1', name: 'Sarah Jenkins', role: 'Chief International & Climate Correspondent', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80' },
    { id: 'author-2', name: 'Elena Rostova', role: 'Aerospace & Cyber Security Reporter', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80' },
    { id: 'author-3', name: 'Marcus Vance', role: 'Global Markets & Infrastructure Lead', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80' },
  ]);

  useEffect(() => {
    async function loadAuthors() {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.status === 'success' && data.settings?.authors && Array.isArray(data.settings.authors) && data.settings.authors.length > 0) {
          cachedCmsAuthors = data.settings.authors;
          setAuthors(data.settings.authors);
        }
      } catch (err) {
        console.warn('Failed to load CMS authors in Puck:', err);
      }
    }
    loadAuthors();
  }, []);

  return (
    <div className="space-y-1.5 w-full font-sans my-1">
      {label && <label className="block text-[11px] font-bold text-neutral-700 uppercase tracking-wider">{label}</label>}
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-neutral-50 border border-neutral-300 text-neutral-900 font-semibold px-3 py-2 rounded-lg text-xs outline-none cursor-pointer shadow-2xs"
      >
        <option value="" disabled>Select CMS Author...</option>
        {authors.map((a) => (
          <option key={a.id || a.name} value={a.name}>
            {a.name}
          </option>
        ))}
      </select>
    </div>
  );
};

// Generate dropdown options for published blog stories
export const publishedBlogOptions = ARTICLES_DATA.map((a) => ({
  label: `[${a.category}] ${a.title.slice(0, 50)}...`,
  value: a.slug,
}));

export function resolveStory(slugOrTitle?: string, fallbackIndex: number = 0): Article {
  if (slugOrTitle) {
    const found = getArticleBySlug(slugOrTitle);
    if (found) return found;
  }
  return ARTICLES_DATA[fallbackIndex % ARTICLES_DATA.length] || ARTICLES_DATA[0];
}

export function getCardLink(card: { href?: string; slug?: string; title?: string; category?: string }): string {
  if (card.href && card.href !== '#' && card.href.startsWith('/')) {
    return card.href;
  }
  const slug = card.slug || (card.title ? slugify(card.title) : '');
  const section = (card.category || 'news')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'news';
  return `/${section}/${slug}`;
}

export function getNavHref(label?: string): string {
  if (!label) return '/';
  const clean = label.trim().toLowerCase();
  if (clean === 'home' || clean === '') return '/';
  if (clean.includes('contact')) return '/contact';
  if (clean.includes('science') || clean.includes('tech')) return '/science';
  if (clean.includes('world')) return '/world';
  if (clean.includes('india')) return '/india';
  if (clean.includes('usa') || clean.includes('us')) return '/usa';
  return `/${slugify(label)}`;
}
