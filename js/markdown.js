/* ════════════════════════════════════════════════════════════════════
   markdown.js — Lightweight Markdown renderer (zero dependencies)
   Supports: headers, bold, italic, code, links, lists, blockquotes,
   horizontal rules, strikethrough, tables, and line breaks.
   ════════════════════════════════════════════════════════════════════ */

const Markdown = {

  render(md) {
    if (!md || !md.trim()) return '<p style="color:var(--muted)">Nothing to preview yet.</p>';

    const lines = md.split('\n');
    let html = '';
    let inCodeBlock = false;
    let inList = false;
    let listType = '';
    let inTable = false;
    let tableHeader = false;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];

      // Code block toggle
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          html += '</code></pre>\n';
          inCodeBlock = false;
        } else {
          html += '<pre><code>';
          inCodeBlock = true;
        }
        continue;
      }
      if (inCodeBlock) {
        html += this.esc(line) + '\n';
        continue;
      }

      // Horizontal rule
      if (/^---+\s*$/.test(line) || /^\*\*\*+\s*$/.test(line)) {
        if (inList) { html += `</${listType}>\n`; inList = false; }
        html += '<hr>\n';
        continue;
      }

      // Headers
      const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (hMatch) {
        if (inList) { html += `</${listType}>\n`; inList = false; }
        const level = hMatch[1].length;
        html += `<h${level}>${this.inline(hMatch[2])}</h${level}>\n`;
        continue;
      }

      // Blockquote
      if (line.startsWith('> ')) {
        if (inList) { html += `</${listType}>\n`; inList = false; }
        html += `<blockquote>${this.inline(line.slice(2))}</blockquote>\n`;
        continue;
      }

      // Table detection (line with | and next line with |---|)
      if (line.includes('|') && i + 1 < lines.length && /^\|[\s-:|]+\|/.test(lines[i + 1])) {
        if (inList) { html += `</${listType}>\n`; inList = false; }
        if (!inTable) {
          html += '<table>\n';
          inTable = true;
          tableHeader = true;
        }
        if (tableHeader) {
          const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
          html += '<thead><tr>' + cells.map(c => `<th>${this.inline(c)}</th>`).join('') + '</tr></thead><tbody>\n';
          i++; // skip separator line
          tableHeader = false;
        } else {
          const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
          html += '<tr>' + cells.map(c => `<td>${this.inline(c)}</td>`).join('') + '</tr>\n';
        }
        continue;
      }
      if (inTable && !line.includes('|')) {
        html += '</tbody></table>\n';
        inTable = false;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(line)) {
        if (!inList || listType !== 'ul') {
          if (inList) html += `</${listType}>\n`;
          html += '<ul>\n';
          inList = true;
          listType = 'ul';
        }
        html += `<li>${this.inline(line.replace(/^[-*+]\s+/, ''))}</li>\n`;
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        if (!inList || listType !== 'ol') {
          if (inList) html += `</${listType}>\n`;
          html += '<ol>\n';
          inList = true;
          listType = 'ol';
        }
        html += `<li>${this.inline(line.replace(/^\d+\.\s+/, ''))}</li>\n`;
        continue;
      }

      // Close list if we were in one
      if (inList && line.trim() === '') {
        html += `</${listType}>\n`;
        inList = false;
      }

      // Empty line
      if (line.trim() === '') {
        continue;
      }

      // Regular paragraph
      if (!inList) {
        html += `<p>${this.inline(line)}</p>\n`;
      }
    }

    // Close open elements
    if (inCodeBlock) html += '</code></pre>\n';
    if (inList) html += `</${listType}>\n`;
    if (inTable) html += '</tbody></table>\n';

    return html;
  },

  /* Inline formatting */
  inline(text) {
    let s = this.esc(text);
    // Bold
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic
    s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Strikethrough
    s = s.replace(/~~(.+?)~~/g, '<del>$1</del>');
    // Inline code
    s = s.replace(/`(.+?)`/g, '<code>$1</code>');
    // Links
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return s;
  },

  esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  },
};