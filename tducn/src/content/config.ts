// ponytail: Type-safe Content Collection with zero boilerplate Zod schema
import { defineCollection, z } from 'astro:content';
import { CATEGORY_KEYS } from '../utils/categories';

const postsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(CATEGORY_KEYS),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    pinned: z.boolean().default(false),
    order: z.number().optional(),
    priority: z.number().default(0),
    recommendedFont: z.enum(['sans', 'academic', 'serif']).default('sans'),
    draft: z.boolean().default(false),
    lang: z.enum(['vi', 'en']).default('vi'),
    translationSlug: z.string().optional(),
  }),
});

const learningsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    track: z.string().default('leetcode'),
    kind: z.enum(['overview', 'theory', 'problem']).default('problem'),
    problemId: z.string().optional(),
    difficulty: z.enum(['Foundation', 'Easy', 'Medium', 'Hard']).optional(),
    status: z.enum(['Done', 'In Progress', 'Planned']).default('Done'),
    attempts: z.number().optional(),
    complexity: z.string().optional(),
    patterns: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    order: z.number().default(0),
    recommendedFont: z.enum(['sans', 'academic', 'serif']).default('sans'),
    draft: z.boolean().default(false),
    lang: z.enum(['vi', 'en']).default('vi'),
  }),
});

export const collections = {
  posts: postsCollection,
  learnings: learningsCollection,
};
