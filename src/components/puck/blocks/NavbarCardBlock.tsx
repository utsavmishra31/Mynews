'use client';

import React from 'react';
import Link from 'next/link';
import DynamicAdSlot from '@/components/common/DynamicAdSlot';
import NavbarSearch from '@/components/common/NavbarSearch';
import NavbarMobileMenu from '@/components/common/NavbarMobileMenu';
import { getNavHref } from '../fields/PuckFields';

export interface NavbarCardProps {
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
}

export const NavbarCardBlock = {
  fields: {
    brandName: { type: 'text' as const, label: 'Brand Name' },
    tagline: { type: 'text' as const, label: 'Top Tagline / Edition' },
    breakingTicker: { type: 'text' as const, label: 'Breaking News Ticker' },
    navItem1: { type: 'text' as const, label: 'Menu Item 1' },
    navItem2: { type: 'text' as const, label: 'Menu Item 2' },
    navItem3: { type: 'text' as const, label: 'Menu Item 3' },
    navItem4: { type: 'text' as const, label: 'Menu Item 4' },
    navItem5: { type: 'text' as const, label: 'Menu Item 5' },
    navItem6: { type: 'text' as const, label: 'Menu Item 6' },
    actionButtonText: { type: 'text' as const, label: 'CTA Button Text' },
    actionButtonHref: { type: 'text' as const, label: 'CTA Button Link' },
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
  }: NavbarCardProps) => (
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
            <div className="hidden sm:flex items-center shrink-0 py-1.5">
              <NavbarSearch iconOnly={true} />
            </div>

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

            <div className="w-8 shrink-0 hidden sm:block" />
          </div>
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
  ),
};
