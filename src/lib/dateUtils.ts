/**
 * Formats a published timestamp into relative BBC style:
 * - If under 24 hours: "X mins ago" or "X hrs ago" (or "2 h", "5 h")
 * - If yesterday: "Yesterday"
 * - Otherwise: e.g. "18 Aug 2026" or "14 Aug"
 */
export function formatPublishTime(dateStr?: string): string {
  if (!dateStr) return '2 hrs ago';

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    // If it's already a relative string like '2 hrs ago' or '3 h', return as is
    return dateStr;
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return 'Just now';
  }
  if (diffMins < 60) {
    return `${diffMins} mins ago`;
  }
  if (diffHours < 24) {
    return `${diffHours} hrs ago`;
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  // Format as readable date e.g. "14 Aug 2026"
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Calculates dynamic reading time based on 200 words per minute from story content
 */
export function calculateReadTime(texts: (string | undefined | null)[]): string {
  const combinedText = texts.filter(Boolean).join(' ').trim();
  if (!combinedText) {
    return '1 min read';
  }

  // Count words
  const words = combinedText.split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);

  return `${Math.max(1, minutes)} min read`;
}

/**
 * Converts a date string (ISO, relative like '2m', '2 hrs ago', 'Yesterday', '21 Jan 2026')
 * into an epoch timestamp in milliseconds for accurate sorting (newest first).
 */
export function parseRelativeOrIsoTimestamp(dateStr?: string): number {
  if (!dateStr) return 0;

  // Check if standard ISO or parseable Date
  const parsed = Date.parse(dateStr);
  if (!isNaN(parsed)) {
    return parsed;
  }

  const now = Date.now();
  const lower = dateStr.trim().toLowerCase();

  if (lower === 'just now') {
    return now;
  }

  // Handle patterns like '2 mins ago', '2m', '2 min ago', '2min'
  const minMatch = lower.match(/^(\d+)\s*(?:m|min|mins|minute|minutes)(?:\s*ago)?$/);
  if (minMatch) {
    const mins = parseInt(minMatch[1], 10);
    return now - mins * 60 * 1000;
  }

  // Handle patterns like '3 hrs ago', '3h', '3 hr ago', '3hours'
  const hrMatch = lower.match(/^(\d+)\s*(?:h|hr|hrs|hour|hours)(?:\s*ago)?$/);
  if (hrMatch) {
    const hrs = parseInt(hrMatch[1], 10);
    return now - hrs * 60 * 60 * 1000;
  }

  // Handle 'yesterday'
  if (lower === 'yesterday') {
    return now - 24 * 60 * 60 * 1000;
  }

  // Handle 'X days ago'
  const dayMatch = lower.match(/^(\d+)\s*(?:d|day|days)(?:\s*ago)?$/);
  if (dayMatch) {
    const days = parseInt(dayMatch[1], 10);
    return now - days * 24 * 60 * 60 * 1000;
  }

  return 0;
}

