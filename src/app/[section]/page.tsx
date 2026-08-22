import React from 'react';
import { dbAdapter } from '@/lib/db/adapter';
import { ARTICLES_DATA, Article, slugify } from '@/lib/articlesData';
import PuckRenderer from '@/components/puck/PuckRenderer';
import type { Data } from '@measured/puck';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface SectionPageProps {
  params: Promise<{
    section: string;
  }>;
}

function buildSectionPuckData(sectionSlug: string, sectionTitle: string, stories: Article[]): Data {
  const leadStory = stories[0] || ARTICLES_DATA[0];
  const sideStory1 = stories[1] || ARTICLES_DATA[1];
  const sideStory2 = stories[2] || ARTICLES_DATA[2];

  const grid1 = stories[0] || ARTICLES_DATA[0];
  const grid2 = stories[1] || ARTICLES_DATA[1];
  const grid3 = stories[2] || ARTICLES_DATA[2];
  const grid4 = stories[3] || ARTICLES_DATA[3];

  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: `navbar-section-${sectionSlug}`,
          brandName: 'MyNews',
          tagline: `${sectionTitle.toUpperCase()} DESK • Verified Global Reporting 24/7`,
          breakingTicker: `LATEST IN ${sectionTitle.toUpperCase()}: ${leadStory.title}`,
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
        type: 'HeroSplitCard',
        props: {
          id: `hero-section-${sectionSlug}`,
          sectionHeading: `${sectionTitle} Lead Investigations`,
          mainSlug: leadStory.slug,
          mainTag: sectionTitle.toUpperCase(),
          side1Slug: sideStory1.slug,
          side2Slug: sideStory2.slug,
        },
      },
      {
        type: 'Grid4Card',
        props: {
          id: `grid-section-${sectionSlug}`,
          sectionHeading: `All ${sectionTitle} Dispatches`,
          card1Slug: grid1.slug,
          card2Slug: grid2.slug,
          card3Slug: grid3.slug,
          card4Slug: grid4.slug,
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: `footer-section-${sectionSlug}`,
          brandName: 'MyNews Editorial Network',
          description: 'Delivering verified, comprehensive global journalism, breaking news investigations, and multimedia storytelling.',
          newsletterTitle: `The ${sectionTitle} Briefing`,
          newsletterSubtitle: `Get verified breaking ${sectionTitle.toLowerCase()} headlines delivered directly to your inbox every morning.`,
          copyrightText: '© 2026 MyNews Media Group. All editorial rights reserved.',
          col1Title: 'Desks & Sections',
          col1Link1: 'World News',
          col1Link2: 'India & South Asia',
          col1Link3: 'Science & Innovation',
          col2Title: 'About & Information',
          col2Link1: 'About MyNews',
          col2Link2: 'Editorial Integrity',
          col2Link3: 'Contact Newsroom',
        },
      },
    ],
    root: {
      props: {
        title: `${sectionTitle} News - MyNews`,
      },
    },
  };
}

function buildContactPuckData(): Data {
  return {
    content: [
      {
        type: 'NavbarCard',
        props: {
          id: 'navbar-contact',
          brandName: 'MyNews',
          tagline: 'GLOBAL EDITORIAL BUREAU • Newsroom Contacts 24/7',
          breakingTicker: 'SECURE NEWSROOM TIPS: Encrypted channels active for confidential submissions',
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
        type: 'ContactCard',
        props: {
          id: 'contact-bureau-card',
          badge: 'Newsroom Communications',
          title: 'Contact the MyNews Editorial Bureau',
          subtitle: 'Reach our international investigative desks, submit secure whistleblowing leaks, or connect with our editorial ombudsman.',
          bureauTitle: 'Global Headquarters',
          bureauAddress: '100 Press Freedom Plaza, Suite 800, New York, NY 10001',
          bureauEmail: 'newsroom@mynews.global',
          bureauPhone: '+1 (212) 555-0199',
          editorialHotline: '+1 (800) 555-TIPS (24/7 Live Desk)',
          formHeading: 'Send a Message to the Editors',
          formSubtitle: 'Your submission will be routed directly to the appropriate regional bureau editor.',
        },
      },
      {
        type: 'FooterCard',
        props: {
          id: 'footer-contact',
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
        title: 'Contact Newsroom - MyNews',
      },
    },
  };
}

export default async function SectionLandingPage({ params }: SectionPageProps) {
  const { section } = await params;
  const cleanSection = section.toLowerCase().trim();

  // 1. Check if this is the Contact Page
  if (cleanSection === 'contact' || cleanSection === 'contact-us') {
    const customContact = await dbAdapter.getPuckPage('contact');
    const puckData = (customContact?.data || buildContactPuckData()) as Data;
    return (
      <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
        <main className="flex-1 w-full">
          <PuckRenderer data={puckData} />
        </main>
      </div>
    );
  }

  // 2. Format human readable section title
  const sectionTitleMap: Record<string, string> = {
    world: 'World News',
    india: 'India & South Asia',
    usa: 'USA & Americas',
    science: 'Science & Technology',
    tech: 'Technology & Innovation',
    business: 'Business & Economy',
    politics: 'Politics & Diplomacy',
    climate: 'Climate & Environment',
  };

  const title = sectionTitleMap[cleanSection] || cleanSection.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  // 3. Check for custom edited Puck page in DB (e.g. section-world)
  const customSectionPuck = await dbAdapter.getPuckPage(`section-${cleanSection}`);
  if (customSectionPuck?.data && Array.isArray((customSectionPuck.data as any).content)) {
    return (
      <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
        <main className="flex-1 w-full">
          <PuckRenderer data={customSectionPuck.data as Data} />
        </main>
      </div>
    );
  }

  // 4. Fetch dynamic published articles from DB or filter seed articles by category
  const allArticles = (await dbAdapter.getArticles({ status: 'published' })) as Article[];
  const sectionArticles = allArticles.filter((a) => {
    const cat = (a.category || '').toLowerCase();
    return (a.status !== 'draft') && (cat.includes(cleanSection) || cleanSection.includes(cat));
  });

  const displayArticles = sectionArticles.length > 0 ? sectionArticles : allArticles;

  const dynamicPuckData = buildSectionPuckData(cleanSection, title, displayArticles);

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
      <main className="flex-1 w-full">
        <PuckRenderer data={dynamicPuckData} />
      </main>
    </div>
  );
}
