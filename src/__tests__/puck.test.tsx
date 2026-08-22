import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { config } from '@/puck.config';
import { formatPublishTime } from '@/lib/dateUtils';
import { ARTICLES_DATA } from '@/lib/articlesData';

describe('BBC News Block Suite & Time Formatter', () => {
  it('formats relative publish timestamps accurately', () => {
    expect(formatPublishTime('2 hrs ago')).toBe('2 hrs ago');
    expect(formatPublishTime('Yesterday')).toBe('Yesterday');

    // Real Date within 24 hours
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    expect(formatPublishTime(fourHoursAgo)).toBe('4 hrs ago');
  });

  it('renders NavbarCard component with branding and ticker', () => {
    const Component = config.components.NavbarCard.render as any;
    render(
      <Component
        brandName="MyNews"
        tagline="Global Edition"
        breakingTicker="BREAKING: Clean Energy Summit Concluded"
        navItem1="Home"
        navItem2="World"
        navItem3="Business"
        navItem4="Science"
        navItem5="Tech"
        navItem6="Reports"
        actionButtonText="Subscribe"
        actionButtonHref="#subscribe"
      />
    );

    expect(screen.getByText('MyNews')).toBeInTheDocument();
    expect(screen.getByText(/Clean Energy Summit Concluded/)).toBeInTheDocument();
  });

  it('renders FooterCard component with newsletter and copyright', () => {
    const Component = config.components.FooterCard.render as any;
    render(
      <Component
        brandName="MyNews Network"
        description="Global journalism"
        newsletterTitle="The Daily Briefing"
        newsletterSubtitle="Subscribe for daily headlines"
        copyrightText="© 2026 MyNews Inc."
        col1Title="Sections"
        col1Link1="World"
        col1Link2="Science"
        col1Link3="Tech"
        col2Title="About & Information"
        col2Link1="About MyNews"
        col2Link2="Editorial Integrity"
        col2Link3="Contact Newsroom"
      />
    );

    expect(screen.getByText('The Daily Briefing')).toBeInTheDocument();
    expect(screen.getByText('© 2026 MyNews Inc.')).toBeInTheDocument();
  });

  it('renders Block1 with Published Blog dropdown stories', () => {
    const Component = config.components.Block1.render as any;
    render(
      <Component
        sectionHeading="Top Stories"
        card1={ARTICLES_DATA[0].slug}
        card2={ARTICLES_DATA[1].slug}
        card3={ARTICLES_DATA[2].slug}
        card4={ARTICLES_DATA[3].slug}
        card5={ARTICLES_DATA[4].slug}
      />
    );

    expect(screen.getByText('Top Stories')).toBeInTheDocument();
    expect(screen.getByText(ARTICLES_DATA[0].title)).toBeInTheDocument();
    expect(screen.getByText(ARTICLES_DATA[1].title)).toBeInTheDocument();
  });
});
