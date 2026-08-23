import { Article } from './types';
import { SEED_ARTICLES_PART1 } from './seedArticlesPart1';
import { SEED_ARTICLES_PART2 } from './seedArticlesPart2';

export const ARTICLES_DATA: Article[] = [
  ...SEED_ARTICLES_PART1,
  ...SEED_ARTICLES_PART2,
];
