export interface PuckPageRecord {
  id: string;
  slug: string;
  title: string;
  data: Record<string, unknown>;
  updatedAt: string;
}

export interface ArticleRecord {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  leadParagraph?: string;
  content?: string[]; // Array of paragraph strings
  paragraphs?: { text: string }[];
  imageUrl: string;
  imageCaption?: string;
  inlineImages?: { imageUrl: string; caption?: string; paragraphIndex?: number }[];
  category: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  publishedAt: string;
  updatedAt?: string;
  readTime?: string;
  status: 'published' | 'draft';
  isTopStory?: boolean;
  sidebarStory1?: string;
  sidebarStory2?: string;
  sidebarStory3?: string;
  sidebarStory4?: string;
  sidebarStory5?: string;
}

export interface AuthorItem {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface AdCampaignItem {
  id: string;
  name: string; // Campaign Name (Required)
  companyName: string; // Company / Brand Sponsor Name (Required)
  slot: 'sidebar' | 'in_article' | 'leaderboard';
  paragraphIndex?: number; // E.g. 2 means after paragraph 2
  type: 'image' | 'code';
  sizeFormat?: '300x250' | '728x90' | '16:9' | '970x250' | 'fluid' | string;
  mobileSizeFormat?: '300x250' | '16:9' | string;
  leaderboardPosition?: 'above_navbar' | 'below_navbar';
  customWidth?: number;
  customHeight?: number;
  startDate?: string;
  endDate?: string;
  // Desktop & Mobile creatives
  imageUrl?: string; // Desktop Image
  mobileImageUrl?: string; // Mobile Image
  linkUrl?: string;
  htmlCode?: string; // Desktop HTML / AdSense
  mobileHtmlCode?: string; // Mobile HTML / AdSense
  status: 'active' | 'inactive' | 'draft';
  impressions?: number;
  clicks?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CampaignRecord = AdCampaignItem;

export interface CmsUserItem {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'editor' | 'author';
  avatar?: string;
  createdAt?: string;
}

export interface CmsSettingsRecord {
  id?: string;
  categories: string[];
  authors: AuthorItem[];
  campaigns?: AdCampaignItem[];
  users?: CmsUserItem[];
  updatedAt?: string;
}

export interface FeedbackRecord {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email: string;
  topic: 'Feedback' | 'Advertise with us' | 'complaint' | 'other' | string;
  message: string;
  createdAt: string;
  status?: 'unread' | 'read' | 'resolved';
}

export interface AnalyticsBeaconPayload {
  slug: string;
  title?: string;
  category?: string;
  authorName?: string;
  timeSpentSeconds: number;
  maxScrollPercentage: number;
  referrer?: string;
  source?: 'google' | 'direct' | 'whatsapp' | 'facebook' | 'twitter' | 'referral' | string;
  device?: 'mobile' | 'desktop' | 'tablet' | string;
  browser?: string;
  country?: string;
  socialShares?: {
    whatsapp?: number;
    facebook?: number;
    twitter?: number;
    copyLink?: number;
  };
  adImpressions?: number;
  adClicks?: number;
  adCampaignId?: string;
  timestamp?: string;
}

export interface ArticleAnalyticsItem {
  slug: string;
  title: string;
  category: string;
  authorName: string;
  views: number;
  avgTimeSpent: number; // in seconds
  avgScrollPercentage: number;
  sharesCount: number;
  adClicks: number;
  adImpressions: number;
  lastViewedAt: string;
}

export interface AnalyticsSummaryData {
  totalPageviews: number;
  uniqueVisitors: number;
  activeUsers: number;
  newUsers: number;
  returningUsers: number;
  sessionsPerUser: number;
  avgReadTimeSeconds: number;
  avgScrollPercentage: number;
  totalSocialShares: number;
  totalAdClicks: number;
  totalAdImpressions: number;
  liveVisitors: number;
  activePagesLast30Min: { path: string; title: string; activeReaders: number; percentage: number }[];
  sessionDistribution: { range: string; count: number; percentage: number }[];
  categoryBreakdown: { category: string; views: number; percentage: number }[];
  topArticles: ArticleAnalyticsItem[];
  trafficSources: { source: string; count: number; percentage: number }[];
  deviceBreakdown: { device: string; count: number; percentage: number }[];
  countryBreakdown: { country: string; count: number; percentage: number }[];
  dailyViewsHistory: { date: string; views: number; visitors: number }[];
  authorPerformance: { authorName: string; totalViews: number; avgTime: number; articlesCount: number }[];
  campaignAnalytics?: AdCampaignItem[];
  adSlotBreakdown?: { slot: string; impressions: number; clicks: number; ctr: number }[];
}


