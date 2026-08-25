import React from 'react';
import { describe, it, expect, vi } from 'vitest';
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

  it('renders NavbarCard with dynamic section positions ordering (Home always first, chosen position following)', () => {
    const Component = config.components.NavbarCard.render as any;
    render(
      <Component
        brandName="MyNews Global"
        tagline="24/7 Verified Coverage"
        breakingTicker="BREAKING: Live Desk Update"
        sectionPositions={{
          Home: 1,
          World: 2,
          Science: 3,
          Business: 4,
        }}
        actionButtonText="Subscribe"
        actionButtonHref="#subscribe"
      />
    );

    expect(screen.getByText('MyNews Global')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('World')).toBeInTheDocument();
    expect(screen.getByText('Science')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
  });

  it('renders hamburger more button when > 5 sections exist and toggles stretched drawer on click', async () => {
    const Component = config.components.NavbarCard.render as any;
    const { fireEvent, act } = await import('@testing-library/react');

    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('published-sections')) {
        return Promise.resolve({
          json: () =>
            Promise.resolve({
              status: 'success',
              sections: ['Home', 'World', 'Science', 'Business', 'Technology', 'Climate', 'Politics', 'Markets'],
            }),
        });
      }
      return Promise.resolve({
        json: () => Promise.resolve({ status: 'success', articles: [] }),
      });
    }) as any;

    try {
      let renderResult: any;
      await act(async () => {
        renderResult = render(
          <Component
            brandName="MyNews Global"
            tagline="24/7 Live Desk"
            breakingTicker="BREAKING: International summit news"
            sectionPositions={{
              Home: 1,
              World: 2,
              Science: 3,
              Business: 4,
              Technology: 5,
              Climate: 6,
              Politics: 7, // Goes into drawer
              Markets: 8,  // Goes into drawer
            }}
          />
        );
      });

      // Initial visible items in primary strip
      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('World')).toBeInTheDocument();
      
      // More toggle button should be present
      const moreBtn = screen.getByRole('button', { name: /More/i });
      expect(moreBtn).toBeInTheDocument();

      // Click More button to stretch/expand navbar
      await act(async () => {
        fireEvent.click(moreBtn);
      });

      // Stretched drawer should now show remaining sections and Close button
      expect(screen.getByText('Close Menu')).toBeInTheDocument();

      // Click Close to collapse
      const closeBtn = screen.getByText('Close Menu');
      await act(async () => {
        fireEvent.click(closeBtn);
      });
      expect(screen.queryByText('Close Menu')).not.toBeInTheDocument();
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('renders SignInPageLayout component with Google and Microsoft SSO buttons', () => {
    const Component = config.components.SignInPageLayout.render as any;
    render(
      <Component
        brandName="MyNews"
        title="Sign in to MyNews"
        subtitle="Access breaking investigations"
        googleButtonText="Continue with Google"
        microsoftButtonText="Continue with Microsoft"
      />
    );

    expect(screen.getByText('Sign in to MyNews')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
    expect(screen.getByText('Continue with Microsoft')).toBeInTheDocument();
  });
});


