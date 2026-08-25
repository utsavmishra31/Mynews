import { ARTICLES_DATA } from '../articlesData';

export const INITIAL_PUCK_HOME_DATA = {
  content: [
    {
      type: 'NavbarCard',
      props: {
        id: 'navbar-1',
        brandName: 'MyNews',
        tagline: 'Global Digital Edition • Live Updates 24/7',
        breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
        navItem1: 'Home',
        navItem2: 'World',
        navItem3: 'India',
        navItem4: 'USA',
        navItem5: 'Science & Tech',
        navItem6: 'Contact Us',
        actionButtonText: 'Subscribe',
        actionButtonHref: '#subscribe',
      },
    },
    {
      type: 'Block1',
      props: {
        id: 'block-1',
        sectionHeading: 'Top Stories',
        card1: ARTICLES_DATA[0].slug,
        card2: ARTICLES_DATA[1].slug,
        card3: ARTICLES_DATA[2].slug,
        card4: ARTICLES_DATA[3].slug,
        card5: ARTICLES_DATA[4].slug,
      },
    },
    {
      type: 'Block2',
      props: {
        id: 'block-2',
        sectionHeading: 'In Depth & Analysis',
        card1: ARTICLES_DATA[5].slug,
        card2: ARTICLES_DATA[6].slug,
        card3: ARTICLES_DATA[7].slug,
        card4: ARTICLES_DATA[8].slug,
        card5: ARTICLES_DATA[9].slug,
      },
    },
    {
      type: 'Block3',
      props: {
        id: 'block-3',
        sectionHeading: 'World & Business Pulse',
        card1: ARTICLES_DATA[10].slug,
        card2: ARTICLES_DATA[11].slug,
        card3: ARTICLES_DATA[12].slug,
        card4: ARTICLES_DATA[13].slug,
        card5: ARTICLES_DATA[14].slug,
      },
    },
    {
      type: 'Block4',
      props: {
        id: 'block-4',
        sectionHeading: 'Special Reports & Features',
        card1: ARTICLES_DATA[15].slug,
        card2: ARTICLES_DATA[16].slug,
        card3: ARTICLES_DATA[17].slug,
        card4: ARTICLES_DATA[18].slug,
        card5: ARTICLES_DATA[19].slug,
      },
    },
    {
      type: 'Block5',
      props: {
        id: 'block-5',
        sectionHeading: 'Must Watch',
        card1: ARTICLES_DATA[1].slug,
        card2: ARTICLES_DATA[2].slug,
        card3: ARTICLES_DATA[0].slug,
        card4: ARTICLES_DATA[9].slug,
        card5: ARTICLES_DATA[7].slug,
      },
    },
    {
      type: 'FooterCard',
      props: {
        id: 'footer-1',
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
    },
  ],
  root: {
    props: {
      title: 'MyNews Home',
    },
  },
};

export const INITIAL_PUCK_BLOG_ARTICLE_DATA = {
  content: [
    {
      type: 'NavbarCard',
      props: {
        id: 'blog-navbar-1',
        brandName: 'MyNews',
        tagline: 'Global Digital Edition • Live Updates 24/7',
        breakingTicker: 'BREAKING: International delegates conclude clean energy accords in Geneva',
        navItem1: 'Home',
        navItem2: 'World',
        navItem3: 'India',
        navItem4: 'USA',
        navItem5: 'Science & Tech',
        navItem6: 'Contact Us',
        actionButtonText: 'Subscribe',
        actionButtonHref: '#subscribe',
      },
    },
    {
      type: 'BlogPageLayout',
      props: {
        id: 'blog-layout-1',
        category: 'General',
        title: 'New Story Headline',
        authorName: 'Author Full Name',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        publishedAt: 'Just now',
        updatedAt: 'Just now',
        readTime: '3 min read',
        imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80',
        imageCaption: 'Add image caption or credit here...',
        paragraphs: [
          { text: 'Start writing your story introduction, key context, and background details here...' },
          { text: 'Add additional paragraphs, analysis, expert statements, and investigation findings.' },
        ],
        inlineImages: [
          {
            imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
            caption: 'Add inline image caption and credits here...',
          },
        ],
        sidebarStory1: ARTICLES_DATA[0]?.slug,
        sidebarStory2: ARTICLES_DATA[1]?.slug,
        sidebarStory3: ARTICLES_DATA[2]?.slug,
        sidebarStory4: ARTICLES_DATA[3]?.slug,
        sidebarStory5: ARTICLES_DATA[4]?.slug,
      },
    },
    {
      type: 'BlogRecommendationsCard',
      props: {
        id: 'blog-recs-1',
        heading: 'More From MyNews',
        subheading: 'Explore in-depth analysis, world events, and special investigations',
        mode: 'automatic',
      },
    },
    {
      type: 'FooterCard',
      props: {
        id: 'blog-footer-1',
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
    },
  ],
  root: {
    props: {
      title: 'Blog Story - Visual Template',
    },
  },
};

export function buildSectionPageData(title: string, desc: string, filterCategory?: string) {
  const filtered = filterCategory
    ? ARTICLES_DATA.filter((a) => a.category.toLowerCase().includes(filterCategory.toLowerCase()))
    : ARTICLES_DATA;

  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: `sec-nav-${title.toLowerCase().replace(/\s+/g, '-')}`,
          brandName: 'MyNews',
          tagline: 'Global Digital Edition • Live Updates 24/7',
          breakingTicker: 'BREAKING: Section desk live reporting & correspondents network',
          navItem1: 'Home',
          navItem2: 'World',
          navItem3: 'India',
          navItem4: 'USA',
          navItem5: 'Science & Tech',
          navItem6: 'Contact Us',
          actionButtonText: 'Subscribe',
          actionButtonHref: '#subscribe',
        },
      },
      {
        type: 'SectionPageLayout',
        props: {
          id: `sec-layout-${title.toLowerCase().replace(/\s+/g, '-')}`,
          sectionTitle: title,
          sectionDescription: desc,
          featuredStory1: filtered[0]?.slug || ARTICLES_DATA[0].slug,
          featuredStory2: filtered[1]?.slug || ARTICLES_DATA[1].slug,
          story3: filtered[2]?.slug || ARTICLES_DATA[2].slug,
          story4: filtered[3]?.slug || ARTICLES_DATA[3].slug,
          story5: filtered[4]?.slug || ARTICLES_DATA[4].slug,
          story6: filtered[5]?.slug || ARTICLES_DATA[5].slug,
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: `sec-foot-${title.toLowerCase().replace(/\s+/g, '-')}`,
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
      },
    ],
    root: {
      props: {
        title: `${title} - MyNews`,
      },
    },
  };
}

