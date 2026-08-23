'use client';

import React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';

export interface FooterCardProps {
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
}

export const FooterCardBlock = {
  fields: {
    brandName: { type: 'text' as const, label: 'Brand Name' },
    description: { type: 'textarea' as const, label: 'Mission / About Text' },
    newsletterTitle: { type: 'text' as const, label: 'Newsletter Title' },
    newsletterSubtitle: { type: 'text' as const, label: 'Newsletter Subtitle' },
    copyrightText: { type: 'text' as const, label: 'Copyright Notice' },
    col1Title: { type: 'text' as const, label: 'Column 1 Heading' },
    col1Link1: { type: 'text' as const, label: 'Col 1 Link 1' },
    col1Link2: { type: 'text' as const, label: 'Col 1 Link 2' },
    col1Link3: { type: 'text' as const, label: 'Col 1 Link 3' },
    col2Title: { type: 'text' as const, label: 'Column 2 Heading' },
    col2Link1: { type: 'text' as const, label: 'Col 2 Link 1' },
    col2Link2: { type: 'text' as const, label: 'Col 2 Link 2' },
    col2Link3: { type: 'text' as const, label: 'Col 2 Link 3' },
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
  }: FooterCardProps) => (
    <footer className="w-full bg-neutral-950 text-white font-serif mt-16 pt-14 pb-10 border-t-4 border-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Newsletter Row */}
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
            <p className="text-neutral-400 text-xs leading-relaxed max-w-sm">{description}</p>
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
};
