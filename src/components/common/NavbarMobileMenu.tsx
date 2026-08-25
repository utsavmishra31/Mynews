'use client';

import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';
import NavbarSearch from './NavbarSearch';

interface NavItem {
  label: string;
  href: string;
}

interface NavbarMobileMenuProps {
  navItems: NavItem[];
  brandName?: string;
}

export default function NavbarMobileMenu({ navItems, brandName = 'MyNews' }: NavbarMobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Mobile-Only Header Controls (Left of Brand Logo) */}
      <div className="flex sm:hidden items-center gap-1">
        {/* Hamburger / Half Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="p-1.5 -ml-1.5 rounded-xl text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5 text-neutral-900" strokeWidth={2.5} />
        </button>

        {/* Search Icon on Mobile Left */}
        <NavbarSearch iconOnly={true} />
      </div>

      {/* Mobile Menu Backdrop & Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex sm:hidden font-sans">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-neutral-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl z-10 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/80">
              <div className="font-serif text-xl font-black text-neutral-950">
                {brandName}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-neutral-600 hover:text-neutral-950 hover:bg-neutral-200 transition-colors cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Clean Category Links (No icons or emojis) */}
            <div className="p-4 space-y-1 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 px-3 py-1.5">
                Editorial Sections
              </div>
              {navItems.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold text-neutral-800 hover:text-neutral-950 hover:bg-neutral-100 transition-colors group"
                >
                  <span className="tracking-tight">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-700 group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>

            {/* Drawer Actions: Sign In */}
            <div className="p-4 border-t border-neutral-100 bg-neutral-50/50">
              <Link
                href="/signin"
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-100 text-sm font-bold text-neutral-900 shadow-2xs transition-colors"
              >
                <User className="w-4 h-4 text-neutral-700" />
                <span>Sign In to MyNews</span>
              </Link>
            </div>

            {/* Footer info in Drawer */}
            <div className="p-4 border-t border-neutral-200 bg-neutral-50 text-[11px] text-neutral-500 space-y-1">
              <p className="font-semibold text-neutral-800">MyNews Digital Network</p>
              <p>© 2026 Verified Global Reporting</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
