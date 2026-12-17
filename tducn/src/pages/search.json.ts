// ponytail: Enhanced search data endpoint with content snippets & metadata, zero external SaaS dependencies
import { getCollection } from 'astro:content';
import { sortPosts } from '../utils/postRanking';

function stripMarkdown(raw = '') {
  return raw
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '')
    .replace(/\$[^\$]+\$/g, '')
    .replace(/#+\s+/g, '')
    .replace(/[*_`~[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 320);
}

export async function GET() {
  const posts = await getCollection('posts');
  const learnings = await getCollection('learnings');
  const validPosts = sortPosts(posts.filter(post => !post.data.draft), 'newest');
  const validLearnings = learnings
    .filter(item => !item.data.draft)
    .sort((a, b) => a.data.order - b.data.order);

  const postIndex = validPosts.map(post => ({
    title: post.data.title,
    description: post.data.description,
    slug: post.slug,
    url: `/posts/${post.slug}`,
    category: post.data.category,
    tags: post.data.tags || [],
    publishDate: post.data.publishDate.toISOString(),
    content: stripMarkdown(post.body),
  }));

  const learningsIndex = validLearnings.map(entry => ({
    title: entry.data.title,
    description: entry.data.description,
    slug: `learnings-${entry.slug.replace(/\//g, '-')}`,
    url: `/learnings/${entry.slug}`,
    section: `LEARNINGS/${entry.data.track}`,
    category: 'learnings',
    tags: entry.data.tags.length > 0 ? entry.data.tags : ['DSA', 'LeetCode'],
    publishDate: entry.data.publishDate.toISOString(),
    content: stripMarkdown(entry.body),
  }));

  return new Response(JSON.stringify([...postIndex, ...learningsIndex]), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
