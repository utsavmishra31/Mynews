'use client';

import { useEffect, useRef, useCallback } from 'react';

export interface UseNewsAnalyticsOptions {
  slug: string;
  title?: string;
  category?: string;
  authorName?: string;
}

export function useNewsAnalytics({
  slug,
  title,
  category,
  authorName,
}: UseNewsAnalyticsOptions) {
  const activeTimeRef = useRef<number>(0);
  const lastActiveTimestampRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const isVisibleRef = useRef<boolean>(true);
  const isSentRef = useRef<boolean>(false);
  const socialSharesRef = useRef<{
    whatsapp: number;
    facebook: number;
    twitter: number;
    email: number;
    copyLink: number;
  }>({
    whatsapp: 0,
    facebook: 0,
    twitter: 0,
    email: 0,
    copyLink: 0,
  });
  const adClicksRef = useRef<number>(0);
  const adImpressionsRef = useRef<number>(0);

  // Send single consolidated telemetry beacon
  const sendBeaconPayload = useCallback(() => {
    if (isSentRef.current || !slug) return;

    // Flush remaining active time
    if (isVisibleRef.current) {
      const now = Date.now();
      const elapsed = Math.round((now - lastActiveTimestampRef.current) / 1000);
      if (elapsed > 0 && elapsed < 3600) {
        activeTimeRef.current += elapsed;
      }
    }

    const payload = {
      slug,
      title,
      category,
      authorName,
      timeSpentSeconds: activeTimeRef.current,
      maxScrollPercentage: maxScrollRef.current,
      socialShares: socialSharesRef.current,
      adClicks: adClicksRef.current,
      adImpressions: adImpressionsRef.current,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
    };

    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon('/api/analytics/track', blob);
    } else {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    }

    isSentRef.current = true;
  }, [slug, title, category, authorName]);

  // Track Social Shares
  const trackShare = useCallback((platform: 'whatsapp' | 'facebook' | 'twitter' | 'email' | 'copyLink') => {
    if (socialSharesRef.current[platform] !== undefined) {
      socialSharesRef.current[platform] += 1;
    }
  }, []);

  // Track Ad Click
  const trackAdClick = useCallback(() => {
    adClicksRef.current += 1;
  }, []);

  // Track Ad Impression
  const trackAdImpression = useCallback(() => {
    adImpressionsRef.current += 1;
  }, []);

  useEffect(() => {
    isSentRef.current = false;
    activeTimeRef.current = 0;
    lastActiveTimestampRef.current = Date.now();
    maxScrollRef.current = 0;

    // 1. Scroll depth tracking with throttle
    let scrollTimeout: NodeJS.Timeout | null = null;
    const handleScroll = () => {
      if (scrollTimeout) return;
      scrollTimeout = setTimeout(() => {
        scrollTimeout = null;
        if (typeof window === 'undefined') return;
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
          const currentPercent = Math.round((window.scrollY / totalHeight) * 100);
          if (currentPercent > maxScrollRef.current) {
            maxScrollRef.current = Math.min(100, Math.max(0, currentPercent));
          }
        }
      }, 150);
    };

    // 2. Tab switch / active time tracking
    const handleVisibilityChange = () => {
      const now = Date.now();
      if (document.hidden) {
        // Paused
        if (isVisibleRef.current) {
          const elapsed = Math.round((now - lastActiveTimestampRef.current) / 1000);
          if (elapsed > 0 && elapsed < 3600) {
            activeTimeRef.current += elapsed;
          }
        }
        isVisibleRef.current = false;
      } else {
        // Resumed
        isVisibleRef.current = true;
        lastActiveTimestampRef.current = now;
      }
    };

    // 3. Page unload beacon
    const handlePageHide = () => {
      sendBeaconPayload();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      sendBeaconPayload();
    };
  }, [slug, sendBeaconPayload]);

  return {
    trackShare,
    trackAdClick,
    trackAdImpression,
  };
}
