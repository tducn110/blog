import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('LEARNINGS/leetcode Static Routes, Links & Anchor Integrity', () => {
  const distDir = path.resolve(__dirname, '../../dist');
  const expectedSlugs = [
    'category/learnings/index.html',
    'learnings/index.html',
    'learnings/leetcode/index.html',
    'learnings/leetcode/overview/index.html',
    'learnings/leetcode/0000-core-theory-and-patterns/index.html',
    'learnings/leetcode/0001-two-sum/index.html',
    'learnings/leetcode/0002-add-two-numbers/index.html',
    'learnings/leetcode/0003-longest-substring-without-repeating-characters/index.html',
    'learnings/leetcode/0004-median-of-two-sorted-arrays/index.html',
  ];

  it('should build all 8 LEARNINGS hub, dashboard, and document pages without leftover Obsidian tokens', () => {
    for (const rel of expectedSlugs) {
      const full = path.join(distDir, rel);
      expect(fs.existsSync(full), `Missing built file: ${rel}`).toBe(true);
      const html = fs.readFileSync(full, 'utf8');
      expect(html).not.toContain('[!NOTE]');
      expect(html).not.toContain('[!IMPORTANT]');
      expect(html).not.toContain('href="./');
      expect(html).toContain('Learnings');
    }
  });

  it('should verify every internal /learnings link and #anchor in overview resolves to a real HTML target & heading id', () => {
    const overviewHtml = fs.readFileSync(path.join(distDir, 'learnings/leetcode/overview/index.html'), 'utf8');
    const theoryHtml = fs.readFileSync(path.join(distDir, 'learnings/leetcode/0000-core-theory-and-patterns/index.html'), 'utf8');

    const linkRegex = /href="(\/learnings\/[^"]+)"/g;
    let match: RegExpExecArray | null;
    let checkedAnchors = 0;

    while ((match = linkRegex.exec(overviewHtml)) !== null) {
      const [pathname, hash] = match[1].split('#');
      const cleanPath = pathname.replace(/^\/+|\/+$/g, '');
      const targetFile = path.join(distDir, cleanPath, 'index.html');
      expect(fs.existsSync(targetFile), `Broken internal link: ${pathname}`).toBe(true);

      if (hash && cleanPath === 'learnings/leetcode/0000-core-theory-and-patterns') {
        const decodedId = decodeURIComponent(hash);
        expect(theoryHtml, `Missing heading id="#${decodedId}" in theory page`).toContain(`id="${decodedId}"`);
        checkedAnchors++;
      }
    }

    expect(checkedAnchors).toBeGreaterThanOrEqual(10);
  });

  it('should expose Learnings as a peer category alongside Engineering on Header, Pills & Sidebar, and index all 6 docs in search.json', () => {
    const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const engHtml = fs.readFileSync(path.join(distDir, 'category/engineering/index.html'), 'utf8');
    expect(homeHtml).toContain('href="/category/learnings"');
    expect(engHtml).toContain('href="/category/learnings"');

    const searchItems = JSON.parse(fs.readFileSync(path.join(distDir, 'search.json'), 'utf8'));
    const learningItems = searchItems.filter((i: any) => i.category === 'learnings' && i.section === 'LEARNINGS/leetcode');
    expect(learningItems.length).toBe(6);
  });

  it('should wrap Markdown tables in interactive Table Canvas containers without breaking KaTeX math in tables', () => {
    const overviewHtml = fs.readFileSync(path.join(distDir, 'learnings/leetcode/overview/index.html'), 'utf8');
    expect(overviewHtml).toContain('class="table-canvas-wrapper is-pan-mode"');
    expect(overviewHtml).toContain('data-cols="9"');
    expect(overviewHtml).toContain('data-rows="4"');
    expect(overviewHtml).toContain('data-wide="true"');
    expect(overviewHtml).toContain('btn-table-fullscreen');
    expect(overviewHtml).toContain('class="table-viewport"');

    // Compact table (< 5 cols) should be marked data-wide="false" so toolbar stays hidden when not overflowing
    const twoSumHtml = fs.readFileSync(path.join(distDir, 'learnings/leetcode/0001-two-sum/index.html'), 'utf8');
    expect(twoSumHtml).toContain('data-cols="3"');
    expect(twoSumHtml).toContain('data-wide="false"');

    // Wide table containing KaTeX math in posts/ must preserve KaTeX rendering inside the wrapper
    const cnnHtml = fs.readFileSync(path.join(distDir, 'posts/giai-phau-kien-truc-smallcnn1d-imu-time-series/index.html'), 'utf8');
    expect(cnnHtml).toContain('data-cols="7"');
    expect(cnnHtml).toContain('data-wide="true"');
    expect(cnnHtml).toContain('class="katex"');
  });
});
