'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Check,
  Clock,
} from 'lucide-react';

export interface CustomDateTimePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
  showTime?: boolean;
  className?: string;
  error?: string;
  id?: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// Quick time presets (No clock face, pure modern chips)
const TIME_PRESETS = [
  { label: '09:00 AM', hour: 9, minute: 0 },
  { label: '12:00 PM', hour: 12, minute: 0 },
  { label: '03:00 PM', hour: 15, minute: 0 },
  { label: '06:00 PM', hour: 18, minute: 0 },
  { label: '11:59 PM', hour: 23, minute: 59 },
];

function padZero(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

function parseDateTimeString(val?: string): { date: Date; hasValue: boolean } {
  if (!val || typeof val !== 'string' || val.trim() === '') {
    return { date: new Date(), hasValue: false };
  }

  const trimmed = val.trim();

  // 1. Direct Regex match for YYYY-MM-DD or YYYY-MM-DDTHH:mm or YYYY-MM-DD HH:mm
  const match = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (match) {
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10) - 1;
    const d = parseInt(match[3], 10);
    const h = match[4] !== undefined ? parseInt(match[4], 10) : 0;
    const min = match[5] !== undefined ? parseInt(match[5], 10) : 0;
    const date = new Date(y, m, d, h, min);
    if (!isNaN(date.getTime())) {
      return { date, hasValue: true };
    }
  }

  // 2. Fallback to native Date parser
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    return { date: parsed, hasValue: true };
  }

  return { date: new Date(), hasValue: false };
}

