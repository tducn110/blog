// ponytail: Minimalist Astro config with native KaTeX & Shiki, zero unnecessary plugins
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import katex from 'katex';
import { visit, SKIP } from 'unist-util-visit';
import { fromHtml } from 'hast-util-from-html';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

let preRenderedMermaid = {};
try {
  const p = path.resolve('src/utils/preRenderedMermaid.json');
  if (fs.existsSync(p)) {
    preRenderedMermaid = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
} catch (e) {}

function getNodeText(node) {
  if (node.type === 'text') return node.value;
  if (!node.children) return '';
  return node.children.map(getNodeText).join('');
}

function rehypePreRenderMermaid() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'pre') {
        const text = getNodeText(node).trim();
        const hash = crypto.createHash('md5').update(text).digest('hex');
        if (preRenderedMermaid[hash] && parent && typeof index === 'number') {
          const svg = preRenderedMermaid[hash];
          const wrapperHtml = `<div class="mermaid-interactive-wrapper" data-prerendered="true">
  <div class="mermaid-toolbar">
    <div class="mermaid-toolbar-title">
      <span>Diagram View</span>
      <span class="mermaid-status-badge zoom-badge">100%</span>
      <span class="mermaid-status-badge rot-badge">0°</span>
    </div>
    <div class="mermaid-toolbar-controls">
      <button type="button" class="mermaid-btn btn-zoom-in" title="Zoom In (+)">+</button>
      <button type="button" class="mermaid-btn btn-zoom-out" title="Zoom Out (−)">−</button>
      <button type="button" class="mermaid-btn btn-rot-left" title="Rotate Left 90°">↶</button>
      <button type="button" class="mermaid-btn btn-rot-right" title="Rotate Right 90°">↷</button>
      <button type="button" class="mermaid-btn btn-reset" title="Reset View">1:1</button>
      <button type="button" class="mermaid-btn btn-fullscreen" title="Toggle Fullscreen">Max</button>
    </div>
  </div>
  <div class="mermaid-viewport">
    <div class="mermaid-canvas">
      ${svg}
    </div>
  </div>
</div>`;
          const parsed = fromHtml(wrapperHtml, { fragment: true });
          if (parsed.children && parsed.children[0]) {
            parent.children[index] = parsed.children[0];
          }
        }
      }
    });
  };
}

function renderMathInText(str) {
  return str
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
      try {
        return katex.renderToString(tex.trim(), { displayMode: true, output: 'html', throwOnError: false });
      } catch (e) {
        return _;
      }
    })
    .replace(/(^|[^\\])\$([^\$\n]+?)\$/g, (_, prefix, tex) => {
      try {
        return prefix + katex.renderToString(tex.trim(), { displayMode: false, output: 'html', throwOnError: false });
      } catch (e) {
        return _;
      }
    });
}

function rehypeKatexRaw() {
  return (tree) => {
    // 1. Visit raw HTML nodes (callout containers, mcq-cards, tables)
    visit(tree, 'raw', (node) => {
      if (node.value && node.value.includes('$')) {
        node.value = renderMathInText(node.value);
      }
    });

    // 2. Visit regular element text children (e.g. inside <mark> or <span>)
    visit(tree, 'element', (node) => {
      if (['pre', 'code', 'script', 'style'].includes(node.tagName)) return;
      if (node.properties?.className) {
        const cls = Array.isArray(node.properties.className)
          ? node.properties.className
          : String(node.properties.className).split(' ');
        if (cls.includes('katex') || cls.includes('katex-html') || cls.includes('mermaid')) return;
      }
      if (!node.children || node.children.length === 0) return;

      const newChildren = [];
      let modified = false;

      for (const child of node.children) {
        if (child.type === 'text' && child.value && child.value.includes('$')) {
          const rendered = renderMathInText(child.value);
          if (rendered !== child.value) {
            const parsed = fromHtml(rendered, { fragment: true });
            newChildren.push(...parsed.children);
            modified = true;
            continue;
          }
        }
        newChildren.push(child);
      }

      if (modified) {
        node.children = newChildren;
      }
    });
  };
}

