import React, { useState, useEffect } from 'react';
import type { Config } from '@measured/puck';
import { formatPublishTime, calculateReadTime, parseRelativeOrIsoTimestamp } from '@/lib/dateUtils';
import { slugify, ARTICLES_DATA, getArticleBySlug, Article } from '@/lib/articlesData';
import { 
  Clock, 
  Sparkles, 
  User, 
  Mail, 
  MapPin, 
  Phone, 
  Send, 
  BookOpen, 
  Globe,
  Upload,
  Crop
} from 'lucide-react';
import Link from 'next/link';
import ShareButton from '@/components/blog/ShareButton';
import RelatedNewsGrid from '@/components/blog/RelatedNewsGrid';
import ImageCropperModal from '@/components/common/ImageCropperModal';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import NavbarSearch from '@/components/common/NavbarSearch';
import NavbarMobileMenu from '@/components/common/NavbarMobileMenu';

export const PuckImageUploadField = ({
  value,
  onChange,
  label = 'Upload Image',
}: {
  value?: string;
  onChange: (v: string) => void;
  label?: string;
}) => {
  const [uploading, setUploading] = React.useState(false);
  const [cropperOpen, setCropperOpen] = React.useState(false);
  const [cropperSrc, setCropperSrc] = React.useState('');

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
let cachedCmsAuthors: { id: string; name: string; avatar?: string; role?: string; bio?: string }[] = [];

export function getAuthorProfile(name?: string) {
  if (!name || name === 'New Author Name' || name === 'Author Full Name') {
    return {
      name: name || 'New Author Name',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: 'Author biography and verified investigative coverage background for MyNews.',
    };
  }

  // 1. Check in cached CMS authors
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

  // 2. Check in ARTICLES_DATA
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

export type CardData = {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  publishedAt: string;
  href?: string;
  slug?: string;
};

// Generate dropdown options for published blog stories
export const publishedBlogOptions = ARTICLES_DATA.map((a) => ({
  label: `[${a.category}] ${a.title.slice(0, 50)}...`,
  value: a.slug,
}));

function resolveStory(slugOrTitle?: string, fallbackIndex: number = 0): Article {
  if (slugOrTitle) {
    const found = getArticleBySlug(slugOrTitle);
    if (found) return found;
  }
  return ARTICLES_DATA[fallbackIndex % ARTICLES_DATA.length] || ARTICLES_DATA[0];
}

function getCardLink(card: { href?: string; slug?: string; title?: string; category?: string }): string {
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

function getNavHref(label?: string): string {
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

export type ComponentProps = {
  // Navigation Bar Card Block
  NavbarCard: {
    brandName: string;
    tagline: string;
    breakingTicker: string;
    navItem1: string;
    navItem2: string;
    navItem3: string;
    navItem4: string;
    navItem5: string;
    navItem6: string;
    actionButtonText: string;
    actionButtonHref: string;
  };

  // Footer Card Block
  FooterCard: {
    brandName: string;
    description: string;
    newsletterTitle: string;
    newsletterSubtitle: string;
    copyrightText: string;
    col1Title: string;
    col1Link1: string;
    col1Link2: string;
    col1Link3: string;
    col2Title: string;
    col2Link1: string;
    col2Link2: string;
    col2Link3: string;
  };

  // Blog Page Top Card (Story Builder with Title, Author, Images, Content & Right Sidebar)
  BlogPageLayout: {
    category?: string;
    title?: string;
    authorName?: string;
    authorAvatar?: string;
    publishedAt?: string;
    updatedAt?: string;
    readTime?: string;
    imageUrl?: string;
    imageCaption?: string;
    // Dynamic array of paragraphs (add/delete paragraphs)
    paragraphs?: { text: string }[];
    // Dynamic array of inline images (add/delete inline images inside story)
    inlineImages?: { imageUrl: string; caption?: string; paragraphIndex?: number }[];
    // Backward compatibility fields
    bodyContent1?: string;
    inlineParagraphImage?: string;
    inlineImageCaption?: string;
    bodyContent2?: string;
    bodyContent3?: string;
    sidebarStory1?: string;
    sidebarStory2?: string;
    sidebarStory3?: string;
    sidebarStory4?: string;
    sidebarStory5?: string;
  };

  // Blog Page Bottom Card (10 News Recommendation Cards with Load More)
  BlogRecommendationsCard: {
    heading?: string;
    subheading?: string;
    mode?: 'off' | 'automatic';
    story1?: string;
    story2?: string;
    story3?: string;
    story4?: string;
    story5?: string;
    story6?: string;
    story7?: string;
    story8?: string;
    story9?: string;
    story10?: string;
  };

  // Section Page Block (for World, India, USA, Tech, etc.)
  SectionPageLayout: {
    categoryName?: string;
    mode?: 'automatic' | 'off';
    sectionTitle?: string;
    sectionDescription?: string;
    featuredStory1?: string;
    featuredStory2?: string;
    story3?: string;
    story4?: string;
    story5?: string;
    story6?: string;
  };

  // Author Profile Page Block
  AuthorPageLayout: {
    authorName?: string;
    authorBio?: string;
    authorAvatar?: string;
    mode?: 'automatic' | 'off';
    featuredStory1?: string;
    featuredStory2?: string;
    featuredStory3?: string;
    featuredStory4?: string;
  };

  // Contact Us Form Page Block
  ContactPageLayout: {
    title: string;
    subtitle: string;
    email: string;
    phone: string;
    address: string;
    officeHours: string;
  };

  // Block 1
  Block1: {
    sectionHeading?: string;
    card1: string;
    card2: string;
    card3: string;
    card4: string;
    card5: string;
  };

  // Block 2
  Block2: {
    sectionHeading?: string;
    card1: string;
    card2: string;
    card3: string;
    card4: string;
    card5: string;
  };

  // Block 3
  Block3: {
    sectionHeading?: string;
    card1: string;
    card2: string;
    card3: string;
    card4: string;
    card5: string;
  };

  // Block 4
  Block4: {
    sectionHeading?: string;
    card1: string;
    card2: string;
    card3: string;
    card4: string;
    card5: string;
  };

  // Block 5
  Block5: {
    sectionHeading?: string;
    card1: string;
    card2: string;
    card3: string;
    card4: string;
    card5: string;
  };
};

export const config: Config<ComponentProps> = {
  components: {
    // ----------------------------------------------------
    // NAVBAR CARD
    // ----------------------------------------------------
    NavbarCard: {
      fields: {
        brandName: { type: 'text', label: 'Brand Name' },
        tagline: { type: 'text', label: 'Top Tagline / Edition' },
        breakingTicker: { type: 'text', label: 'Breaking News Ticker' },
        navItem1: { type: 'text', label: 'Menu Item 1' },
        navItem2: { type: 'text', label: 'Menu Item 2' },
        navItem3: { type: 'text', label: 'Menu Item 3' },
        navItem4: { type: 'text', label: 'Menu Item 4' },
        navItem5: { type: 'text', label: 'Menu Item 5' },
        navItem6: { type: 'text', label: 'Menu Item 6' },
        actionButtonText: { type: 'text', label: 'CTA Button Text' },
        actionButtonHref: { type: 'text', label: 'CTA Button Link' },
      },
      defaultProps: {
        brandName: 'MyNews',
        tagline: 'Global Digital Edition • Live Updates 24/7',
        breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
        navItem1: 'Home',
        navItem2: 'World',
        navItem3: 'India',
        navItem4: 'USA',
        navItem5: 'Science & Tech',
        navItem6: 'Contact Us',
        actionButtonText: 'Subscribe',
        actionButtonHref: '#subscribe',
      },
      render: ({
        brandName,
        tagline,
        breakingTicker,
        navItem1,
        navItem2,
        navItem3,
        navItem4,
        navItem5,
        navItem6,
        actionButtonText,
        actionButtonHref,
      }) => (
        <>
          {/* Top Leaderboard Ad Slot (Above Navbar - scrolls up with page content) */}
          <div className="w-full bg-white font-serif">
            <DynamicAdSlot
              slot="leaderboard"
              positionFilter="above_navbar"
              className="max-w-7xl mx-auto px-4 sm:px-8 py-2"
            />
          </div>

          {/* Sticky Navigation Header (Pinned to top: 0 forever for easy access across the entire website) */}
          <header className="sticky top-0 z-50 w-full bg-white border-b border-neutral-200 shadow-xs font-serif">
            {/* Top Sub-Bar with Edition & Live Ticker */}
            <div className="bg-neutral-950 text-white text-xs px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-3 font-sans">
              <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
                <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                <span className="font-bold uppercase tracking-wider text-[10px] bg-red-600 px-1.5 py-0.5 rounded text-white shrink-0">
                  Live
                </span>
                <span className="text-neutral-300 text-xs truncate">
                  {breakingTicker}
                </span>
              </div>
              <div className="text-neutral-400 text-[11px] hidden md:block">
                {tagline}
              </div>
            </div>

            {/* Main Brand & Action Header (Centered Masthead) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 relative">
              {/* Mobile View: Hamburger Menu + Search Icon on Left of MyNews */}
              <div className="flex sm:hidden items-center shrink-0">
                <NavbarMobileMenu
                  brandName={brandName}
                  navItems={[
                    { label: navItem1 || 'Home', href: getNavHref(navItem1 || 'Home') },
                    { label: navItem2 || 'World', href: getNavHref(navItem2 || 'World') },
                    { label: navItem3 || 'India', href: getNavHref(navItem3 || 'India') },
                    { label: navItem4 || 'USA', href: getNavHref(navItem4 || 'USA') },
                    { label: navItem5 || 'Science & Tech', href: getNavHref(navItem5 || 'Science & Tech') },
                    { label: navItem6 || 'Contact Us', href: getNavHref(navItem6 || 'Contact Us') },
                  ].filter((item) => Boolean(item.label))}
                />
              </div>

              {/* Desktop Left Spacer for Center Alignment Balance */}
              <div className="hidden sm:block min-w-[120px]" />

              {/* Middle Centered Brand Logo */}
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <Link href="/" className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-950 hover:opacity-90">
                  {brandName}
                </Link>
              </div>

              {/* Right Action Tools (Subscribe Button) */}
              <div className="flex items-center gap-2 sm:gap-3 font-sans min-w-[70px] sm:min-w-[120px] justify-end">
                {(() => {
                  const cleanButtonText =
                    !actionButtonText || actionButtonText.toLowerCase().includes('dashboard') || actionButtonText.toLowerCase().includes('studio')
                      ? 'Subscribe'
                      : actionButtonText;
                  const cleanButtonHref =
                    !actionButtonHref || actionButtonHref === '/' || actionButtonHref.includes('dashboard')
                      ? '#subscribe'
                      : actionButtonHref;

                  return cleanButtonText ? (
                    <Link
                      href={cleanButtonHref}
                      className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors shadow-xs shrink-0"
                    >
                      {cleanButtonText}
                    </Link>
                  ) : null;
                })()}
              </div>
            </div>

            {/* Navigation Category Strip */}
            <nav className="border-t border-neutral-100 bg-neutral-50/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between relative">
                {/* Search Icon moved to Left (Desktop Only) */}
                <div className="hidden sm:flex items-center shrink-0 py-1.5">
                  <NavbarSearch iconOnly={true} />
                </div>

                {/* Centered Category Links (No | separator) */}
                <div className="flex-1 flex items-center justify-center gap-5 sm:gap-7 text-xs sm:text-sm font-semibold py-2 whitespace-nowrap overflow-x-auto">
                  {[navItem1, navItem2, navItem3, navItem4, navItem5, navItem6].filter(Boolean).map((item, idx) => {
                    const href = getNavHref(item);
                    return (
                      <Link
                        key={idx}
                        href={href}
                        className={`hover:text-neutral-950 transition-colors ${
                          idx === 0 ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' : 'text-neutral-600'
                        }`}
                      >
                        {item}
                      </Link>
                    );
                  })}
                </div>

                {/* Right Spacer for Center Balance */}
                <div className="w-8 shrink-0 hidden sm:block" />
              </div>
            </nav>
          </header>

          {/* Sub Leaderboard Ad Slot (Below Navbar - scrolls up with page content under sticky navbar) */}
          <div className="w-full bg-white font-serif">
            <DynamicAdSlot
              slot="leaderboard"
              positionFilter="below_navbar"
              className="max-w-7xl mx-auto px-4 sm:px-8 py-2"
            />
          </div>
        </>
      ),
    },

    // ----------------------------------------------------
    // FOOTER CARD
    // ----------------------------------------------------
    FooterCard: {
      fields: {
        brandName: { type: 'text', label: 'Brand Name' },
        description: { type: 'textarea', label: 'Mission / About Text' },
        newsletterTitle: { type: 'text', label: 'Newsletter Title' },
        newsletterSubtitle: { type: 'text', label: 'Newsletter Subtitle' },
        copyrightText: { type: 'text', label: 'Copyright Notice' },
        col1Title: { type: 'text', label: 'Column 1 Heading' },
        col1Link1: { type: 'text', label: 'Col 1 Link 1' },
        col1Link2: { type: 'text', label: 'Col 1 Link 2' },
        col1Link3: { type: 'text', label: 'Col 1 Link 3' },
        col2Title: { type: 'text', label: 'Column 2 Heading' },
        col2Link1: { type: 'text', label: 'Col 2 Link 1' },
        col2Link2: { type: 'text', label: 'Col 2 Link 2' },
        col2Link3: { type: 'text', label: 'Col 2 Link 3' },
      },
      defaultProps: {
        brandName: 'MyNews Editorial Network',
        description: 'Delivering verified, comprehensive global journalism, breaking news investigations, and multimedia storytelling.',
        newsletterTitle: 'The Daily Briefing',
        newsletterSubtitle: 'Get verified breaking headlines delivered directly to your inbox every morning.',
        copyrightText: '© 2026 MyNews Media Group. All editorial rights reserved.',
        col1Title: 'Categories',
        col1Link1: 'World & Diplomacy',
        col1Link2: 'Science & Deep Space',
        col1Link3: 'Energy & Climate',
        col2Title: 'About & Information',
        col2Link1: 'About MyNews',
        col2Link2: 'Editorial Integrity',
        col2Link3: 'Contact Newsroom',
      },
      render: ({
        brandName,
        description,
        newsletterTitle,
        newsletterSubtitle,
        copyrightText,
        col1Title,
        col1Link1,
        col1Link2,
        col1Link3,
        col2Title,
        col2Link1,
        col2Link2,
        col2Link3,
      }) => (
        <footer className="w-full bg-neutral-950 text-white font-serif mt-16 pt-14 pb-10 border-t-4 border-neutral-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
            
            {/* Top Newsletter & Mission Card Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8">
              <div className="lg:col-span-7 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-400 font-sans font-bold">
                  <Mail className="w-3.5 h-3.5" /> Direct Dispatch
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">{newsletterTitle}</h3>
                <p className="text-neutral-400 text-sm">{newsletterSubtitle}</p>
              </div>

              <div className="lg:col-span-5 flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email..."
                  className="flex-1 bg-neutral-950 border border-neutral-700 text-white placeholder-neutral-500 rounded-lg px-4 py-2.5 text-xs outline-none focus:border-white"
                />
                <button className="px-5 py-2.5 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-bold uppercase tracking-wider transition-colors shrink-0">
                  Subscribe
                </button>
              </div>
            </div>

            {/* Links Columns */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-4 border-t border-neutral-800/80 text-sm">
              <div className="md:col-span-5 space-y-3">
                <h4 className="text-xl font-bold text-white">{brandName}</h4>
                <p className="text-neutral-400 text-xs leading-relaxed max-w-sm">
                  {description}
                </p>
              </div>

              <div className="md:col-span-3 space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-widest text-neutral-300 font-sans">
                  {col1Title}
                </h5>
                <ul className="space-y-2 text-xs text-neutral-400">
                  <li><Link href="/live" className="hover:text-white transition-colors">{col1Link1}</Link></li>
                  <li><Link href="/live" className="hover:text-white transition-colors">{col1Link2}</Link></li>
                  <li><Link href="/live" className="hover:text-white transition-colors">{col1Link3}</Link></li>
                </ul>
              </div>

              <div className="md:col-span-4 space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-widest text-neutral-300 font-sans">
                  {col2Title}
                </h5>
                <ul className="space-y-2 text-xs text-neutral-400">
                  <li><Link href="/live" className="hover:text-white transition-colors">{col2Link1}</Link></li>
                  <li><Link href="/live" className="hover:text-white transition-colors">{col2Link2}</Link></li>
                  <li><Link href="/live" className="hover:text-white transition-colors">{col2Link3}</Link></li>
                </ul>
              </div>
            </div>

            {/* Bottom Copyright Strip */}
            <div className="pt-8 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500 font-sans">
              <p>{copyrightText}</p>
              <div className="flex items-center gap-6">
                <Link href="/live" className="hover:text-neutral-300 transition-colors">Privacy Policy</Link>
                <Link href="/live" className="hover:text-neutral-300 transition-colors">Terms of Service</Link>
                <Link href="/live" className="hover:text-neutral-300 transition-colors">Editorial Code</Link>
              </div>
            </div>

          </div>
        </footer>
      ),
    },

    // ----------------------------------------------------
    // BLOG PAGE TEMPLATE (Top Card: Story Builder with Title, Author, Images, Content & Right Sidebar)
    // ----------------------------------------------------
    BlogPageLayout: {
      fields: {
        category: { type: 'text', label: 'Category Tag (e.g. World, Tech)', contentEditable: true },
        title: { type: 'text', label: 'Story Headline / Title', contentEditable: true },
        authorName: { type: 'text', label: 'Author Name', contentEditable: true },
        authorAvatar: {
          type: 'custom',
          label: 'Author Avatar Photo (Upload from Device)',
          render: ({ value, onChange }) => (
            <PuckImageUploadField value={value as string} onChange={onChange} label="Author Avatar Photo" />
          ),
        },
        imageUrl: {
          type: 'custom',
          label: 'Main Feature Image (Upload from Device)',
          render: ({ value, onChange }) => (
            <PuckImageUploadField value={value as string} onChange={onChange} label="Main Feature Image" />
          ),
        },
        imageCaption: { type: 'text', label: 'Image Caption', contentEditable: true },
        
        // Dynamic Array to Add / Delete Story Paragraphs
        paragraphs: {
          type: 'array',
          label: 'Story Paragraphs (Add / Delete Paragraphs)',
          getItemSummary: (item: { text?: string }, index?: number) =>
            item?.text ? `Paragraph ${Number(index || 0) + 1}: ${item.text.slice(0, 40)}...` : `Paragraph ${Number(index || 0) + 1}`,
          defaultItemProps: {
            text: 'Write detailed story analysis, contextual background, or expert quotes here...',
          },
          arrayFields: {
            text: {
              type: 'textarea',
              label: 'Paragraph Content',
              contentEditable: true,
            },
          },
        },

        // Dynamic Array to Add / Delete Inline Images inside Story
        inlineImages: {
          type: 'array',
          label: 'Inline Images inside Story (Add / Delete Images)',
          getItemSummary: (item: { caption?: string; imageUrl?: string }, index?: number) =>
            item?.caption ? `Image ${Number(index || 0) + 1}: ${item.caption.slice(0, 30)}...` : `Image ${Number(index || 0) + 1}`,
          defaultItemProps: {
            imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
            caption: 'Add photo caption and attribution credits here...',
          },
          arrayFields: {
            imageUrl: {
              type: 'custom',
              label: 'Inline Image (Upload from Device)',
              render: ({ value, onChange }) => (
                <PuckImageUploadField value={value as string} onChange={onChange} label="Inline Image File" />
              ),
            },
            caption: {
              type: 'text',
              label: 'Image Caption',
              contentEditable: true,
            },
          },
        },

        sidebarStory1: {
          type: 'select',
          label: 'Sidebar Published Blog 1',
          options: publishedBlogOptions,
        },
        sidebarStory2: {
          type: 'select',
          label: 'Sidebar Published Blog 2',
          options: publishedBlogOptions,
        },
        sidebarStory3: {
          type: 'select',
          label: 'Sidebar Published Blog 3',
          options: publishedBlogOptions,
        },
        sidebarStory4: {
          type: 'select',
          label: 'Sidebar Published Blog 4',
          options: publishedBlogOptions,
        },
        sidebarStory5: {
          type: 'select',
          label: 'Sidebar Published Blog 5',
          options: publishedBlogOptions,
        },
      },
      defaultProps: {
        category: 'General',
        title: 'New Story Headline',
        authorName: 'Author Full Name',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        publishedAt: 'Just now',
        updatedAt: 'Just now',
        readTime: '3 min read',
        imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
        imageCaption: 'Add image caption or credit here...',
        paragraphs: [
          { text: 'Start writing your story introduction, key context, and background details here...' },
          { text: 'Add additional paragraphs, analysis, expert statements, and investigation findings.' },
        ],
        inlineImages: [
          {
            imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
            caption: 'Add inline image caption and credits here...',
          },
        ],
        sidebarStory1: ARTICLES_DATA[0]?.slug,
        sidebarStory2: ARTICLES_DATA[1]?.slug,
        sidebarStory3: ARTICLES_DATA[2]?.slug,
        sidebarStory4: ARTICLES_DATA[3]?.slug,
        sidebarStory5: ARTICLES_DATA[4]?.slug,
      },
      render: ({
        category,
        title,
        authorName,
        authorAvatar,
        publishedAt,
        updatedAt,
        readTime,
        imageUrl,
        imageCaption,
        paragraphs,
        inlineImages,
        bodyContent1,
        inlineParagraphImage,
        inlineImageCaption,
        bodyContent2,
        bodyContent3,
        sidebarStory1,
        sidebarStory2,
        sidebarStory3,
        sidebarStory4,
        sidebarStory5,
        puck,
      }) => {
        const selectedSidebarSlugs = [
          sidebarStory1 || ARTICLES_DATA[1].slug,
          sidebarStory2 || ARTICLES_DATA[2].slug,
          sidebarStory3 || ARTICLES_DATA[3].slug,
          sidebarStory4 || ARTICLES_DATA[4].slug,
          sidebarStory5 || ARTICLES_DATA[15].slug,
        ];

        const sidebarStories = selectedSidebarSlugs.map((slug) => resolveStory(slug));

        // Resolve paragraph list (dynamic array or legacy fields)
        const resolvedParagraphs = Array.isArray(paragraphs) && paragraphs.length > 0
          ? paragraphs.map((p) => (typeof p === 'string' ? p : p.text)).filter(Boolean)
          : [bodyContent1, bodyContent2, bodyContent3].filter(Boolean) as string[];

        // Resolve inline images (dynamic array or legacy single image)
        const resolvedInlineImages = Array.isArray(inlineImages) && inlineImages.length > 0
          ? inlineImages.filter((img) => Boolean(img?.imageUrl))
          : inlineParagraphImage
          ? [{ imageUrl: inlineParagraphImage, caption: inlineImageCaption }]
          : [];

        return (
          <div className="bg-white text-neutral-900 font-serif max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              
              {/* Main Article Column (8 Cols) */}
              <article className="lg:col-span-8 space-y-6">
                <div className="space-y-3">
                  <span className="inline-block px-2.5 py-1 rounded bg-neutral-100 border border-neutral-200 text-neutral-900 text-xs font-bold uppercase tracking-wider">
                    {category || 'News'}
                  </span>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-snug tracking-tight">
                    {title}
                  </h1>
                </div>

                {/* Author, Dates, Read Time & Share Toolbar */}
                <div className="border-y border-neutral-200 py-4 flex flex-wrap items-center justify-between gap-4">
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
                        <span>Published: <strong>{formatPublishTime(publishedAt || 'Recently')}</strong></span>
                      </div>
                      {updatedAt && (
                        <div className="text-neutral-500 text-[11px]">
                          Updated: {formatPublishTime(updatedAt)}
                        </div>
                      )}
                    </div>

                    <div className="h-6 w-px bg-neutral-200 hidden sm:block" />

                    {(() => {
                      const dynamicReadTime = calculateReadTime(resolvedParagraphs);
                      return (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-neutral-100 text-neutral-700">
                          {dynamicReadTime}
                        </span>
                      );
                    })()}

                    <ShareButton title={title || 'News Story'} />
                  </div>
                </div>

                {/* Main Featured Image */}
                <figure className="space-y-2">
                  <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                    <img
                      src={imageUrl || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80'}
                      alt={title || 'News Image'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {imageCaption && (
                    <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                      {imageCaption}
                    </figcaption>
                  )}
                </figure>

                {/* Story Description & Full Dynamic Body Content */}
                <div className="prose max-w-none text-neutral-800 space-y-5 text-base sm:text-lg leading-relaxed pt-2">
                  {/* Render All Story Paragraphs with Inline Images interspersed */}
                  {resolvedParagraphs.map((paraText, pIdx) => {
                    const matchedInlines = resolvedInlineImages.filter((img, idx) =>
                      img.paragraphIndex !== undefined ? img.paragraphIndex === pIdx : idx === pIdx
                    );

                    return (
                      <React.Fragment key={pIdx}>
                        <p className="text-neutral-900 font-medium leading-relaxed">{paraText}</p>
                        
                        {/* Dynamic In-Article Ad Slot (shows after paragraph N, rendered ABOVE inline image) */}
                        <DynamicAdSlot
                          slot="in_article"
                          matchParagraphIndex={pIdx + 1}
                          className="my-6"
                        />

                        {/* Render all inline images attached after this paragraph */}
                        {matchedInlines.map((img, imgIdx) => (
                          <figure key={`inline-${pIdx}-${imgIdx}`} className="my-6 space-y-2">
                            <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                              <img
                                src={img.imageUrl}
                                alt={img.caption || 'Story Inline Image'}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {img.caption && (
                              <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                                {img.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </React.Fragment>
                    );
                  })}

                  {/* Render any remaining inline images */}
                  {resolvedInlineImages.slice(resolvedParagraphs.length).map((img, extraIdx) => (
                    <figure key={`extra-img-${extraIdx}`} className="my-6 space-y-2">
                      <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200">
                        <img
                          src={img.imageUrl}
                          alt={img.caption || 'Story Inline Image'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {img.caption && (
                        <figcaption className="text-xs text-neutral-500 leading-relaxed italic px-1">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>

                {/* Article Footer Share Toolbar */}
                <div className="border-t border-neutral-200 pt-6 mt-8 flex items-center justify-end">
                  <ShareButton title={title || 'News Story'} />
                </div>
              </article>

              {/* Right Sidebar */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                    <h3 className="text-base font-extrabold text-neutral-950 uppercase tracking-wide">
                      Top Stories Right Now
                    </h3>
                  </div>

                  <div className="space-y-4 divide-y divide-neutral-200">
                    {sidebarStories.map((story, sIdx) => {
                      if (!story) return null;
                      const section = (story.category || 'news').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-') || 'news';
                      return (
                        <Link
                          key={sIdx}
                          href={`/${section}/${story.slug}`}
                          className="group block pt-4 first:pt-0 space-y-2"
                        >
                          <div className="flex gap-3.5 items-start">
                            <div className="w-24 h-16 shrink-0 overflow-hidden bg-neutral-200 border border-neutral-200">
                              <img
                                src={story.imageUrl}
                                alt={story.title}
                                className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                                {story.category}
                              </span>
                              <h4 className="text-xs font-bold text-neutral-950 group-hover:underline line-clamp-2 leading-snug">
                                {story.title}
                              </h4>
                              <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 pt-1 font-medium">
                                <Clock className="w-2.5 h-2.5" />
                                <span>{formatPublishTime(story.publishedAt)}</span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Sidebar Ad Slot */}
                <DynamicAdSlot slot="sidebar" />
              </aside>
            </div>
          </div>
        );
      },
    },

    // ----------------------------------------------------
    // BLOG RECOMMENDATIONS CARD (Bottom Card: 10 News Cards with Load More)
    // ----------------------------------------------------
    BlogRecommendationsCard: {
      fields: {
        heading: { type: 'text', label: 'Section Heading' },
        subheading: { type: 'textarea', label: 'Section Subheading' },
        mode: {
          type: 'custom',
          label: 'Recommendations Mode',
          render: ({ value, onChange }) => {
            const currentVal = value || 'automatic';
            return (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-semibold text-neutral-700">Recommendations Mode</div>
                <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                  {/* Left: Off */}
                  <button
                    type="button"
                    onClick={() => onChange('off')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'off'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Off
                  </button>

                  {/* Right: Automatic */}
                  <button
                    type="button"
                    onClick={() => onChange('automatic')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'automatic'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Automatic
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500 italic pt-0.5">
                  {currentVal === 'automatic'
                    ? '• Automatic: Latest published stories shown first'
                    : '• Off: Select stories manually from dropdowns below'}
                </p>
              </div>
            );
          },
        },
        story1: { type: 'select', label: 'Published Blog 1', options: publishedBlogOptions },
        story2: { type: 'select', label: 'Published Blog 2', options: publishedBlogOptions },
        story3: { type: 'select', label: 'Published Blog 3', options: publishedBlogOptions },
        story4: { type: 'select', label: 'Published Blog 4', options: publishedBlogOptions },
        story5: { type: 'select', label: 'Published Blog 5', options: publishedBlogOptions },
        story6: { type: 'select', label: 'Published Blog 6', options: publishedBlogOptions },
        story7: { type: 'select', label: 'Published Blog 7', options: publishedBlogOptions },
        story8: { type: 'select', label: 'Published Blog 8', options: publishedBlogOptions },
        story9: { type: 'select', label: 'Published Blog 9', options: publishedBlogOptions },
        story10: { type: 'select', label: 'Published Blog 10', options: publishedBlogOptions },
      },
      resolveFields: (data) => {
        const isOff = data.props?.mode === 'off';
        const baseFields: any = {
          heading: { type: 'text', label: 'Section Heading' },
          subheading: { type: 'textarea', label: 'Section Subheading' },
          mode: {
            type: 'custom',
            label: 'Recommendations Mode',
            render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
              const currentVal = value || 'automatic';
              return (
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-neutral-700">Recommendations Mode</div>
                  <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                    {/* Left: Off */}
                    <button
                      type="button"
                      onClick={() => onChange('off')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'off'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Off
                    </button>

                    {/* Right: Automatic */}
                    <button
                      type="button"
                      onClick={() => onChange('automatic')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'automatic'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Automatic
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-500 italic pt-0.5">
                    {currentVal === 'automatic'
                      ? '• Automatic: Latest published stories shown first (dropdowns hidden)'
                      : '• Off: Select stories manually from dropdowns below'}
                  </p>
                </div>
              );
            },
          },
        };

        if (isOff) {
          baseFields.story1 = { type: 'select', label: 'Published Blog 1', options: publishedBlogOptions };
          baseFields.story2 = { type: 'select', label: 'Published Blog 2', options: publishedBlogOptions };
          baseFields.story3 = { type: 'select', label: 'Published Blog 3', options: publishedBlogOptions };
          baseFields.story4 = { type: 'select', label: 'Published Blog 4', options: publishedBlogOptions };
          baseFields.story5 = { type: 'select', label: 'Published Blog 5', options: publishedBlogOptions };
          baseFields.story6 = { type: 'select', label: 'Published Blog 6', options: publishedBlogOptions };
          baseFields.story7 = { type: 'select', label: 'Published Blog 7', options: publishedBlogOptions };
          baseFields.story8 = { type: 'select', label: 'Published Blog 8', options: publishedBlogOptions };
          baseFields.story9 = { type: 'select', label: 'Published Blog 9', options: publishedBlogOptions };
          baseFields.story10 = { type: 'select', label: 'Published Blog 10', options: publishedBlogOptions };
        }

        return baseFields;
      },
      defaultProps: {
        heading: 'More From MyNews',
        subheading: 'Explore in-depth analysis, world events, and special investigations',
        mode: 'automatic',
        story1: ARTICLES_DATA[1].slug,
        story2: ARTICLES_DATA[2].slug,
        story3: ARTICLES_DATA[3].slug,
        story4: ARTICLES_DATA[4].slug,
        story5: ARTICLES_DATA[5].slug,
        story6: ARTICLES_DATA[6].slug,
        story7: ARTICLES_DATA[7].slug,
        story8: ARTICLES_DATA[8].slug,
        story9: ARTICLES_DATA[9].slug,
        story10: ARTICLES_DATA[10].slug,
      },
      render: ({
        heading,
        subheading,
        mode = 'automatic',
        story1,
        story2,
        story3,
        story4,
        story5,
        story6,
        story7,
        story8,
        story9,
        story10,
      }) => {
        let articles: Article[] = [];

        if (mode === 'automatic') {
          // Automatic mode: Sort all published articles by publish time newest first (e.g. 2m, 3h, 6h, 21h, yesterday, dates)
          articles = [...ARTICLES_DATA].sort((a, b) => {
            const timeA = parseRelativeOrIsoTimestamp(a.publishedAt);
            const timeB = parseRelativeOrIsoTimestamp(b.publishedAt);
            return timeB - timeA;
          });
        } else {
          // Off mode: Manually select from dropdowns
          const selectedSlugs = [
            story1, story2, story3, story4, story5,
            story6, story7, story8, story9, story10
          ].filter(Boolean) as string[];

          articles = selectedSlugs.length > 0
            ? selectedSlugs.map((s, idx) => resolveStory(s, idx))
            : ARTICLES_DATA.slice(1, 11);
        }

        return (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-12 border-t-2 border-neutral-900 space-y-8 font-serif text-neutral-900">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
                {heading || 'More From MyNews'}
              </h2>
              {subheading && (
                <p className="text-sm text-neutral-500 mt-1">
                  {subheading}
                </p>
              )}
            </div>

            <RelatedNewsGrid articles={articles} initialCount={10} batchSize={5} />
          </section>
        );
      },
    },

    // ----------------------------------------------------
    // SECTION PAGE BLOCK (World, India, USA, Tech, etc.)
    // ----------------------------------------------------
    SectionPageLayout: {
      fields: {
        categoryName: {
          type: 'custom',
          label: 'Category Name',
          render: ({ value, onChange }) => (
            <PuckCategoryDropdownField value={value as string} onChange={onChange} label="Category Name" />
          ),
        },
        mode: {
          type: 'custom',
          label: 'Story Population Mode',
          render: ({ value, onChange }) => {
            const currentVal = value || 'automatic';
            return (
              <div className="space-y-1.5 pt-1 font-sans">
                <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
                <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                  {/* Left: Off */}
                  <button
                    type="button"
                    onClick={() => onChange('off')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'off'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Off
                  </button>

                  {/* Right: Automatic */}
                  <button
                    type="button"
                    onClick={() => onChange('automatic')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'automatic'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Automatic
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500 italic pt-0.5">
                  {currentVal === 'automatic'
                    ? '• Automatic: Latest stories for this category populated automatically'
                    : '• Off: Manually choose stories for each card from this category'}
                </p>
              </div>
            );
          },
        },
        featuredStory1: { type: 'select', label: 'Card 1: Lead Feature', options: publishedBlogOptions },
        featuredStory2: { type: 'select', label: 'Card 2: Secondary Feature', options: publishedBlogOptions },
        story3: { type: 'select', label: 'Card 3 Story', options: publishedBlogOptions },
        story4: { type: 'select', label: 'Card 4 Story', options: publishedBlogOptions },
        story5: { type: 'select', label: 'Card 5 Story', options: publishedBlogOptions },
        story6: { type: 'select', label: 'Card 6 Story', options: publishedBlogOptions },
      },
      resolveFields: (data) => {
        const isOff = data.props?.mode === 'off';
        const selectedCat = (data.props?.categoryName || 'World').toLowerCase().trim();

        // Filter stories strictly matching the selected category
        const categoryStories = ARTICLES_DATA.filter((a) =>
          a.category.toLowerCase().includes(selectedCat) ||
          selectedCat.includes(a.category.toLowerCase())
        );

        const categoryStoryOptions = categoryStories.length > 0
          ? categoryStories.map((a) => ({
              label: a.title.slice(0, 50) + (a.title.length > 50 ? '...' : ''),
              value: a.slug,
            }))
          : publishedBlogOptions;

        const baseFields: any = {
          categoryName: {
            type: 'custom',
            label: 'Category Name',
            render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => (
              <PuckCategoryDropdownField value={value as string} onChange={onChange} label="Category Name" />
            ),
          },
          mode: {
            type: 'custom',
            label: 'Story Population Mode',
            render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
              const currentVal = value || 'automatic';
              return (
                <div className="space-y-1.5 pt-1 font-sans">
                  <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
                  <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                    {/* Left: Off */}
                    <button
                      type="button"
                      onClick={() => onChange('off')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'off'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Off
                    </button>

                    {/* Right: Automatic */}
                    <button
                      type="button"
                      onClick={() => onChange('automatic')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'automatic'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Automatic
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-500 italic pt-0.5">
                    {currentVal === 'automatic'
                      ? '• Automatic: Latest stories for this category populated automatically'
                      : '• Off: Manually choose stories for each card from this category'}
                  </p>
                </div>
              );
            },
          },
        };

        if (isOff) {
          return {
            ...baseFields,
            featuredStory1: {
              type: 'select',
              label: `Card 1: Lead Feature (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
            featuredStory2: {
              type: 'select',
              label: `Card 2: Secondary Feature (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
            story3: {
              type: 'select',
              label: `Card 3 Story (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
            story4: {
              type: 'select',
              label: `Card 4 Story (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
            story5: {
              type: 'select',
              label: `Card 5 Story (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
            story6: {
              type: 'select',
              label: `Card 6 Story (${data.props?.categoryName || 'World'})`,
              options: categoryStoryOptions,
            },
          };
        }

        return baseFields;
      },
      defaultProps: {
        categoryName: 'World',
        mode: 'automatic',
        sectionTitle: 'World Desk',
        sectionDescription: 'Continuous breaking global diplomacy, economic summits, and international conflict reporting.',
        featuredStory1: ARTICLES_DATA[0].slug,
        featuredStory2: ARTICLES_DATA[1].slug,
        story3: ARTICLES_DATA[2].slug,
        story4: ARTICLES_DATA[3].slug,
        story5: ARTICLES_DATA[4].slug,
        story6: ARTICLES_DATA[5].slug,
      },
      render: ({
        categoryName = 'World',
        mode = 'automatic',
        sectionTitle,
        sectionDescription,
        featuredStory1,
        featuredStory2,
        story3,
        story4,
        story5,
        story6,
      }) => {
        const cat = categoryName || 'World';
        const displayTitle = sectionTitle || `${cat} Desk`;
        const displayDesc = sectionDescription || `Continuous verified reporting, investigations, and field dispatches from the ${cat} Desk.`;

        // Filter stories strictly matching the selected category and sort latest to oldest
        const matchingStories = ARTICLES_DATA
          .filter((a) =>
            a.category.toLowerCase().includes(cat.toLowerCase()) ||
            cat.toLowerCase().includes(a.category.toLowerCase())
          )
          .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

        const pool = matchingStories.length > 0 ? matchingStories : ARTICLES_DATA;

        let s1: Article;
        let s2: Article;
        let restStories: Article[];

        if (mode === 'automatic') {
          // Automatic mode: Latest stories populate cards 1 through 6
          s1 = pool[0] || ARTICLES_DATA[0];
          s2 = pool[1] || ARTICLES_DATA[1];
          restStories = [
            pool[2] || ARTICLES_DATA[2],
            pool[3] || ARTICLES_DATA[3],
            pool[4] || ARTICLES_DATA[4],
            pool[5] || ARTICLES_DATA[5],
          ];
        } else {
          // Off / Manual mode: User-chosen story slugs
          s1 = resolveStory(featuredStory1, 0);
          s2 = resolveStory(featuredStory2, 1);
          restStories = [
            resolveStory(story3, 2),
            resolveStory(story4, 3),
            resolveStory(story5, 4),
            resolveStory(story6, 5),
          ];
        }

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-serif text-neutral-900 space-y-10">
            {/* Section Header */}
            <div className="border-b-2 border-neutral-950 pb-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500 font-sans">
                <Globe className="w-4 h-4" /> Section Coverage
              </div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-neutral-950">{displayTitle}</h1>
              <p className="text-neutral-600 text-base max-w-2xl">{displayDesc}</p>
            </div>

            {/* Top 2 Featured Split Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-neutral-200 pb-10">
              {[s1, s2].map((story, i) => (
                <Link key={i} href={getCardLink(story)} className="group flex flex-col justify-between space-y-3">
                  <div>
                    <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 mb-3">
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[10px] font-bold uppercase px-2 py-0.5">
                        {story.category}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-neutral-950 group-hover:underline leading-tight">
                      {story.title}
                    </h2>
                    <p className="text-neutral-600 text-sm mt-2 line-clamp-2">{story.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium pt-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatPublishTime(story.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* 4 Column Stories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {restStories.map((story, idx) => (
                <Link key={idx} href={getCardLink(story)} className="group flex flex-col justify-between space-y-2">
                  <div>
                    <div className="aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200 mb-2.5">
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-neutral-900 uppercase block mb-1">
                      {story.category}
                    </span>
                    <h3 className="text-sm font-bold text-neutral-950 group-hover:underline line-clamp-2 leading-snug">
                      {story.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatPublishTime(story.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );
      },
    },

    // ----------------------------------------------------
    // AUTHOR PROFILE PAGE BLOCK
    // ----------------------------------------------------
    AuthorPageLayout: {
      fields: {
        authorName: {
          type: 'custom',
          label: 'Select CMS Author',
          render: ({ value, onChange }) => (
            <PuckAuthorDropdownField value={value as string} onChange={onChange} label="Select CMS Author" />
          ),
        },
        mode: {
          type: 'custom',
          label: 'Story Population Mode',
          render: ({ value, onChange }) => {
            const currentVal = value || 'automatic';
            return (
              <div className="space-y-1.5 pt-1 font-sans">
                <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
                <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                  {/* Left: Off */}
                  <button
                    type="button"
                    onClick={() => onChange('off')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'off'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Off
                  </button>

                  {/* Right: Automatic */}
                  <button
                    type="button"
                    onClick={() => onChange('automatic')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                      currentVal === 'automatic'
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                    }`}
                  >
                    Automatic
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500 italic pt-0.5">
                  {currentVal === 'automatic'
                    ? '• Automatic: Latest stories by this author populated automatically'
                    : '• Off: Manually choose stories for each card published by this author'}
                </p>
              </div>
            );
          },
        },
        featuredStory1: { type: 'select', label: 'Story Card 1', options: publishedBlogOptions },
        featuredStory2: { type: 'select', label: 'Story Card 2', options: publishedBlogOptions },
        featuredStory3: { type: 'select', label: 'Story Card 3', options: publishedBlogOptions },
        featuredStory4: { type: 'select', label: 'Story Card 4', options: publishedBlogOptions },
      },
      resolveFields: (data) => {
        const isOff = data.props?.mode === 'off';
        const selectedAuthor = (data.props?.authorName || '').toLowerCase().trim();

        // Filter stories strictly matching the selected author's name
        const authorStories = ARTICLES_DATA.filter((a) =>
          a.authorName.toLowerCase().includes(selectedAuthor) ||
          (selectedAuthor && selectedAuthor.includes(a.authorName.toLowerCase()))
        );

        const authorStoryOptions = authorStories.length > 0
          ? authorStories.map((a) => ({
              label: a.title.slice(0, 50) + (a.title.length > 50 ? '...' : ''),
              value: a.slug,
            }))
          : publishedBlogOptions;

        const baseFields: any = {
          authorName: {
            type: 'custom',
            label: 'Select CMS Author',
            render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => (
              <PuckAuthorDropdownField value={value as string} onChange={onChange} label="Select CMS Author" />
            ),
          },
          mode: {
            type: 'custom',
            label: 'Story Population Mode',
            render: ({ value, onChange }: { value: any; onChange: (val: any) => void }) => {
              const currentVal = value || 'automatic';
              return (
                <div className="space-y-1.5 pt-1 font-sans">
                  <div className="text-xs font-semibold text-neutral-700">Story Population Mode</div>
                  <div className="flex p-1 bg-neutral-200/80 rounded-xl border border-neutral-300/80 gap-1 select-none">
                    {/* Left: Off */}
                    <button
                      type="button"
                      onClick={() => onChange('off')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'off'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Off
                    </button>

                    {/* Right: Automatic */}
                    <button
                      type="button"
                      onClick={() => onChange('automatic')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all text-center cursor-pointer ${
                        currentVal === 'automatic'
                          ? 'bg-neutral-950 text-white shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100/50'
                      }`}
                    >
                      Automatic
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-500 italic pt-0.5">
                    {currentVal === 'automatic'
                      ? '• Automatic: Latest stories by this author populated automatically'
                      : '• Off: Manually choose stories for each card published by this author'}
                  </p>
                </div>
              );
            },
          },
        };

        if (isOff) {
          return {
            ...baseFields,
            featuredStory1: {
              type: 'select',
              label: `Story Card 1 (${data.props?.authorName || 'Author'})`,
              options: authorStoryOptions,
            },
            featuredStory2: {
              type: 'select',
              label: `Story Card 2 (${data.props?.authorName || 'Author'})`,
              options: authorStoryOptions,
            },
            featuredStory3: {
              type: 'select',
              label: `Story Card 3 (${data.props?.authorName || 'Author'})`,
              options: authorStoryOptions,
            },
            featuredStory4: {
              type: 'select',
              label: `Story Card 4 (${data.props?.authorName || 'Author'})`,
              options: authorStoryOptions,
            },
          };
        }

        return baseFields;
      },
      defaultProps: {
        authorName: 'New Author Name',
        mode: 'automatic',
        featuredStory1: ARTICLES_DATA[0].slug,
        featuredStory2: ARTICLES_DATA[1].slug,
        featuredStory3: ARTICLES_DATA[2].slug,
        featuredStory4: ARTICLES_DATA[3].slug,
      },
      render: ({
        authorName = 'New Author Name',
        authorBio,
        authorAvatar,
        mode = 'automatic',
        featuredStory1,
        featuredStory2,
        featuredStory3,
        featuredStory4,
      }) => {
        // Resolve author profile image and biography automatically from CMS author data
        const authorProfile = getAuthorProfile(authorName);
        const resolvedAvatar = authorAvatar || authorProfile.avatar;
        const resolvedBio = authorBio || authorProfile.bio;

        // Filter stories strictly by author and sort latest to oldest
        const authorStories = ARTICLES_DATA
          .filter((a) =>
            a.authorName.toLowerCase().includes(authorName.toLowerCase()) ||
            authorName.toLowerCase().includes(a.authorName.toLowerCase())
          )
          .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

        const pool = authorStories.length > 0 ? authorStories : ARTICLES_DATA;

        let stories: Article[];

        if (mode === 'automatic') {
          stories = [
            pool[0] || ARTICLES_DATA[0],
            pool[1] || ARTICLES_DATA[1],
            pool[2] || ARTICLES_DATA[2],
            pool[3] || ARTICLES_DATA[3],
          ];
        } else {
          stories = [
            resolveStory(featuredStory1, 0),
            resolveStory(featuredStory2, 1),
            resolveStory(featuredStory3, 2),
            resolveStory(featuredStory4, 3),
          ];
        }

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-serif text-neutral-900 space-y-12">
            {/* Author Profile Header Box */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-xs">
              <img
                src={resolvedAvatar}
                alt={authorName}
                className="w-32 h-32 rounded-full object-cover border-2 border-neutral-300 shadow-xs shrink-0"
              />
              <div className="space-y-3 text-center md:text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 font-sans">
                  Author
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-950">{authorName}</h1>
                <p className="text-neutral-600 text-sm sm:text-base leading-relaxed max-w-2xl">{resolvedBio}</p>
              </div>
            </div>

            {/* Stories Authored by this Correspondent */}
            <div className="space-y-6">
              <div className="border-b-2 border-neutral-950 pb-3">
                <h2 className="text-2xl font-bold text-neutral-950">Published Investigations & Stories</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stories.map((story, idx) => (
                  <Link key={idx} href={getCardLink(story)} className="group flex flex-col justify-between space-y-2">
                    <div>
                      <div className="aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200 mb-2.5">
                        <img
                          src={story.imageUrl}
                          alt={story.title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-neutral-900 uppercase block mb-1">
                        {story.category}
                      </span>
                      <h3 className="text-sm font-bold text-neutral-950 group-hover:underline line-clamp-2 leading-snug">
                        {story.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatPublishTime(story.publishedAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      },
    },

    // ----------------------------------------------------
    // CONTACT US FORM PAGE BLOCK
    // ----------------------------------------------------
    ContactPageLayout: {
      fields: {
        title: { type: 'text', label: 'Page Title' },
        subtitle: { type: 'textarea', label: 'Subtitle / Description' },
        email: { type: 'text', label: 'Newsroom Email' },
        phone: { type: 'text', label: 'Newsroom Phone' },
        address: { type: 'text', label: 'Bureau Address' },
        officeHours: { type: 'text', label: 'Desk Office Hours' },
      },
      defaultProps: {
        title: 'Contact the MyNews Bureau',
        subtitle: 'Have a news tip, investigative lead, or general editorial enquiry? Get in touch with our international desk.',
        email: 'newsroom@mynews.org',
        phone: '+1 (555) 019-2834',
        address: '100 Press Pavilion, Fleet Way, NY 10001',
        officeHours: 'Monday – Friday, 24-Hour International Desk Active',
      },
      render: ({
        title,
        subtitle,
        email,
        phone,
        address,
        officeHours,
      }) => (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-serif text-neutral-900 space-y-12">
          {/* Header */}
          <div className="border-b-2 border-neutral-950 pb-6 space-y-2">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-neutral-950">{title}</h1>
            <p className="text-neutral-600 text-base max-w-2xl">{subtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Contact Details Card (5 Cols) */}
            <div className="lg:col-span-5 bg-neutral-950 text-white rounded-2xl p-8 space-y-6 flex flex-col justify-between">
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Bureau Information</h2>
                
                <div className="space-y-4 text-sm font-sans">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Email</div>
                      <div className="font-semibold">{email}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Phone</div>
                      <div className="font-semibold">{phone}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-neutral-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-neutral-400 uppercase tracking-wider font-bold">Address</div>
                      <div className="font-semibold">{address}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-neutral-800 text-xs text-neutral-400 font-sans">
                <strong>Desk Hours:</strong> {officeHours}
              </div>
            </div>

            {/* Interactive Contact Form (7 Cols) */}
            <div className="lg:col-span-7 bg-neutral-50 border border-neutral-200 rounded-2xl p-8 space-y-6 shadow-xs font-sans">
              <h3 className="text-xl font-bold text-neutral-950 font-serif">Send a Secure News Message</h3>

              <form onSubmit={(e) => e.preventDefault()} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Your Name</label>
                    <input type="text" placeholder="Jane Doe" className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Email Address</label>
                    <input type="email" placeholder="jane@example.com" className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Subject / Desk Category</label>
                  <select className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950 cursor-pointer">
                    <option>General Editorial Enquiry</option>
                    <option>Confidential News Tip</option>
                    <option>Press Release & Media Kit</option>
                    <option>Corrections & Clarifications</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Message Content</label>
                  <textarea rows={4} placeholder="Provide story details or information..." className="w-full bg-white border border-neutral-300 rounded-lg px-3.5 py-2 outline-none focus:border-neutral-950"></textarea>
                </div>

                <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs">
                  <Send className="w-4 h-4" /> Submit News Message
                </button>
              </form>
            </div>
          </div>
        </div>
      ),
    },

    // ----------------------------------------------------
    // BLOCK 1 (Hero + 4 Supporting Side Stories)
    // ----------------------------------------------------
    Block1: {
      fields: {
        sectionHeading: { type: 'text', label: 'Section Heading' },
        card1: { type: 'select', label: 'Published Blog (Hero Lead)', options: publishedBlogOptions },
        card2: { type: 'select', label: 'Published Blog (Top Right 1)', options: publishedBlogOptions },
        card3: { type: 'select', label: 'Published Blog (Top Right 2)', options: publishedBlogOptions },
        card4: { type: 'select', label: 'Published Blog (Bottom Right 1)', options: publishedBlogOptions },
        card5: { type: 'select', label: 'Published Blog (Bottom Right 2)', options: publishedBlogOptions },
      },
      defaultProps: {
        sectionHeading: 'Top Stories',
        card1: ARTICLES_DATA[0].slug,
        card2: ARTICLES_DATA[1].slug,
        card3: ARTICLES_DATA[2].slug,
        card4: ARTICLES_DATA[3].slug,
        card5: ARTICLES_DATA[4].slug,
      },
      render: ({ sectionHeading, card1, card2, card3, card4, card5 }) => {
        const c1 = resolveStory(card1, 0);
        const c2 = resolveStory(card2, 1);
        const c3 = resolveStory(card3, 2);
        const c4 = resolveStory(card4, 3);
        const c5 = resolveStory(card5, 4);

        return (
          <section className="my-8 max-w-7xl mx-auto px-4 sm:px-6">
            {sectionHeading && (
              <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
                <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Main Hero Lead Card (Left 7 Cols) */}
              <Link
                href={getCardLink(c1)}
                className="lg:col-span-7 bg-white group cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="relative overflow-hidden aspect-16/9 bg-neutral-100 border border-neutral-200">
                    <img
                      src={c1.imageUrl}
                      alt={c1.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                      {c1.category || 'Lead Story'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-tight group-hover:underline">
                      {c1.title}
                    </h3>
                    <p className="text-neutral-600 text-sm sm:text-base leading-relaxed line-clamp-3">
                      {c1.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 pt-3 border-t border-neutral-100 mt-4">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatPublishTime(c1.publishedAt)}</span>
                  <span>•</span>
                  <span className="text-neutral-900 font-bold">{c1.category}</span>
                </div>
              </Link>

              {/* 4 Supporting Cards in 2x2 Grid (Right 5 Cols) */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[c2, c3, c4, c5].map((card, idx) => (
                  <Link
                    key={idx}
                    href={getCardLink(card)}
                    className="group cursor-pointer flex flex-col justify-between space-y-2 border-b sm:border-b-0 pb-4 sm:pb-0 border-neutral-100"
                  >
                    <div>
                      <div className="relative overflow-hidden aspect-16/10 bg-neutral-100 border border-neutral-200 mb-2.5">
                        <img
                          src={card.imageUrl}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block mb-1">
                        {card.category}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-3">
                        {card.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatPublishTime(card.publishedAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      },
    },

    // ----------------------------------------------------
    // BLOCK 2 (2 Featured + 3 Row Cards)
    // ----------------------------------------------------
    Block2: {
      fields: {
        sectionHeading: { type: 'text', label: 'Section Heading' },
        card1: { type: 'select', label: 'Published Blog (Top Left 1)', options: publishedBlogOptions },
        card2: { type: 'select', label: 'Published Blog (Top Right 2)', options: publishedBlogOptions },
        card3: { type: 'select', label: 'Published Blog (Bottom Row 1)', options: publishedBlogOptions },
        card4: { type: 'select', label: 'Published Blog (Bottom Row 2)', options: publishedBlogOptions },
        card5: { type: 'select', label: 'Published Blog (Bottom Row 3)', options: publishedBlogOptions },
      },
      defaultProps: {
        sectionHeading: 'In Depth & Analysis',
        card1: ARTICLES_DATA[5].slug,
        card2: ARTICLES_DATA[6].slug,
        card3: ARTICLES_DATA[7].slug,
        card4: ARTICLES_DATA[8].slug,
        card5: ARTICLES_DATA[9].slug,
      },
      render: ({ sectionHeading, card1, card2, card3, card4, card5 }) => {
        const c1 = resolveStory(card1, 5);
        const c2 = resolveStory(card2, 6);
        const c3 = resolveStory(card3, 7);
        const c4 = resolveStory(card4, 8);
        const c5 = resolveStory(card5, 9);

        return (
          <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
            {sectionHeading && (
              <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
                <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
              </div>
            )}

            {/* Row 1: 2 Big Highlight Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-neutral-200">
              {[c1, c2].map((card, i) => (
                <Link
                  key={i}
                  href={getCardLink(card)}
                  className="group cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative overflow-hidden aspect-16/9 bg-neutral-100 border border-neutral-200 mb-4">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <span className="absolute bottom-3 left-3 bg-white/95 text-neutral-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow-xs">
                        {card.category}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-neutral-950 leading-tight group-hover:underline mb-2">
                      {card.title}
                    </h3>
                    <p className="text-neutral-600 text-sm leading-relaxed line-clamp-2 mb-3">
                      {card.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatPublishTime(card.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Row 2: 3 Supporting Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[c3, c4, c5].map((card, idx) => (
                <Link
                  key={idx}
                  href={getCardLink(card)}
                  className="group cursor-pointer flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="relative overflow-hidden aspect-16/10 bg-neutral-100 border border-neutral-200 mb-3">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block mb-1">
                      {card.category}
                    </span>
                    <h4 className="text-base font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                      {card.title}
                    </h4>
                    <p className="text-neutral-600 text-xs mt-1 leading-relaxed line-clamp-2">
                      {card.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-2">
                    <Clock className="w-3 h-3" />
                    <span>{formatPublishTime(card.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      },
    },

    // ----------------------------------------------------
    // BLOCK 3 (5-Column Editorial Row Grid)
    // ----------------------------------------------------
    Block3: {
      fields: {
        sectionHeading: { type: 'text', label: 'Section Heading' },
        card1: { type: 'select', label: 'Published Blog (Column 1)', options: publishedBlogOptions },
        card2: { type: 'select', label: 'Published Blog (Column 2)', options: publishedBlogOptions },
        card3: { type: 'select', label: 'Published Blog (Column 3)', options: publishedBlogOptions },
        card4: { type: 'select', label: 'Published Blog (Column 4)', options: publishedBlogOptions },
        card5: { type: 'select', label: 'Published Blog (Column 5)', options: publishedBlogOptions },
      },
      defaultProps: {
        sectionHeading: 'World & Business Pulse',
        card1: ARTICLES_DATA[10].slug,
        card2: ARTICLES_DATA[11].slug,
        card3: ARTICLES_DATA[12].slug,
        card4: ARTICLES_DATA[13].slug,
        card5: ARTICLES_DATA[14].slug,
      },
      render: ({ sectionHeading, card1, card2, card3, card4, card5 }) => {
        const cards = [
          resolveStory(card1, 10),
          resolveStory(card2, 11),
          resolveStory(card3, 12),
          resolveStory(card4, 13),
          resolveStory(card5, 14),
        ];

        return (
          <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
            {sectionHeading && (
              <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
                <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 divide-y sm:divide-y-0 divide-neutral-100">
              {cards.map((card, idx) => (
                <Link
                  key={idx}
                  href={getCardLink(card)}
                  className="group cursor-pointer flex flex-col justify-between pt-4 sm:pt-0"
                >
                  <div>
                    <div className="relative overflow-hidden aspect-4/3 bg-neutral-100 border border-neutral-200 mb-3">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider block mb-1">
                      {card.category}
                    </span>
                    <h4 className="text-sm font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-3 mb-1">
                      {card.title}
                    </h4>
                    <p className="text-neutral-500 text-xs leading-relaxed line-clamp-2">
                      {card.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-3 mt-auto">
                    <Clock className="w-3 h-3" />
                    <span>{formatPublishTime(card.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      },
    },

    // ----------------------------------------------------
    // BLOCK 4 (1 Major Showcase + 4 Horizontal List Stories)
    // ----------------------------------------------------
    Block4: {
      fields: {
        sectionHeading: { type: 'text', label: 'Section Heading' },
        card1: { type: 'select', label: 'Published Blog (Left Showcase)', options: publishedBlogOptions },
        card2: { type: 'select', label: 'Published Blog (List Story 1)', options: publishedBlogOptions },
        card3: { type: 'select', label: 'Published Blog (List Story 2)', options: publishedBlogOptions },
        card4: { type: 'select', label: 'Published Blog (List Story 3)', options: publishedBlogOptions },
        card5: { type: 'select', label: 'Published Blog (List Story 4)', options: publishedBlogOptions },
      },
      defaultProps: {
        sectionHeading: 'Special Reports & Features',
        card1: ARTICLES_DATA[15].slug,
        card2: ARTICLES_DATA[16].slug,
        card3: ARTICLES_DATA[17].slug,
        card4: ARTICLES_DATA[18].slug,
        card5: ARTICLES_DATA[19].slug,
      },
      render: ({ sectionHeading, card1, card2, card3, card4, card5 }) => {
        const c1 = resolveStory(card1, 15);
        const listCards = [
          resolveStory(card2, 16),
          resolveStory(card3, 17),
          resolveStory(card4, 18),
          resolveStory(card5, 19),
        ];

        return (
          <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
            {sectionHeading && (
              <div className="flex items-center gap-3 border-b-2 border-neutral-900 pb-2 mb-6">
                <h2 className="text-xl font-black tracking-tight uppercase text-neutral-950">{sectionHeading}</h2>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Big Showcase Card (5 Cols) */}
              <Link
                href={getCardLink(c1)}
                className="lg:col-span-5 bg-neutral-950 text-white rounded-xl p-6 sm:p-7 flex flex-col justify-between group cursor-pointer shadow-xs"
              >
                <div className="space-y-4">
                  <span className="inline-block bg-white text-neutral-950 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded">
                    {c1.category || 'Spotlight'}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white group-hover:text-neutral-200">
                    {c1.title}
                  </h3>
                  <div className="relative overflow-hidden aspect-16/9 bg-neutral-900 border border-neutral-800 my-4">
                    <img
                      src={c1.imageUrl}
                      alt={c1.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                  </div>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    {c1.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 pt-4 border-t border-neutral-800 mt-4">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatPublishTime(c1.publishedAt)}</span>
                </div>
              </Link>

              {/* Right 4 Horizontal Stacked List Cards (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-neutral-200">
                {listCards.map((card, idx) => (
                  <Link
                    key={idx}
                    href={getCardLink(card)}
                    className="py-4 first:pt-0 last:pb-0 group cursor-pointer flex gap-4 sm:gap-6 items-center"
                  >
                    <div className="w-28 sm:w-40 shrink-0 aspect-16/10 overflow-hidden bg-neutral-100 border border-neutral-200">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wide block">
                        {card.category}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-neutral-950 leading-snug group-hover:underline line-clamp-2">
                        {card.title}
                      </h4>
                      <p className="text-neutral-600 text-xs line-clamp-1 hidden sm:block">
                        {card.description}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium pt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{formatPublishTime(card.publishedAt)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      },
    },

    // ----------------------------------------------------
    // BLOCK 5 (Must Read Highlights)
    // ----------------------------------------------------
    Block5: {
      fields: {
        sectionHeading: { type: 'text', label: 'Section Heading' },
        card1: { type: 'select', label: 'Published Blog (Feature 1)', options: publishedBlogOptions },
        card2: { type: 'select', label: 'Published Blog (Feature 2)', options: publishedBlogOptions },
        card3: { type: 'select', label: 'Published Blog (Feature 3)', options: publishedBlogOptions },
        card4: { type: 'select', label: 'Published Blog (Feature 4)', options: publishedBlogOptions },
        card5: { type: 'select', label: 'Published Blog (Feature 5)', options: publishedBlogOptions },
      },
      defaultProps: {
        sectionHeading: 'Must Watch',
        card1: ARTICLES_DATA[1].slug,
        card2: ARTICLES_DATA[2].slug,
        card3: ARTICLES_DATA[0].slug,
        card4: ARTICLES_DATA[9].slug,
        card5: ARTICLES_DATA[7].slug,
      },
      render: ({ sectionHeading, card1, card2, card3, card4, card5 }) => {
        const cards = [
          resolveStory(card1, 1),
          resolveStory(card2, 2),
          resolveStory(card3, 0),
          resolveStory(card4, 9),
          resolveStory(card5, 7),
        ];

        return (
          <section className="my-12 max-w-7xl mx-auto px-4 sm:px-6">
            <div className="bg-neutral-950 text-white rounded-2xl p-6 sm:p-8">
              {sectionHeading && (
                <div className="flex items-center gap-3 border-b border-neutral-800 pb-3 mb-6">
                  <Sparkles className="w-4 h-4 text-white" />
                  <h2 className="text-lg sm:text-xl font-black tracking-tight uppercase text-white">{sectionHeading}</h2>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {cards.map((card, idx) => (
                  <Link
                    key={idx}
                    href={getCardLink(card)}
                    className="group cursor-pointer flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="relative overflow-hidden aspect-16/10 bg-neutral-900 border border-neutral-800 mb-3 rounded-lg">
                        <img
                          src={card.imageUrl}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                        />
                      </div>

                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                        {card.category}
                      </span>
                      <h4 className="text-sm font-bold text-white leading-snug group-hover:text-neutral-300 line-clamp-3">
                        {card.title}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-neutral-400 font-medium pt-1">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        <span>{formatPublishTime(card.publishedAt)}</span>
                      </div>
                      {card.readTime && (
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-neutral-400" />
                          <span>{card.readTime}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      },
    },
  },
};
