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

// Dynamic Navbar Section Positions Field for Puck Right Sidebar
export const PuckNavbarSectionPositionsField = ({
  value,
  onChange,
}: {
  value?: Record<string, number>;
  onChange: (val: Record<string, number>) => void;
}) => {
  const defaultInitialOrder: Record<string, number> = {
    'Home': 1,
    'World': 2,
    'Science': 3,
    'Business': 4,
    'Technology': 5,
    'Climate': 6,
    'Environment': 7,
    'Innovation': 8,
    'Energy': 9,
  };

  const currentPositions: Record<string, number> = value && Object.keys(value).length > 0
    ? value
    : defaultInitialOrder;

  const [publishedSections, setPublishedSections] = useState<string[]>([
    'Home',
    'World',
    'Science',
    'Business',
  ]);

  useEffect(() => {
    async function fetchPublishedMeta() {
      if (typeof window === 'undefined') return;
      try {
        const origin = window.location?.origin?.startsWith('http') ? window.location.origin : '';
        if (!origin) return;
        const res = await fetch(`${origin}/api/puck?list=published-sections`);
        const data = await res.json();
        if (data.status === 'success' && Array.isArray(data.sections) && data.sections.length > 0) {
          setPublishedSections(data.sections);
        }
      } catch (e) {
        console.warn('Failed to load published sections for Puck navbar field:', e);
      }
    }
    fetchPublishedMeta();
  }, []);

  const handlePositionChange = (sectionName: string, newPos: number) => {
    const updated = { ...currentPositions, [sectionName]: newPos };
    onChange(updated);
  };

  // Compute live visual order of active sections
  const activeOrdered = publishedSections
    .map((name) => {
      const pos = currentPositions[name] ?? (defaultInitialOrder[name] ?? 99);
      return { name, pos };
    })
    .filter((s) => s.pos > 0)
    .sort((a, b) => {
      if (a.name === 'Home') return -1;
      if (b.name === 'Home') return 1;
      return a.pos - b.pos;
    });

  return (
    <div className="space-y-3 w-full font-sans my-1">
      <div className="space-y-0.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-800">
          Section Navbar Positions
        </div>
        <p className="text-[10px] text-neutral-500">
          Choose position number (1 = first, 2 = second) for published sections.
        </p>
      </div>

      {/* Clean, spacious card list */}
      <div className="space-y-1.5">
        {publishedSections.map((secName) => {
          const isHome = secName === 'Home';
          const pos = currentPositions[secName] ?? (defaultInitialOrder[secName] ?? 99);

          return (
            <div
              key={secName}
              className="flex items-center justify-between gap-2 px-3 py-2 bg-white rounded-lg border border-neutral-200 hover:border-neutral-300 transition-colors shadow-2xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-xs text-neutral-900 truncate">
                  {secName}
                </span>
                {isHome && (
                  <span className="bg-neutral-950 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">
                    Home
                  </span>
                )}
              </div>

              <select
                value={pos}
                onChange={(e) => handlePositionChange(secName, parseInt(e.target.value, 10))}
                className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-300 text-neutral-900 font-semibold px-2 py-1 rounded-md text-xs outline-none cursor-pointer shrink-0 transition-colors"
              >
                <option value={1}>Pos 1</option>
                <option value={2}>Pos 2</option>
                <option value={3}>Pos 3</option>
                <option value={4}>Pos 4</option>
                <option value={5}>Pos 5</option>
                <option value={6}>Pos 6</option>
                <option value={7}>Pos 7</option>
                <option value={8}>Pos 8</option>
                <option value={9}>Pos 9</option>
                <option value={10}>Pos 10</option>
                {!isHome && <option value={0}>Hide</option>}
              </select>
            </div>
          );
        })}
      </div>

      {/* Live Order Preview */}
      <div className="pt-2 border-t border-neutral-200">
        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
          Live Order
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {activeOrdered.map((item, idx) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-900 text-white rounded text-[10px] font-medium"
            >
              <span className="text-neutral-400 font-mono text-[9px]">#{idx + 1}</span>
              <span>{item.name}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};