function countTableDimensions(tableNode) {
  const findChildren = (el, tag) =>
    (el?.children || []).filter((c) => c.type === 'element' && c.tagName === tag);

  const thead = findChildren(tableNode, 'thead')[0];
  const tbody = findChildren(tableNode, 'tbody')[0];
  const headRows = thead ? findChildren(thead, 'tr') : [];
  const bodyRows = tbody ? findChildren(tbody, 'tr') : [];
  const directRows = findChildren(tableNode, 'tr');

  const firstRow = headRows[0] || bodyRows[0] || directRows[0];
  const cols = firstRow
    ? (firstRow.children || []).filter(
        (c) => c.type === 'element' && (c.tagName === 'th' || c.tagName === 'td')
      ).length
    : 0;
  const rows = tbody ? bodyRows.length : Math.max(0, directRows.length - (thead ? 0 : 1));
  return { cols, rows };
}

function rehypeWrapTables() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent || typeof index !== 'number') return;
      const parentClasses = Array.isArray(parent.properties?.className)
        ? parent.properties.className
        : String(parent.properties?.className || '').split(' ');
      if (parentClasses.includes('table-viewport')) return;

      const { cols, rows } = countTableDimensions(node);
      const isWide = cols >= 5;
      const dimsLabel = cols > 0 && rows > 0 ? `${cols} cols · ${rows} rows` : 'Table';

      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['table-canvas-wrapper', 'is-pan-mode'],
          'data-cols': String(cols),
          'data-rows': String(rows),
          'data-wide': String(isWide),
        },
        children: [
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-toolbar'] },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: { className: ['table-toolbar-title'] },
                children: [
                  { type: 'element', tagName: 'span', properties: {}, children: [{ type: 'text', value: 'Table View' }] },
                  { type: 'element', tagName: 'span', properties: { className: ['table-status-badge'] }, children: [{ type: 'text', value: dimsLabel }] },
                  { type: 'element', tagName: 'span', properties: { className: ['table-status-badge', 'table-scroll-hint'] }, children: [{ type: 'text', value: 'Drag to pan' }] },
                ],
              },
              {
                type: 'element',
                tagName: 'div',
                properties: { className: ['table-toolbar-controls'] },
                children: [
                  {
                    type: 'element',
                    tagName: 'button',
                    properties: {
                      type: 'button',
                      className: ['table-btn', 'btn-table-mode', 'is-active'],
                      'data-mode': 'pan',
                      'aria-pressed': 'true',
                      title: 'Switch between Drag-to-Pan and Text Selection',
                    },
                    children: [{ type: 'text', value: 'Pan' }],
                  },
                  {
                    type: 'element',
                    tagName: 'button',
                    properties: {
                      type: 'button',
                      className: ['table-btn', 'btn-table-scroll-left'],
                      title: 'Scroll left',
                      'aria-label': 'Scroll table left',
                    },
                    children: [{ type: 'text', value: '←' }],
                  },
                  {
                    type: 'element',
                    tagName: 'button',
                    properties: {
                      type: 'button',
                      className: ['table-btn', 'btn-table-scroll-right'],
                      title: 'Scroll right',
                      'aria-label': 'Scroll table right',
                    },
                    children: [{ type: 'text', value: '→' }],
                  },
                  {
                    type: 'element',
                    tagName: 'button',
                    properties: {
                      type: 'button',
                      className: ['table-btn', 'btn-table-fullscreen'],
                      title: 'Toggle fullscreen (Esc to close)',
                      'aria-label': 'Toggle table fullscreen',
                    },
                    children: [{ type: 'text', value: 'Max' }],
                  },
                ],
              },
            ],
          },
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-viewport-shell'] },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: {
                  className: ['table-viewport'],
                  tabIndex: 0,
                  role: 'region',
                  'aria-label': `Scrollable table (${dimsLabel})`,
                },
                children: [node],
              },
            ],
          },
        ],
      };

      return SKIP;
    });
  };
}

export default defineConfig({
  site: 'https://tducn.vercel.app',
  integrations: [tailwind()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      rehypePreRenderMermaid,
      [rehypeKatex, {
        output: 'html',
        strict: false,
        throwOnError: false
      }],
      rehypeKatexRaw,
      rehypeWrapTables
    ],
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true
    }
  }
});
