'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Menu, X, User } from 'lucide-react';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import NavbarSearch from '@/components/common/NavbarSearch';
import NavbarMobileMenu from '@/components/common/NavbarMobileMenu';
import { getNavHref, PuckNavbarSectionPositionsField } from '../fields/PuckFields';
import { ARTICLES_DATA } from '@/lib/articlesData';

export interface NavbarCardProps {
  brandName?: string;
  tagline?: string;
  breakingTicker?: string;
  actionButtonText?: string;
  actionButtonHref?: string;
  sectionPositions?: Record<string, number>;
  // Backwards compatibility legacy props
  navItem1?: string;
  navItem2?: string;
  navItem3?: string;
  navItem4?: string;
  navItem5?: string;
  navItem6?: string;
}

const NavbarCardComponent = ({
  brandName = 'MyNews',
  tagline = 'Global Digital Edition • Live Updates 24/7',
  breakingTicker = 'BREAKING: International delegates conclude clean energy accords in Geneva',
  sectionPositions,
  navItem1,
  navItem2,
  navItem3,
  navItem4,
  navItem5,
  navItem6,
  actionButtonText = 'Subscribe',
  actionButtonHref = '#subscribe',
}: NavbarCardProps) => {
  // 1. Initial synchronous published categories from seed section pages
  const [publishedSections, setPublishedSections] = useState<string[]>([
    'Home',
    'World',
    'Science',
    'Business',
  ]);

  // 2. Fetch live section pages that are published in Puck AND have published blogs
  useEffect(() => {
    async function loadPublishedSections() {
      if (typeof window === 'undefined') return;
      try {
        const origin = window.location?.origin?.startsWith('http') ? window.location.origin : '';
        if (!origin) return;
        const res = await fetch(`${origin}/api/puck?list=published-sections`);
        const data = await res.json();
        if (data.status === 'success' && Array.isArray(data.sections) && data.sections.length > 0) {
          setPublishedSections(data.sections);
        }
      } catch (err) {
        console.warn('Navbar: failed to load live published sections:', err);
      }
    }
    loadPublishedSections();
  }, []);

  // 3. Compute dynamic ordered nav items based on position choice
  const navItems = useMemo(() => {
    const defaultPositions: Record<string, number> = {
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

    // If legacy props are passed and sectionPositions is empty, provide fallback
    if (!sectionPositions && (navItem1 || navItem2 || navItem3)) {
      const legacyList = [navItem1, navItem2, navItem3, navItem4, navItem5, navItem6].filter(Boolean) as string[];
      if (legacyList.length > 0) {
        return legacyList.map((item) => ({
          label: item,
          href: getNavHref(item),
        }));
      }
    }

    const positions = sectionPositions || defaultPositions;

    // Filter and map available published sections with assigned positions
    const items = publishedSections
      .map((name, index) => {
        let pos = positions[name];
        if (typeof pos !== 'number') {
          pos = defaultPositions[name] ?? (index + 2);
        }
        return {
          label: name,
          href: getNavHref(name),
          pos,
        };
      })
      .filter((item) => item.pos > 0); // Exclude hidden items (pos <= 0)

    // Sort ascending by position: Home is always first (pos 1), then 2, 3, 4, etc.
    items.sort((a, b) => {
      if (a.label === 'Home') return -1;
      if (b.label === 'Home') return 1;
      return a.pos - b.pos;
    });

    return items;
  }, [publishedSections, sectionPositions, navItem1, navItem2, navItem3, navItem4, navItem5, navItem6]);

  const [isExpanded, setIsExpanded] = useState(false);

  // Home + up to 5 sections visible in the main strip
  const primaryLimit = 6;
  const visibleItems = navItems.slice(0, primaryLimit);
  const remainingItems = navItems.slice(primaryLimit);
  const hasMoreItems = remainingItems.length > 0;

  return (
    <>
      {/* Top Leaderboard Ad Slot (Above Navbar) */}
      <div className="w-full bg-white font-serif">
        <DynamicAdSlot
          slot="leaderboard"
          positionFilter="above_navbar"
          className="max-w-7xl mx-auto px-4 sm:px-8 py-2"
        />
      </div>

      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-neutral-200 shadow-xs font-serif">
        {/* Top Sub-Bar with Edition & Live Ticker */}
        <div className="bg-neutral-950 text-white text-xs px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-3 font-sans">
          <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse shrink-0" />
            <span className="font-bold uppercase tracking-wider text-[10px] bg-red-600 px-1.5 py-0.5 rounded text-white shrink-0">
              Live
            </span>
            <span className="text-neutral-300 text-xs truncate">{breakingTicker}</span>
          </div>
          <div className="text-neutral-400 text-[11px] hidden md:block">{tagline}</div>
        </div>

        {/* Main Brand & Action Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 relative">
          {/* Mobile View: Hamburger Menu */}
          <div className="flex sm:hidden items-center shrink-0">
            <NavbarMobileMenu
              brandName={brandName}
              navItems={navItems}
            />
          </div>

          {/* Desktop Left Spacer */}
          <div className="hidden sm:block min-w-[120px]" />

          {/* Middle Centered Brand Logo */}
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <Link
              href="/"
              className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-950 hover:opacity-90"
            >
              {brandName}
            </Link>
          </div>

          {/* Right Action Tools (Sign In + Subscribe Button) */}
          <div className="flex items-center gap-2 sm:gap-3 font-sans min-w-[70px] sm:min-w-[140px] justify-end">
            <Link
              href="/signin"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-[11px] sm:text-xs font-bold transition-colors shrink-0 shadow-2xs"
            >
              <User className="w-3.5 h-3.5 text-neutral-700" />
              <span>Sign In</span>
            </Link>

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
            <div className="hidden sm:flex items-center shrink-0 py-1.5">
              <NavbarSearch iconOnly={true} />
            </div>

            <div className="flex-1 flex items-center justify-center gap-5 sm:gap-7 text-xs sm:text-sm font-semibold py-2 whitespace-nowrap overflow-x-auto">
              {visibleItems.map((item, idx) => {
                return (
                  <Link
                    key={idx}
                    href={item.href}
                    className={`hover:text-neutral-950 transition-colors ${
                      idx === 0 ? 'text-neutral-950 font-bold border-b-2 border-neutral-950 pb-0.5' : 'text-neutral-600'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Hamburger / Close toggle button if there are more than 5 sections after Home */}
              {hasMoreItems && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className={`p-1.5 rounded-md transition-all cursor-pointer select-none flex items-center justify-center shrink-0 ${
                    isExpanded
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-700 hover:text-neutral-950 hover:bg-neutral-200/80'
                  }`}
                  title={isExpanded ? 'Close menu' : 'More sections'}
                  aria-label={isExpanded ? 'Close menu' : 'More sections'}
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <Menu className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            <div className="w-8 shrink-0 hidden sm:block" />
          </div>

          {/* Stretched Navbar Drawer for Remaining Published Sections */}
          {hasMoreItems && isExpanded && (
            <div className="border-t border-neutral-200 bg-white/95 backdrop-blur-xs shadow-md animate-in slide-in-from-top-2 duration-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 sm:py-4">
                <div className="flex items-center justify-end pb-1 mb-2">
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer font-sans"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Close Menu</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 py-1">
                  {remainingItems.map((item, idx) => (
                    <Link
                      key={idx}
                      href={item.href}
                      onClick={() => setIsExpanded(false)}
                      className="px-3.5 py-1.5 sm:py-2 rounded-lg bg-neutral-100 hover:bg-neutral-950 hover:text-white border border-neutral-200/80 text-xs sm:text-sm font-semibold text-neutral-800 transition-all duration-150 shadow-2xs"
                    >
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Sub Leaderboard Ad Slot (Below Navbar) */}
      <div className="w-full bg-white font-serif">
        <DynamicAdSlot
          slot="leaderboard"
          positionFilter="below_navbar"
          className="max-w-7xl mx-auto px-4 sm:px-8 py-2"
        />
      </div>
    </>
  );
};

export const NavbarCardBlock = {
  fields: {
    brandName: { type: 'text' as const, label: 'Brand Name' },
    tagline: { type: 'text' as const, label: 'Top Tagline / Edition' },
    breakingTicker: { type: 'text' as const, label: 'Breaking News Ticker' },
    actionButtonText: { type: 'text' as const, label: 'CTA Button Text' },
    actionButtonHref: { type: 'text' as const, label: 'CTA Button Link' },
    sectionPositions: {
      type: 'custom' as const,
      label: 'Published Sections & Navbar Order',
      render: ({ value, onChange }: { value: any; onChange: (v: any) => void }) => (
        <PuckNavbarSectionPositionsField value={value} onChange={onChange} />
      ),
    },
  },
  defaultProps: {
    brandName: 'MyNews',
    tagline: 'Global Digital Edition • Live Updates 24/7',
    breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
    sectionPositions: {
      'Home': 1,
      'World': 2,
      'India': 3,
      'USA': 4,
      'Science & Tech': 5,
      'Business': 6,
      'Politics': 7,
      'Climate': 8,
    },
    actionButtonText: 'Subscribe',
    actionButtonHref: '#subscribe',
  },
  render: (props: NavbarCardProps) => <NavbarCardComponent {...props} />,
};

