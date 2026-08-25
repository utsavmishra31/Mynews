'use client';

import type { Config } from '@measured/puck';
import {
  PuckImageUploadField,
  PuckCategoryDropdownField,
  PuckAuthorDropdownField,
  PuckNavbarSectionPositionsField,
  getAuthorProfile,
  publishedBlogOptions,
  resolveStory,
  getCardLink,
  getNavHref,
} from './components/puck/fields/PuckFields';
import { NavbarCardBlock, NavbarCardProps } from './components/puck/blocks/NavbarCardBlock';
import { FooterCardBlock, FooterCardProps } from './components/puck/blocks/FooterCardBlock';
import { BlogPageLayoutBlock, BlogPageLayoutProps } from './components/puck/blocks/BlogPageLayoutBlock';
import {
  BlogRecommendationsCardBlock,
  BlogRecommendationsCardProps,
} from './components/puck/blocks/BlogRecommendationsCardBlock';
import { SectionPageLayoutBlock, SectionPageLayoutProps } from './components/puck/blocks/SectionPageLayoutBlock';
import { AuthorPageLayoutBlock, AuthorPageLayoutProps } from './components/puck/blocks/AuthorPageLayoutBlock';
import { ContactPageLayoutBlock, ContactPageLayoutProps } from './components/puck/blocks/ContactPageLayoutBlock';
import { SignInPageLayoutBlock, SignInPageLayoutProps } from './components/puck/blocks/SignInPageLayoutBlock';
import { Block1, Block2, Block3, Block4, Block5, HomeBlockProps } from './components/puck/blocks/HomeNewsBlocks';

// Re-export fields and utility functions for backward compatibility
export {
  PuckImageUploadField,
  PuckCategoryDropdownField,
  PuckAuthorDropdownField,
  PuckNavbarSectionPositionsField,
  getAuthorProfile,
  publishedBlogOptions,
  resolveStory,
  getCardLink,
  getNavHref,
};

export type CardData = {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  publishedAt: string;
  href?: string;
  slug?: string;
};

export type ComponentProps = {
  NavbarCard: NavbarCardProps;
  FooterCard: FooterCardProps;
  BlogPageLayout: BlogPageLayoutProps;
  BlogRecommendationsCard: BlogRecommendationsCardProps;
  SectionPageLayout: SectionPageLayoutProps;
  AuthorPageLayout: AuthorPageLayoutProps;
  ContactPageLayout: ContactPageLayoutProps;
  SignInPageLayout: SignInPageLayoutProps;
  Block1: HomeBlockProps;
  Block2: HomeBlockProps;
  Block3: HomeBlockProps;
  Block4: HomeBlockProps;
  Block5: HomeBlockProps;
};

export const config: Config<ComponentProps> = {
  components: {
    NavbarCard: NavbarCardBlock as any,
    FooterCard: FooterCardBlock as any,
    BlogPageLayout: BlogPageLayoutBlock as any,
    BlogRecommendationsCard: BlogRecommendationsCardBlock as any,
    SectionPageLayout: SectionPageLayoutBlock as any,
    AuthorPageLayout: AuthorPageLayoutBlock as any,
    ContactPageLayout: ContactPageLayoutBlock as any,
    SignInPageLayout: SignInPageLayoutBlock as any,
    Block1: Block1 as any,
    Block2: Block2 as any,
    Block3: Block3 as any,
    Block4: Block4 as any,
    Block5: Block5 as any,
  },
};
