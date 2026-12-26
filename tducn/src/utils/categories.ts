// ponytail: Single Source of Truth for all blog categories, zero duplicate strings
export type CategoryKey = 'tech' | 'engineering' | 'math' | 'thoughts' | 'learnings' | 'nckh';

export interface CategoryInfo {
  key: CategoryKey;
  label: string;
  title: string;
  desc: string;
  badgeClasses: string;
}

export const CATEGORIES: Record<CategoryKey, CategoryInfo> = {
  tech: {
    key: 'tech',
    label: 'Tech',
    title: 'Technology & Tools',
    desc: 'Languages, modern developer frameworks, tools, and software engineering practices.',
    badgeClasses: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
  },
  engineering: {
    key: 'engineering',
    label: 'Engineering',
    title: 'Systems & Architecture',
    desc: 'Distributed systems, edge caching, latency reduction, and high-scale architecture.',
    badgeClasses: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80',
  },
  math: {
    key: 'math',
    label: 'Mathematics',
    title: 'Applied Math & Algorithms',
    desc: 'Algorithms, signal processing, probability distributions, and computational mathematics.',
    badgeClasses: 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800/80',
  },
  thoughts: {
    key: 'thoughts',
    label: 'Thoughts',
    title: 'Essays & Reflections',
    desc: 'Notes on software craftsmanship, engineering mindset, and personal observations.',
    badgeClasses: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
  },
  learnings: {
    key: 'learnings',
    label: 'Learnings',
    title: 'Learnings & Study Sessions',
    desc: 'Living study sessions (LEARNINGS/leetcode), mistake-driven logs, C++ systems & DSA foundation theory, and interactive progress tracking.',
    badgeClasses: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80',
  },
  nckh: {
    key: 'nckh',
    label: 'NCKH',
    title: 'Scientific Research Notes (NCKH)',
    desc: 'Daily research logs, primary-source verification audits, model selection gaps, and reading progress for image classification research.',
    badgeClasses: 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/80',
  },
};

export const CATEGORY_KEYS = ['tech', 'engineering', 'math', 'thoughts', 'learnings', 'nckh'] as const;

export const NAV_ITEMS = [
  { slug: 'all', label: 'All', href: '/' },
  { slug: 'tech', label: 'Tech', href: '/category/tech' },
  { slug: 'engineering', label: 'Engineering', href: '/category/engineering' },
  { slug: 'math', label: 'Mathematics', href: '/category/math' },
  { slug: 'thoughts', label: 'Thoughts', href: '/category/thoughts' },
  { slug: 'learnings', label: 'Learnings', href: '/category/learnings' },
  { slug: 'nckh', label: 'NCKH', href: '/category/nckh' },
] as const;
