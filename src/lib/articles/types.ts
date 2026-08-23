export interface Article {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  leadParagraph?: string;
  content: string[];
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
  readTime: string;
  href?: string;
  status?: 'published' | 'draft';
  isTopStory?: boolean;
  sidebarStory1?: string;
  sidebarStory2?: string;
  sidebarStory3?: string;
  sidebarStory4?: string;
  sidebarStory5?: string;
}
