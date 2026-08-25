'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { AdCampaignItem, CmsSettingsRecord } from '@/lib/db/types';

interface DynamicAdSlotProps {
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  positionFilter?: 'above_navbar' | 'below_navbar';
  campaignData?: AdCampaignItem | null;
  matchParagraphIndex?: number;
  className?: string;
}

export function isAdEligiblePath(path?: string | null): boolean {
  if (!path) return true;
  const clean = path.toLowerCase().trim();
  // Never show ads on Contact Us or internal CMS/admin routes
  if (
    clean.startsWith('/contact') ||
    clean.startsWith('/dashboard') ||
    clean.startsWith('/campaigns') ||
    clean.startsWith('/admin') ||
    clean.startsWith('/live')
  ) {
    return false;
  }
  return true;
}

export default function DynamicAdSlot({
  slot,
  positionFilter,
  campaignData,
  matchParagraphIndex,
  className = '',
}: DynamicAdSlotProps) {
  let currentPath = '';
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    currentPath = usePathname() || '';
  } catch {
    if (typeof window !== 'undefined') {
      currentPath = window.location.pathname || '';
    }
  }

  const [activeCampaign, setActiveCampaign] = useState<AdCampaignItem | null | undefined>(campaignData);
  const [loading, setLoading] = useState<boolean>(campaignData === undefined);
  const adContainerRef = useRef<HTMLDivElement>(null);
  const impressionLoggedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isAdEligiblePath(currentPath)) {
      setActiveCampaign(null);
      setLoading(false);
      return;
    }

    if (campaignData !== undefined) {
      setActiveCampaign(campaignData);
      setLoading(false);
      return;
    }

    async function loadSlot() {
      try {
        if (typeof window === 'undefined') return;
        const res = await fetch('/api/settings');
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === 'success' && data.settings) {
          const settings = data.settings as CmsSettingsRecord;
          const matched = (settings.campaigns || []).find((c) => {
            if (c.slot !== slot || c.status !== 'active') return false;
            if (slot === 'leaderboard' && positionFilter) {
              const pos = c.leaderboardPosition || 'above_navbar';
              return pos === positionFilter;
            }
            return true;
          });
          setActiveCampaign(matched || null);
        }
      } catch {
        setActiveCampaign(null);
      } finally {
        setLoading(false);
      }
    }

    loadSlot();
  }, [slot, positionFilter, campaignData, currentPath]);

  // IAB Standard Viewable Impression Tracking: 50% pixels in viewport for 1s continuous
  useEffect(() => {
    if (!activeCampaign?.id || impressionLoggedRef.current || typeof window === 'undefined') return;

    let viewTimer: NodeJS.Timeout | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            if (!viewTimer && !impressionLoggedRef.current) {
              viewTimer = setTimeout(() => {
                if (!impressionLoggedRef.current) {
                  impressionLoggedRef.current = true;
                  try {
                    const beacon = {
                      slug: `ad-${activeCampaign.id}`,
                      adCampaignId: activeCampaign.id,
                      adImpressions: 1,
                      timeSpentSeconds: 1,
                      maxScrollPercentage: 100,
                    };
                    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
                      navigator.sendBeacon(
                        '/api/analytics/track',
                        new Blob([JSON.stringify(beacon)], { type: 'application/json' })
                      );
                    }
                  } catch {}
                }
              }, 1000);
            }
          } else {
            if (viewTimer) {
              clearTimeout(viewTimer);
              viewTimer = null;
            }
          }
        });
      },
      { threshold: [0.5] }
    );

    const el = adContainerRef.current;
    if (el) {
      observer.observe(el);
    }

    return () => {
      if (viewTimer) clearTimeout(viewTimer);
      if (el) observer.unobserve(el);
      observer.disconnect();
    };
  }, [activeCampaign?.id]);

  // If path is not eligible for ads, render nothing
  if (!isAdEligiblePath(currentPath)) {
    return null;
  }

  // If loading or no active campaign, render nothing cleanly (zero layout shift)
  if (loading || !activeCampaign || activeCampaign.status !== 'active') {
    return null;
  }

  // Flight Schedule Evaluation
  const now = Date.now();
  if (activeCampaign.startDate) {
    const start = new Date(activeCampaign.startDate).getTime();
    if (!isNaN(start) && start > now + 60000) {
      return null; // Scheduled for future
    }
  }
  if (activeCampaign.endDate) {
    const end = new Date(activeCampaign.endDate).getTime();
    if (!isNaN(end) && now > end) {
      return null; // Expired past end time
    }
  }

  // If position filter specified for leaderboard, verify match
  if (slot === 'leaderboard' && positionFilter) {
    const pos = activeCampaign.leaderboardPosition || 'above_navbar';
    if (pos !== positionFilter) {
      return null;
    }
  }

  // If this is an in_article slot and a paragraph number was requested, verify match
  if (slot === 'in_article' && matchParagraphIndex !== undefined) {
    const targetIdx = activeCampaign.paragraphIndex || 2;
    if (targetIdx !== matchParagraphIndex) {
      return null;
    }
  }

  const desktopImg = activeCampaign.imageUrl || activeCampaign.mobileImageUrl;
  const mobileImg = activeCampaign.mobileImageUrl || activeCampaign.imageUrl;

  const desktopCode = activeCampaign.htmlCode || activeCampaign.mobileHtmlCode;
  const mobileCode = activeCampaign.mobileHtmlCode || activeCampaign.htmlCode;

  const hasImage = activeCampaign.type === 'image' && (desktopImg || mobileImg);
  const hasCode = activeCampaign.type === 'code' && (desktopCode || mobileCode);

  if (!hasImage && !hasCode) {
    return null;
  }

  const is16by9 = activeCampaign.sizeFormat === '16:9' || (activeCampaign.customWidth === 800 && activeCampaign.customHeight === 450);
  const isMobile16by9 = activeCampaign.mobileSizeFormat === '16:9' || (!activeCampaign.mobileSizeFormat && is16by9 && activeCampaign.slot === 'in_article');
  const customW = activeCampaign.customWidth || (activeCampaign.slot === 'sidebar' ? 300 : activeCampaign.sizeFormat === '300x250' ? 300 : is16by9 ? 800 : 728);
  const customH = activeCampaign.customHeight || (activeCampaign.slot === 'sidebar' ? 250 : activeCampaign.sizeFormat === '300x250' ? 250 : is16by9 ? 450 : 90);

  return (
    <div ref={adContainerRef} className={`space-y-1.5 font-sans ${className}`}>
      {/* Editorial Sponsor Tag (Centered) */}
      <div className="flex items-center justify-center text-[10px] uppercase font-bold tracking-wider text-neutral-400 text-center px-1">
        <span>Advertisement</span>
      </div>

      {/* Direct Image Ad - Responsive Desktop & Mobile */}
      {hasImage && (
        <div className="relative group overflow-hidden">
          <a
            href={activeCampaign.linkUrl || '#'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => {
              try {
                const beacon = {
                  slug: `ad-${activeCampaign.id}`,
                  title: activeCampaign.name,
                  adClicks: 1,
                  adImpressions: 1,
                  timeSpentSeconds: 1,
                  maxScrollPercentage: 100,
                };
                if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
                  navigator.sendBeacon('/api/analytics/track', new Blob([JSON.stringify(beacon)], { type: 'application/json' }));
                }
              } catch {}
            }}
            className="block relative w-full overflow-hidden text-center"
          >
            {/* Desktop Banner with dynamic custom dimensions (728x90, 300x250, 16:9 or custom) */}
            {desktopImg && (
              <div
                className={`hidden sm:flex items-center justify-center mx-auto ${
                  is16by9 ? 'w-full aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200' : ''
                }`}
                style={{
                  maxWidth: is16by9 ? (activeCampaign.customWidth ? `${activeCampaign.customWidth}px` : '100%') : `${customW}px`,
                  maxHeight: is16by9 ? (activeCampaign.customHeight ? `${activeCampaign.customHeight}px` : 'none') : `${customH}px`,
                }}
              >
                <img
                  src={desktopImg}
                  alt={activeCampaign.name}
                  style={is16by9 ? undefined : { maxHeight: `${customH}px` }}
                  className={`w-full ${
                    is16by9 ? 'h-full object-cover' : 'h-auto object-contain'
                  } transition-transform duration-300 group-hover:scale-[1.01]`}
                />
              </div>
            )}

            {/* Mobile Banner: 16:9 Aspect Ratio (Same as inline news image) OR 300x250 standard rectangle */}
            {mobileImg && (
              isMobile16by9 ? (
                <div className="w-full aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 block sm:hidden max-w-full mx-auto">
                  <img
                    src={mobileImg}
                    alt={activeCampaign.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              ) : (
                <img
                  src={mobileImg}
                  alt={activeCampaign.name}
                  className="w-full max-w-[320px] mx-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] block sm:hidden aspect-[6/5] max-h-64"
                />
              )
            )}

            <div className="absolute top-2 right-2 p-1 bg-neutral-950/70 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
              <ExternalLink className="w-3 h-3" />
            </div>
          </a>
        </div>
      )}

      {/* HTML / AdSense Script Code Embed - Responsive Desktop & Mobile */}
      {hasCode && (
        <div className="bg-transparent overflow-hidden text-center p-2">
          {desktopCode && (
            <div
              className="hidden sm:block"
              dangerouslySetInnerHTML={{ __html: desktopCode }}
            />
          )}
          {mobileCode && (
            <div
              className="block sm:hidden"
              dangerouslySetInnerHTML={{ __html: mobileCode }}
            />
          )}
        </div>
      )}
    </div>
  );
}
