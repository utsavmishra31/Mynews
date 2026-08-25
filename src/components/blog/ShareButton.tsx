'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Share2,
  Check,
  Link2,
  Mail,
  X,
  MessageCircle,
} from 'lucide-react';

interface ShareButtonProps {
  title: string;
  url?: string;
  imageUrl?: string;
  description?: string;
  onShare?: (platform: 'whatsapp' | 'facebook' | 'twitter' | 'email' | 'copyLink') => void;
}

export default function ShareButton({
  title,
  url,
  imageUrl,
  description,
  onShare,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const shareUrl = typeof window !== 'undefined' ? (url || window.location.href) : '';

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (onShare) onShare('copyLink');
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: description || title,
          url: shareUrl,
        });
        if (onShare) onShare('copyLink');
      } catch {
        setOpen(!open);
      }
    } else {
      setOpen(!open);
    }
  };

  const whatsappText = `${title}\n\nRead full story:\n${shareUrl}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`;
  const emailSubject = encodeURIComponent(title);
  const emailBody = encodeURIComponent(`Hi,\n\nI thought you might be interested in reading this story on MyNews:\n\n${title}\n\n${shareUrl}`);
  const mailtoUrl = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  return (
    <div className="relative inline-block text-left font-sans" ref={dropdownRef}>
      <div className="flex items-center gap-2">
        <button
          onClick={handleNativeShare}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Story</span>
        </button>

        <button
          onClick={handleCopy}
          title="Copy Link"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-700 text-xs font-medium transition-colors cursor-pointer shadow-2xs"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-bold text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="absolute right-0 sm:left-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-neutral-200 shadow-2xl p-4 z-50 animate-fade-in space-y-4 font-sans">
          {/* Header with close button */}
          <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
              Share This Story
            </span>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Optional Rich Story Preview Card with Image */}
          {(imageUrl || title) && (
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 flex items-center gap-3">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={title}
                  className="w-14 h-14 rounded-lg object-cover bg-neutral-200 shrink-0 border border-neutral-200"
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide block">
                  mynews.org
                </span>
                <p className="text-xs font-bold text-neutral-900 font-serif line-clamp-2 leading-snug">
                  {title}
                </p>
              </div>
            </div>
          )}

          {/* Social Share Action Options */}
          <div className="space-y-1">
            {/* 1. WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onShare?.('whatsapp');
                setOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 rounded-xl transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div>WhatsApp</div>
                <span className="text-[10px] text-neutral-400 font-normal">Share to chats &amp; groups</span>
              </div>
            </a>

            {/* 2. Facebook */}
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onShare?.('facebook');
                setOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-50 rounded-xl transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </div>
              <div className="flex-1">
                <div>Facebook</div>
                <span className="text-[10px] text-neutral-400 font-normal">Post to Feed or Story</span>
              </div>
            </a>

            {/* 3. Twitter / X */}
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onShare?.('twitter');
                setOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-900 flex items-center justify-center group-hover:bg-neutral-950 group-hover:text-white transition-colors">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </div>
              <div className="flex-1">
                <div>Twitter / X</div>
                <span className="text-[10px] text-neutral-400 font-normal">Post headline on X</span>
              </div>
            </a>

            {/* 4. Email */}
            <a
              href={mailtoUrl}
              onClick={() => {
                onShare?.('email');
                setOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 rounded-xl transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Mail className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div>Email</div>
                <span className="text-[10px] text-neutral-400 font-normal">Send via Mail client</span>
              </div>
            </a>

            {/* 5. Copy Link */}
            <button
              onClick={() => {
                handleCopy();
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 rounded-xl transition-colors group text-left cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center group-hover:bg-neutral-900 group-hover:text-white transition-colors">
                <Link2 className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div>{copied ? 'Link Copied!' : 'Copy Link'}</div>
                <span className="text-[10px] text-neutral-400 font-normal">Copy story URL to clipboard</span>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