export function buildContactPageData() {
  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: 'contact-nav',
          brandName: 'MyNews',
          tagline: 'Global Digital Edition • Live Updates 24/7',
          breakingTicker: 'BREAKING: Contact the 24/7 global news bureau',
          navItem1: 'Home',
          navItem2: 'World',
          navItem3: 'India',
          navItem4: 'USA',
          navItem5: 'Science & Tech',
          navItem6: 'Contact Us',
          actionButtonText: 'Subscribe',
          actionButtonHref: '#subscribe',
        },
      },
      {
        type: 'ContactPageLayout',
        props: {
          id: 'contact-layout',
          title: 'Contact the MyNews Bureau',
          subtitle: 'Have a news tip, investigative lead, or general editorial enquiry? Get in touch with our international desk.',
          email: 'newsroom@mynews.org',
          phone: '+1 (555) 019-2834',
          address: '100 Press Pavilion, Fleet Way, NY 10001',
          officeHours: 'Monday – Friday, 24-Hour International Desk Active',
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: 'contact-foot',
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
      },
    ],
    root: {
      props: {
        title: 'Contact Us - MyNews',
      },
    },
  };
}

export function buildAuthorPageData(author?: {
  name?: string;
  role?: string;
  bio?: string;
  avatar?: string;
  stories?: string[];
}) {
  const authorName = author?.name || 'New Author Name';
  const authorBio = author?.bio || 'Author biography and investigative coverage background for MyNews.';
  const authorAvatar = author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';

  const authorStories = Array.isArray(author?.stories) && author!.stories.length > 0
    ? author!.stories
    : ARTICLES_DATA.filter((a) => a.authorName.toLowerCase().includes(authorName.toLowerCase())).map((a) => a.slug);

  const s1 = authorStories[0] || ARTICLES_DATA[0].slug;
  const s2 = authorStories[1] || ARTICLES_DATA[1].slug;
  const s3 = authorStories[2] || ARTICLES_DATA[2].slug;
  const s4 = authorStories[3] || ARTICLES_DATA[3].slug;

  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: 'author-nav',
          brandName: 'MyNews',
          tagline: 'Global Digital Edition • Live Updates 24/7',
          breakingTicker: `BREAKING: ${authorName} • Verified Author Profile`,
          navItem1: 'Home',
          navItem2: 'World',
          navItem3: 'India',
          navItem4: 'USA',
          navItem5: 'Science & Tech',
          navItem6: 'Contact Us',
          actionButtonText: 'Subscribe',
          actionButtonHref: '#subscribe',
        },
      },
      {
        type: 'AuthorPageLayout',
        props: {
          id: 'author-layout',
          authorName,
          authorBio,
          authorAvatar,
          mode: 'automatic',
          featuredStory1: s1,
          featuredStory2: s2,
          featuredStory3: s3,
          featuredStory4: s4,
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: 'author-foot',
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
      },
    ],
    root: {
      props: {
        title: `${authorName} - Author Profile`,
      },
    },
  };
}

export function buildSignInPageData() {
  return {
    content: [],
    root: {
      props: {
        title: 'Sign In - MyNews',
      },
    },
  };
}