function formatDisplayDate(val?: string, showTime: boolean = true): string {
  if (!val || val.trim() === '') return '';
  const { date, hasValue } = parseDateTimeString(val);
  if (!hasValue) return val;

  const monthShort = MONTH_NAMES[date.getMonth()].slice(0, 3);
  const day = date.getDate();
  const year = date.getFullYear();

  if (!showTime) {
    return `${monthShort} ${day}, ${year}`;
  }

  let hours = date.getHours();
  const minutes = padZero(date.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 => 12

  return `${monthShort} ${day}, ${year} • ${padZero(hours)}:${minutes} ${ampm}`;
}

function toLocalIsoString(date: Date, showTime: boolean = true): string {
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  if (!showTime) {
    return `${y}-${m}-${d}`;
  }
  const h = padZero(date.getHours());
  const min = padZero(date.getMinutes());
  return `${y}-${m}-${d}T${h}:${min}`;
}

export default function CustomDateTimePicker({
  value = '',
  onChange,
  placeholder = 'Select date & time',
  label,
  disabled = false,
  min,
  max,
  showTime = true,
  className = '',
  error,
  id,
}: CustomDateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  
  // Custom dropdown open states for hour and minute
  const [isHourDropdownOpen, setIsHourDropdownOpen] = useState(false);
  const [isMinuteDropdownOpen, setIsMinuteDropdownOpen] = useState(false);

  // Focus tracking to prevent typing overwrite
  const [isHourFocused, setIsHourFocused] = useState(false);
  const [isMinuteFocused, setIsMinuteFocused] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const hourDropdownRef = useRef<HTMLDivElement>(null);
  const minuteDropdownRef = useRef<HTMLDivElement>(null);

  const { date: initialDate, hasValue } = parseDateTimeString(value);

  // Active view year and month
  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());

  // Selected date components
  const [selectedYear, setSelectedYear] = useState<number>(hasValue ? initialDate.getFullYear() : new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(hasValue ? initialDate.getMonth() : new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(hasValue ? initialDate.getDate() : new Date().getDate());
  
  // Time components
  const [selectedHour, setSelectedHour] = useState<number>(hasValue ? initialDate.getHours() : 12);
  const [selectedMinute, setSelectedMinute] = useState<number>(hasValue ? initialDate.getMinutes() : 0);
  const [isAmPm, setIsAmPm] = useState<'AM' | 'PM'>(hasValue ? (initialDate.getHours() >= 12 ? 'PM' : 'AM') : 'PM');

  // Typeable input text states
  const get12Hour = (h24: number) => (h24 % 12 === 0 ? 12 : h24 % 12);
  const [hourInputText, setHourInputText] = useState<string>(padZero(get12Hour(hasValue ? initialDate.getHours() : 12)));
  const [minuteInputText, setMinuteInputText] = useState<string>(padZero(hasValue ? initialDate.getMinutes() : 0));

  // Sync state when incoming value changes externally
  useEffect(() => {
    const { date, hasValue: valid } = parseDateTimeString(value);
    if (valid) {
      setViewYear(date.getFullYear());
      setViewMonth(date.getMonth());
      setSelectedYear(date.getFullYear());
      setSelectedMonth(date.getMonth());
      setSelectedDay(date.getDate());
      setSelectedHour(date.getHours());
      setSelectedMinute(date.getMinutes());
      setIsAmPm(date.getHours() >= 12 ? 'PM' : 'AM');
      if (!isHourFocused) {
        setHourInputText(padZero(get12Hour(date.getHours())));
      }
      if (!isMinuteFocused) {
        setMinuteInputText(padZero(date.getMinutes()));
      }
    }
  }, [value, isHourFocused, isMinuteFocused]);

  const calculatePosition = () => {
    if (containerRef.current && typeof window !== 'undefined') {
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      if (spaceBelow < 400 && spaceAbove > spaceBelow) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }

      const spaceRight = viewportWidth - rect.left;
      if (spaceRight < 540 || rect.left > viewportWidth / 2) {
        setAlignRight(true);
      } else {
        setAlignRight(false);
      }
    }
  };

  // Close popover when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsHourDropdownOpen(false);
        setIsMinuteDropdownOpen(false);
      } else {
        if (hourDropdownRef.current && !hourDropdownRef.current.contains(event.target as Node)) {
          setIsHourDropdownOpen(false);
        }
        if (minuteDropdownRef.current && !minuteDropdownRef.current.contains(event.target as Node)) {
          setIsMinuteDropdownOpen(false);
        }
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      calculatePosition();
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition, true);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [isOpen]);

  const handleToggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      calculatePosition();
      if (value) {
        const { date, hasValue: valid } = parseDateTimeString(value);
        if (valid) {
          setViewYear(date.getFullYear());
          setViewMonth(date.getMonth());
          setSelectedYear(date.getFullYear());
          setSelectedMonth(date.getMonth());
          setSelectedDay(date.getDate());
          setSelectedHour(date.getHours());
          setSelectedMinute(date.getMinutes());
          setIsAmPm(date.getHours() >= 12 ? 'PM' : 'AM');
          setHourInputText(padZero(get12Hour(date.getHours())));
          setMinuteInputText(padZero(date.getMinutes()));
        }
      }
    }
    setIsOpen((prev) => !prev);
  };

  const commitChange = (
    year: number,
    month: number,
    day: number,
    hour: number,
    minute: number
  ) => {
    const newDate = new Date(year, month, day, hour, minute);
    const formatted = toLocalIsoString(newDate, showTime);
    onChange(formatted);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const handleDaySelect = (day: number, monthOffset: number = 0) => {
    let targetMonth = viewMonth + monthOffset;
    let targetYear = viewYear;

    if (targetMonth < 0) {
      targetMonth = 11;
      targetYear -= 1;
    } else if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }

    setSelectedYear(targetYear);
    setSelectedMonth(targetMonth);
    setSelectedDay(day);

    commitChange(targetYear, targetMonth, day, selectedHour, selectedMinute);
  };

  const handleTimeChange = (hour: number, minute: number) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    setIsAmPm(hour >= 12 ? 'PM' : 'AM');
    if (!isHourFocused) {
      setHourInputText(padZero(get12Hour(hour)));
    }
    if (!isMinuteFocused) {
      setMinuteInputText(padZero(minute));
    }
    commitChange(selectedYear, selectedMonth, selectedDay, hour, minute);
  };

  const handleHourSelect = (h12: number) => {
    let h24 = h12;
    if (isAmPm === 'PM' && h12 < 12) h24 += 12;
    if (isAmPm === 'AM' && h12 === 12) h24 = 0;
    setHourInputText(padZero(h12));
    handleTimeChange(h24, selectedMinute);
    setIsHourDropdownOpen(false);
  };

  const handleMinuteSelect = (min: number) => {
    setMinuteInputText(padZero(min));
    handleTimeChange(selectedHour, min);
    setIsMinuteDropdownOpen(false);
  };

  // Direct typing handler for Hour input (Smooth without premature zero padding)
  const handleHourTypeChange = (textVal: string) => {
    const clean = textVal.replace(/\D/g, '').slice(0, 2);
    setHourInputText(clean);

    if (clean === '') return;

    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      let h24 = num;
      if (isAmPm === 'PM' && num < 12) h24 += 12;
      if (isAmPm === 'AM' && num === 12) h24 = 0;
      setSelectedHour(h24);
      commitChange(selectedYear, selectedMonth, selectedDay, h24, selectedMinute);
    }
  };

  const handleHourBlur = () => {
    setIsHourFocused(false);
    const num = parseInt(hourInputText, 10);
    const valid = isNaN(num) || num < 1 ? 12 : num > 12 ? 12 : num;
    setHourInputText(padZero(valid));
    let h24 = valid;
    if (isAmPm === 'PM' && valid < 12) h24 += 12;
    if (isAmPm === 'AM' && valid === 12) h24 = 0;
    setSelectedHour(h24);
    commitChange(selectedYear, selectedMonth, selectedDay, h24, selectedMinute);
  };

  // Direct typing handler for Minute input (Smooth without premature zero padding)
  const handleMinuteTypeChange = (textVal: string) => {
    const clean = textVal.replace(/\D/g, '').slice(0, 2);
    setMinuteInputText(clean);

    if (clean === '') return;

    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 0 && num <= 59) {
      setSelectedMinute(num);
      commitChange(selectedYear, selectedMonth, selectedDay, selectedHour, num);
    }
  };

  const handleMinuteBlur = () => {
    setIsMinuteFocused(false);
    const num = parseInt(minuteInputText, 10);
    const valid = isNaN(num) || num < 0 ? 0 : num > 59 ? 59 : num;
    setMinuteInputText(padZero(valid));
    setSelectedMinute(valid);
    commitChange(selectedYear, selectedMonth, selectedDay, selectedHour, valid);
  };

  const handleAmPmToggle = (period: 'AM' | 'PM') => {
    if (period === isAmPm) return;
    setIsAmPm(period);
    let newHour = selectedHour;
    if (period === 'PM' && selectedHour < 12) newHour += 12;
    if (period === 'AM' && selectedHour >= 12) newHour -= 12;
    handleTimeChange(newHour, selectedMinute);
  };

  const handlePresetSelect = (hour: number, minute: number) => {
    handleTimeChange(hour, minute);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  // Generate calendar days matrix
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  const daysMatrix: Array<{ day: number; isCurrentMonth: boolean; offset: number }> = [];

  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysMatrix.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      offset: -1,
    });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    daysMatrix.push({
      day: i,
      isCurrentMonth: true,
      offset: 0,
    });
  }

  const remainingCells = 42 - daysMatrix.length;
  for (let i = 1; i <= remainingCells; i++) {
    daysMatrix.push({
      day: i,
      isCurrentMonth: false,
      offset: 1,
    });
  }

  const normalizeYearMonth = (year: number, month: number, offset: number) => {
    let targetMonth = month + offset;
    let targetYear = year;
    if (targetMonth < 0) {
      targetMonth = 11;
      targetYear -= 1;
    } else if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }
    return { targetYear, targetMonth };
  };

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const isPastDate = (day: number, offset: number) => {
    const { targetYear, targetMonth } = normalizeYearMonth(viewYear, viewMonth, offset);
    const cellTime = new Date(targetYear, targetMonth, day).getTime();
    return cellTime < todayStart;
  };

  const isToday = (day: number, offset: number) => {
    const { targetYear, targetMonth } = normalizeYearMonth(viewYear, viewMonth, offset);
    return (
      day === now.getDate() &&
      targetMonth === now.getMonth() &&
      targetYear === now.getFullYear()
    );
  };

  const isSelected = (day: number, offset: number) => {
    if (!hasValue && !value) return false;
    const { targetYear, targetMonth } = normalizeYearMonth(viewYear, viewMonth, offset);
    return (
      day === selectedDay &&
      targetMonth === selectedMonth &&
      targetYear === selectedYear
    );
  };

  const current12Hour = get12Hour(selectedHour);

  const isPrevMonthDisabled = () => {
    const prevMonthDate = new Date(viewYear, viewMonth, 0);
    return prevMonthDate.getTime() < todayStart;
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-bold text-neutral-900 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}

      {/* Trigger Input Display */}
      <div
        id={id}
        onClick={handleToggleOpen}
        className={`w-full px-3.5 py-2.5 bg-neutral-50 hover:bg-neutral-100/80 border rounded-xl flex items-center justify-between text-xs transition-all cursor-pointer select-none group ${
          error
            ? 'border-red-400 focus:border-red-600 bg-red-50/20'
            : isOpen
            ? 'border-neutral-950 ring-2 ring-neutral-950/10 bg-white shadow-xs'
            : 'border-neutral-200 hover:border-neutral-300'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CalendarIcon className={`w-4 h-4 shrink-0 transition-colors ${isOpen ? 'text-neutral-950' : 'text-neutral-500 group-hover:text-neutral-700'}`} />
          <span className={`truncate font-medium ${value ? 'text-neutral-900 font-semibold' : 'text-neutral-400'}`}>
            {formatDisplayDate(value, showTime) || placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-md transition-colors"
              title="Clear date"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}

      {/* Popover (Calendar on Left, Time on Right, Viewport-Aware Auto Flip & Align) */}
      {isOpen && (
        <div
          className={`absolute z-[100] ${
            openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${
            alignRight ? 'right-0 sm:right-0 sm:left-auto' : 'left-0 sm:left-0 sm:right-auto'
          } bg-white border border-neutral-200/90 rounded-2xl shadow-2xl p-4 w-full sm:w-auto max-w-[96vw] max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 font-sans`}
        >
          <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-5">
            {/* ─── LEFT COLUMN: CALENDAR ─── */}
            <div className="w-full sm:w-[280px] flex flex-col justify-between space-y-3">

              {/* Month & Year Navigation Header */}
              <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                <span className="text-sm font-bold text-neutral-950">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={isPrevMonthDisabled()}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isPrevMonthDisabled()
                        ? 'text-neutral-300 cursor-not-allowed opacity-40'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 cursor-pointer'
                    }`}
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1.5 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                    title="Next Month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Weekday Labels */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((wd) => (
                  <span key={wd} className="text-[10px] font-bold uppercase text-neutral-400 py-0.5">
                    {wd}
                  </span>
                ))}
              </div>

              {/* Calendar Days Matrix */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {daysMatrix.map((item, index) => {
                  const isPast = isPastDate(item.day, item.offset);
                  const selected = isSelected(item.day, item.offset);
                  const isTodayDay = isToday(item.day, item.offset);

                  return (
                    <button
                      key={`${item.day}-${item.offset}-${index}`}
                      type="button"
                      disabled={isPast}
                      onClick={() => !isPast && handleDaySelect(item.day, item.offset)}
                      className={`h-7 w-7 sm:h-8 sm:w-8 mx-auto rounded-xl text-xs font-semibold flex items-center justify-center transition-all relative ${
                        isPast
                          ? 'text-neutral-300 bg-neutral-50/40 cursor-not-allowed select-none opacity-40'
                          : selected
                          ? 'bg-neutral-950 text-white shadow-sm scale-105 z-10 cursor-pointer'
                          : item.isCurrentMonth
                          ? 'text-neutral-800 hover:bg-neutral-100 hover:text-neutral-950 cursor-pointer'
                          : 'text-neutral-300 hover:bg-neutral-50 hover:text-neutral-500 cursor-pointer'
                      } ${isTodayDay && !selected && !isPast ? 'border border-neutral-900 font-bold' : ''}`}
                    >
                      {item.day}
                      {isTodayDay && !selected && !isPast && (
                        <span className="absolute bottom-0.5 w-1 h-1 bg-neutral-950 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>

              {!showTime && (
                <div className="pt-2 border-t border-neutral-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </button>
                </div>
              )}
            </div>

            {/* ─── RIGHT COLUMN: TIME SELECTOR (TYPEABLE & COMPACT SCROLLABLE DROPDOWN) ─── */}
            {showTime && (
              <div className="w-full sm:w-[210px] sm:border-l sm:border-neutral-100 sm:pl-4 flex flex-col justify-between space-y-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                <div className="space-y-3">
                  {/* Time Header + AM/PM switcher */}
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900">
                      <Clock className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Time</span>
                    </div>

                    <div className="flex items-center bg-neutral-100 p-0.5 rounded-lg border border-neutral-200/60">
                      <button
                        type="button"
                        onClick={() => handleAmPmToggle('AM')}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                          isAmPm === 'AM'
                            ? 'bg-white text-neutral-950 shadow-xs'
                            : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        AM
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAmPmToggle('PM')}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                          isAmPm === 'PM'
                            ? 'bg-white text-neutral-950 shadow-xs'
                            : 'text-neutral-500 hover:text-neutral-800'
                        }`}
                      >
                        PM
                      </button>
                    </div>
                  </div>

                  {/* Clean Typeable + Compact Scrollable Dropdown (Hour & Minute) */}
                  <div className="grid grid-cols-2 gap-2">
                    {/* Hour Field */}
                    <div className="space-y-1 relative" ref={hourDropdownRef}>
                      <label className="text-[10px] font-bold uppercase text-neutral-400">Hour</label>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={hourInputText}
                          onChange={(e) => handleHourTypeChange(e.target.value)}
                          onFocus={() => {
                            setIsHourFocused(true);
                            setIsHourDropdownOpen(true);
                            setIsMinuteDropdownOpen(false);
                          }}
                          onBlur={handleHourBlur}
                          className="w-full pl-2.5 pr-6 py-1.5 bg-neutral-50 hover:bg-white focus:bg-white border border-neutral-200 focus:border-neutral-950 rounded-lg text-xs font-bold text-neutral-900 focus:outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setIsHourDropdownOpen((prev) => !prev);
                            setIsMinuteDropdownOpen(false);
                          }}
                          className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Compact Scrollable Hour Dropdown */}
                      {isHourDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full mt-1 max-h-32 overflow-y-auto bg-white border border-neutral-200 rounded-lg shadow-lg z-30 py-1 divide-y divide-neutral-50">
                          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => handleHourSelect(h)}
                              className={`w-full text-left px-2.5 py-1 text-xs font-semibold transition-colors flex items-center justify-between ${
                                current12Hour === h
                                  ? 'bg-neutral-950 text-white font-bold'
                                  : 'text-neutral-800 hover:bg-neutral-100'
                              }`}
                            >
                              <span>{padZero(h)}</span>
                              <span className="text-[10px] opacity-70">{isAmPm}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Minute Field */}
                    <div className="space-y-1 relative" ref={minuteDropdownRef}>
                      <label className="text-[10px] font-bold uppercase text-neutral-400">Minute</label>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={minuteInputText}
                          onChange={(e) => handleMinuteTypeChange(e.target.value)}
                          onFocus={() => {
                            setIsMinuteFocused(true);
                            setIsMinuteDropdownOpen(true);
                            setIsHourDropdownOpen(false);
                          }}
                          onBlur={handleMinuteBlur}
                          className="w-full pl-2.5 pr-6 py-1.5 bg-neutral-50 hover:bg-white focus:bg-white border border-neutral-200 focus:border-neutral-950 rounded-lg text-xs font-bold text-neutral-900 focus:outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setIsMinuteDropdownOpen((prev) => !prev);
                            setIsHourDropdownOpen(false);
                          }}
                          className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Compact Scrollable Minute Dropdown */}
                      {isMinuteDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full mt-1 max-h-32 overflow-y-auto bg-white border border-neutral-200 rounded-lg shadow-lg z-30 py-1 divide-y divide-neutral-50">
                          {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => handleMinuteSelect(m)}
                              className={`w-full text-left px-2.5 py-1 text-xs font-semibold transition-colors flex items-center justify-between ${
                                selectedMinute === m
                                  ? 'bg-neutral-950 text-white font-bold'
                                  : 'text-neutral-800 hover:bg-neutral-100'
                              }`}
                            >
                              <span>{padZero(m)}</span>
                              <span className="text-[10px] opacity-70">min</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Time Preset Chips */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-neutral-400">Quick Presets</label>
                    <div className="flex flex-wrap gap-1">
                      {TIME_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handlePresetSelect(preset.hour, preset.minute)}
                          className="px-2 py-0.5 text-[10px] font-medium bg-neutral-100 hover:bg-neutral-900 hover:text-white text-neutral-700 rounded-md transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      const curr = new Date();
                      setViewYear(curr.getFullYear());
                      setViewMonth(curr.getMonth());
                      setSelectedYear(curr.getFullYear());
                      setSelectedMonth(curr.getMonth());
                      setSelectedDay(curr.getDate());
                      setSelectedHour(curr.getHours());
                      setSelectedMinute(curr.getMinutes());
                      setIsAmPm(curr.getHours() >= 12 ? 'PM' : 'AM');
                      setHourInputText(padZero(get12Hour(curr.getHours())));
                      setMinuteInputText(padZero(curr.getMinutes()));
                      commitChange(curr.getFullYear(), curr.getMonth(), curr.getDate(), curr.getHours(), curr.getMinutes());
                    }}
                    className="text-[11px] font-semibold text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    Set to Now
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setIsHourDropdownOpen(false);
                      setIsMinuteDropdownOpen(false);
                    }}
                    className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
