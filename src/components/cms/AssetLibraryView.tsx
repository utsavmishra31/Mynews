'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Image as ImageIcon,
  RefreshCw,
  ExternalLink,
  Calendar,
  Search,
  X,
  Filter,
  Layers,
  Star,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

interface AssetItem {
  id: string;
  url: string;
  type: 'feature' | 'inline' | 's3';
  storyTitle?: string;
  storySlug?: string;
  category?: string;
  uploadedAt: string;
  filename?: string;
  caption?: string;
}

type TimePeriod = 'all' | '7d' | '30d' | 'custom';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function getTypeLabel(type: AssetItem['type']): { label: string; className: string } {
  if (type === 'feature')
    return {
      label: 'Feature',
      className: 'bg-violet-50 text-violet-700 border-violet-200',
    };
  if (type === 'inline')
    return {
      label: 'Inline',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  return {
    label: 'S3 Upload',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  };
}

function isWithinPeriod(iso: string, period: TimePeriod, customFrom?: string, customTo?: string): boolean {
  const date = new Date(iso).getTime();
  const now = Date.now();
  if (period === '7d') return date >= now - 7 * 86400000;
  if (period === '30d') return date >= now - 30 * 86400000;
  if (period === 'custom') {
    const from = customFrom ? new Date(customFrom).getTime() : 0;
    const to = customTo ? new Date(customTo + 'T23:59:59').getTime() : now;
    return date >= from && date <= to;
  }
  return true;
}

// ─── Custom Calendar Component ────────────────────────────────────────────────
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function toYMD(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** YYYY-MM-DD  →  DD-MM-YYYY */
function ymdToDMY(ymd: string): string {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-');
  if (!y || !m || !d) return ymd;
  return `${d}-${m}-${y}`;
}

/** DD-MM-YYYY  →  YYYY-MM-DD (returns '' if invalid) */
function dmyToYMD(dmy: string): string {
  const match = dmy.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (!match) return '';
  const [, d, m, y] = match;
  const date = new Date(`${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`);
  if (isNaN(date.getTime())) return '';
  return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
}

interface MiniCalendarProps {
  from: string;
  to: string;
  onSelect: (from: string, to: string) => void;
  onDone?: () => void;
}

function MiniCalendar({ from, to, onSelect, onDone }: MiniCalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [mode, setMode] = useState<'day' | 'month' | 'year'>('day');
  // decade start for year grid
  const [decadeStart, setDecadeStart] = useState(Math.floor(today.getFullYear() / 12) * 12);

  const [picking, setPicking] = useState<'from' | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  // ── Day-view navigation ──────────────────────────────────────────────────────
  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const handleDay = (ymd: string) => {
    if (!from || picking === null) {
      onSelect(ymd, '');
      setPicking('from');
    } else {
      if (ymd < from) { onSelect(ymd, from); }
      else { onSelect(from, ymd); }
      setPicking(null);
    }
  };

  const isInRange = (ymd: string) => {
    const end = picking === 'from' && hovered ? (hovered < from ? from : hovered) : to;
    const start = picking === 'from' && hovered && hovered < from ? hovered : from;
    return ymd > start && ymd < end;
  };

  const cells: (string | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toYMD(new Date(viewYear, viewMonth, i + 1))
    ),
  ];

  const effectiveTo = picking === 'from' && hovered ? (hovered < from ? from : hovered) : to;
  const effectiveFrom = picking === 'from' && hovered && hovered < from ? hovered : from;

  // ── Shared header label ──────────────────────────────────────────────────────
  const headerLabel = mode === 'day'
    ? `${MONTHS[viewMonth]} ${viewYear}`
    : mode === 'month'
    ? `${viewYear}`
    : `${decadeStart} – ${decadeStart + 11}`;

  const handleHeaderClick = () => {
    if (mode === 'day') setMode('month');
    else if (mode === 'month') setMode('year');
    // year mode: clicking header does nothing (already at top)
  };

  const handlePrev = () => {
    if (mode === 'day') prevMonth();
    else if (mode === 'month') setViewYear(y => y - 1);
    else setDecadeStart(d => d - 12);
  };
  const handleNext = () => {
    if (mode === 'day') nextMonth();
    else if (mode === 'month') setViewYear(y => y + 1);
    else setDecadeStart(d => d + 12);
  };

  return (
    <div className="w-72 bg-white rounded-2xl shadow-2xl border border-neutral-200 p-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={handlePrev}
          className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-neutral-600" />
        </button>

        <button
          onClick={handleHeaderClick}
          className={`text-xs font-extrabold text-neutral-900 px-2 py-1 rounded-lg transition-colors ${mode !== 'year' ? 'hover:bg-neutral-100 cursor-pointer' : 'cursor-default'}`}
        >
          {headerLabel}
        </button>

        <button
          onClick={handleNext}
          className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 text-neutral-600" />
        </button>
      </div>

      {/* ── YEAR GRID ── */}
      {mode === 'year' && (
        <div className="grid grid-cols-4 gap-1">
          {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((yr) => (
            <button
              key={yr}
              onClick={() => { setViewYear(yr); setMode('month'); }}
              className={`py-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                yr === viewYear
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      )}

      {/* ── MONTH GRID ── */}
      {mode === 'month' && (
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((m, idx) => (
            <button
              key={m}
              onClick={() => { setViewMonth(idx); setMode('day'); }}
              className={`py-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                idx === viewMonth && viewYear === (today.getFullYear())
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      )}

      {/* ── DAY GRID ── */}
      {mode === 'day' && (
        <>
          {/* Day-of-week labels */}
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[10px] font-extrabold text-neutral-400 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {cells.map((ymd, idx) => {
              if (!ymd) return <div key={idx} />;
              const isFrom = ymd === effectiveFrom;
              const isTo = ymd === effectiveTo && !!effectiveTo;
              const inRange = isInRange(ymd);
              const isToday = ymd === toYMD(today);
              const isFuture = ymd > toYMD(today);
              return (
                <button
                  key={ymd}
                  onClick={() => handleDay(ymd)}
                  onMouseEnter={() => picking === 'from' && setHovered(ymd)}
                  onMouseLeave={() => setHovered(null)}
                  disabled={isFuture}
                  className={[
                    'relative h-8 w-full flex items-center justify-center text-[11px] font-semibold transition-colors cursor-pointer rounded-none',
                    isFuture ? 'text-neutral-300 cursor-not-allowed' : 'hover:bg-neutral-100',
                    isFrom ? 'bg-neutral-950 text-white rounded-l-full hover:bg-neutral-950' : '',
                    isTo ? 'bg-neutral-950 text-white rounded-r-full hover:bg-neutral-950' : '',
                    inRange ? 'bg-neutral-100 text-neutral-900' : '',
                    isToday && !isFrom && !isTo ? 'font-extrabold underline' : '',
                  ].join(' ')}
                >
                  {ymd.slice(-2).replace(/^0/, '')}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between">
        <button
          onClick={() => { onSelect('', ''); setPicking(null); }}
          className="text-[10px] font-bold text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-rose-50"
        >
          Clear
        </button>
        <button
          onClick={() => onDone?.()}
          disabled={!from || !to}
          className="text-[10px] font-extrabold px-3 py-1.5 rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Done
        </button>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────


export default function AssetLibraryView() {
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<TimePeriod>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'feature' | 'inline' | 's3'>('all');
  const [selected, setSelected] = useState<AssetItem | null>(null);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());
  const [calOpen, setCalOpen] = useState(false);
  const calRef = useRef<HTMLDivElement>(null);
  // DD-MM-YYYY display strings for the manual inputs
  const [fromDisplay, setFromDisplay] = useState('');
  const [toDisplay, setToDisplay] = useState('');

  // Sync display ← internal whenever internal changes externally (e.g. calendar click)
  useEffect(() => { setFromDisplay(ymdToDMY(customFrom)); }, [customFrom]);
  useEffect(() => { setToDisplay(ymdToDMY(customTo)); }, [customTo]);

  // Close calendar on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (calRef.current && !calRef.current.contains(e.target as Node)) {
        setCalOpen(false);
      }
    }
    if (calOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [calOpen]);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/assets');
      const data = await res.json();
      if (data.status === 'success') {
        setAssets(data.assets || []);
      }
    } catch (e) {
      console.error('Failed to fetch assets:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const filtered = assets.filter((a) => {
    if (!isWithinPeriod(a.uploadedAt, period, customFrom, customTo)) return false;
    if (typeFilter !== 'all' && a.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchesTitle = a.storyTitle?.toLowerCase().includes(q);
      const matchesCategory = a.category?.toLowerCase().includes(q);
      const matchesFilename = a.filename?.toLowerCase().includes(q);
      if (!matchesTitle && !matchesCategory && !matchesFilename) return false;
    }
    return true;
  });

  const counts = {
    all: assets.length,
    feature: assets.filter((a) => a.type === 'feature').length,
    inline: assets.filter((a) => a.type === 'inline').length,
    s3: assets.filter((a) => a.type === 's3').length,
  };

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-6 bg-neutral-50 min-h-screen text-neutral-900 font-sans">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight font-serif">
          Asset Library
        </h1>
        <p className="text-xs text-neutral-500 mt-1 font-sans">
          All uploaded feature &amp; inline images across published stories
        </p>
      </div>
      <hr className="border-b mb-6 -mt-2 border-neutral-200" />

      {/* Controls Row */}
      <div className="flex flex-wrap gap-3 items-start justify-between">
        {/* Left: Time Period Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Period pills */}
          <div className="flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-xl shadow-xs">
            {(
              [
                { id: 'all', label: 'All time' },
                { id: '7d', label: 'Last 7 days' },
                { id: '30d', label: 'Last 30 days' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPeriod(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer capitalize ${
                  period === tab.id
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100'
                }`}
              >
                {tab.id === 'custom' && <Calendar className="w-3 h-3" />}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Custom calendar picker */}
          {period === 'custom' && (
            <div className="relative" ref={calRef}>
              {/* Editable DD-MM-YYYY inputs + calendar icon toggle */}
              <div className="flex items-center gap-1.5 bg-white border border-neutral-200 rounded-xl px-3 py-2 shadow-xs">
                <button
                  onClick={() => setCalOpen((v) => !v)}
                  className="text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer shrink-0"
                  title="Open calendar"
                  type="button"
                >
                  <Calendar className="w-3.5 h-3.5" />
                </button>

                {/* From input */}
                <input
                  type="text"
                  value={fromDisplay}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setFromDisplay(raw);
                    const ymd = dmyToYMD(raw);
                    if (ymd) setCustomFrom(ymd);
                    else if (!raw) setCustomFrom('');
                  }}
                  placeholder="DD-MM-YYYY"
                  maxLength={10}
                  className="w-24 text-xs font-semibold text-neutral-800 bg-transparent outline-none placeholder:text-neutral-300"
                />

                <span className="text-neutral-300 text-xs font-bold shrink-0">→</span>

                {/* To input */}
                <input
                  type="text"
                  value={toDisplay}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setToDisplay(raw);
                    const ymd = dmyToYMD(raw);
                    if (ymd) setCustomTo(ymd);
                    else if (!raw) setCustomTo('');
                  }}
                  placeholder="DD-MM-YYYY"
                  maxLength={10}
                  className="w-24 text-xs font-semibold text-neutral-800 bg-transparent outline-none placeholder:text-neutral-300"
                />

                {/* Clear */}
                {(customFrom || customTo) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomFrom('');
                      setCustomTo('');
                      setFromDisplay('');
                      setToDisplay('');
                    }}
                    className="text-neutral-300 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Floating calendar dropdown */}
              {calOpen && (
                <div className="absolute top-full mt-2 left-0 z-50">
                  <MiniCalendar
                    from={customFrom}
                    to={customTo}
                    onSelect={(f, t) => {
                      setCustomFrom(f);
                      setCustomTo(t);
                      // display inputs sync via useEffect
                    }}
                    onDone={() => {
                      setCalOpen(false);
                      fetchAssets();
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Search + Refresh */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search stories, categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 text-xs font-semibold bg-white border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-neutral-950 w-52 shadow-xs"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            onClick={fetchAssets}
            disabled={loading}
            className="p-2 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer shadow-xs disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Type Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-3.5 h-3.5 text-neutral-400" />
        {(
          [
            { id: 'all', label: 'All', icon: LayoutGrid, count: counts.all },
            { id: 'feature', label: 'Feature', icon: Star, count: counts.feature },
            { id: 'inline', label: 'Inline', icon: Layers, count: counts.inline },
            { id: 's3', label: 'S3 Uploads', icon: ImageIcon, count: counts.s3 },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTypeFilter(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              typeFilter === t.id
                ? 'bg-neutral-950 text-white border-neutral-950'
                : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
            }`}
          >
            <t.icon className="w-3 h-3" />
            {t.label}
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                typeFilter === t.id ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
        <span className="ml-auto text-xs text-neutral-400 font-semibold">
          {filtered.length} asset{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24 text-neutral-500 text-xs gap-3">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Loading assets…
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-neutral-400 gap-3">
          <ImageIcon className="w-8 h-8" />
          <p className="text-sm font-semibold">No assets found</p>
          <p className="text-xs">Try adjusting the filters or date range</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((asset) => {
            const typeInfo = getTypeLabel(asset.type);
            const hasError = imgErrors.has(asset.id);

            return (
              <button
                key={asset.id}
                onClick={() => setSelected(asset)}
                className="group relative bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-neutral-400 transition-all text-left focus:outline-none focus:ring-2 focus:ring-neutral-950 cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="relative w-full aspect-video bg-neutral-100 overflow-hidden">
                  {hasError ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-neutral-300" />
                    </div>
                  ) : (
                    <img
                      src={asset.url}
                      alt={asset.storyTitle || asset.filename || 'Asset'}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      onError={() =>
                        setImgErrors((prev) => {
                          const next = new Set(prev);
                          next.add(asset.id);
                          return next;
                        })
                      }
                    />
                  )}
                  {/* Type badge overlay */}
                  <span
                    className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide border ${typeInfo.className}`}
                  >
                    {typeInfo.label}
                  </span>
                </div>

                {/* Meta */}
                <div className="p-2 space-y-1">
                  {asset.category && (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-neutral-400">
                      {asset.category}
                    </span>
                  )}
                  <p className="text-[11px] font-semibold text-neutral-800 leading-snug line-clamp-2">
                    {asset.storyTitle || asset.filename || 'Untitled'}
                  </p>
                  <p className="text-[10px] text-neutral-400 font-medium">{formatDate(asset.uploadedAt)}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            <div className="relative bg-neutral-100 aspect-video w-full overflow-hidden">
              {imgErrors.has(selected.id) ? (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-10 h-10 text-neutral-300" />
                </div>
              ) : (
                <img
                  src={selected.url}
                  alt={selected.storyTitle || 'Asset'}
                  className="w-full h-full object-cover"
                />
              )}
              <button
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-700 shadow cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Details */}
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-neutral-950 leading-snug">
                    {selected.storyTitle || selected.filename || 'Untitled Asset'}
                  </p>
                  {selected.caption && (
                    <p className="text-xs text-neutral-500 mt-0.5 italic">{selected.caption}</p>
                  )}
                </div>
                <span
                  className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide border ${getTypeLabel(selected.type).className}`}
                >
                  {getTypeLabel(selected.type).label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {selected.category && (
                  <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-100">
                    <p className="text-neutral-400 font-semibold uppercase tracking-wider text-[9px] mb-1">Category</p>
                    <p className="font-bold text-neutral-800">{selected.category}</p>
                  </div>
                )}
                <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-100">
                  <p className="text-neutral-400 font-semibold uppercase tracking-wider text-[9px] mb-1">Uploaded</p>
                  <p className="font-bold text-neutral-800">{formatDate(selected.uploadedAt)}</p>
                </div>
                {selected.filename && (
                  <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-100 col-span-2">
                    <p className="text-neutral-400 font-semibold uppercase tracking-wider text-[9px] mb-1">Filename</p>
                    <p className="font-mono text-[11px] text-neutral-700 truncate">{selected.filename}</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open Full Size
                </a>
                {selected.storySlug && (
                  <Link
                    href={`/news/${selected.storySlug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-100 text-neutral-800 text-xs font-bold hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Story
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
