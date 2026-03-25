import React, { useMemo } from 'react';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineMarkdown(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[\[(.+?)\]\]/g, '<span class="backlink-mention">$1</span>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener" class="md-link">$1</a>')
    .replace(/\$\$(.+?)\$\$/g, '<span class="math-inline">$1</span>');
}

function parseMarkdown(text: string): string {
  const lines = text.split('\n');
  let html = '';
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines: string[] = [];
  let inList = false;
  let listType = 'ul';
  let inOrderedList = false;
  let inMathBlock = false;
  let mathLines: string[] = [];
  let tableBuffer: string[] = [];
  let inTable = false;

  const flushList = () => {
    if (inList) { html += `</${listType}>`;  inList = false; }
    if (inOrderedList) { html += '</ol>'; inOrderedList = false; }
  };

  const flushTable = () => {
    if (!inTable || tableBuffer.length < 2) {
      tableBuffer.forEach((l) => { html += `<p>${inlineMarkdown(l)}</p>`; });
      inTable = false;
      tableBuffer = [];
      return;
    }
    const headers = tableBuffer[0].split('|').filter((_, i, a) => i > 0 && i < a.length - 1).map((h) => h.trim());
    const rows = tableBuffer.slice(2).map((r) =>
      r.split('|').filter((_, i, a) => i > 0 && i < a.length - 1).map((c) => c.trim())
    );
    html += '<div class="table-wrapper"><table>';
    html += '<thead><tr>' + headers.map((h) => `<th>${inlineMarkdown(h)}</th>`).join('') + '</tr></thead>';
    html += '<tbody>';
    rows.forEach((row) => {
      html += '<tr>' + row.map((c) => `<td>${inlineMarkdown(c)}</td>`).join('') + '</tr>';
    });
    html += '</tbody></table></div>';
    inTable = false;
    tableBuffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Math blocks
    if (line.trim() === '$$') {
      if (!inMathBlock) {
        inMathBlock = true;
        mathLines = [];
        continue;
      } else {
        inMathBlock = false;
        flushList();
        html += `<div class="math-block"><span class="math-katex">${escapeHtml(mathLines.join('\n'))}</span></div>`;
        continue;
      }
    }
    if (inMathBlock) {
      mathLines.push(line);
      continue;
    }

    // Code blocks
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLang = line.slice(3).trim() || 'text';
        codeLines = [];
        flushList();
        flushTable();
        continue;
      } else {
        inCodeBlock = false;
        const langLabel = codeLang !== 'text' ? codeLang : '';
        html += `<div class="code-block-wrapper"><div class="code-block-header"><span class="code-lang">${escapeHtml(langLabel)}</span></div><pre class="code-block" data-lang="${escapeHtml(codeLang)}"><code>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`;
        continue;
      }
    }
    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    // Table rows
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        flushList();
        inTable = true;
        tableBuffer = [];
      }
      tableBuffer.push(line);
      // Check if next line is separator
      const next = lines[i + 1];
      if (!next || (!next.startsWith('|'))) {
        flushTable();
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Headings
    if (line.startsWith('#### ')) {
      flushList();
      html += `<h4>${inlineMarkdown(line.slice(5))}</h4>`;
    } else if (line.startsWith('### ')) {
      flushList();
      html += `<h3>${inlineMarkdown(line.slice(4))}</h3>`;
    } else if (line.startsWith('## ')) {
      flushList();
      html += `<h2>${inlineMarkdown(line.slice(3))}</h2>`;
    } else if (line.startsWith('# ')) {
      flushList();
      html += `<h1>${inlineMarkdown(line.slice(2))}</h1>`;
    }
    // Blockquote
    else if (line.startsWith('> ')) {
      flushList();
      html += `<blockquote>${inlineMarkdown(line.slice(2))}</blockquote>`;
    }
    // Horizontal rule
    else if (line === '---' || line === '***' || line === '___') {
      flushList();
      html += '<hr />';
    }
    // Checkbox list items
    else if (line.match(/^- \[(x| )\] /i)) {
      const checked = line[3] === 'x' || line[3] === 'X';
      const label = line.slice(6);
      if (!inList) { html += '<ul class="checklist">'; inList = true; listType = 'ul'; }
      html += `<li class="check-item"><span class="checkbox ${checked ? 'checked' : ''}">${checked ? '✓' : ''}</span>${inlineMarkdown(label)}</li>`;
    }
    // Unordered list
    else if (line.match(/^[-*+] /)) {
      if (inOrderedList) { html += '</ol>'; inOrderedList = false; }
      if (!inList) { html += '<ul>'; inList = true; listType = 'ul'; }
      html += `<li>${inlineMarkdown(line.slice(2))}</li>`;
    }
    // Ordered list
    else if (line.match(/^\d+\. /)) {
      if (inList) { html += `</ul>`; inList = false; }
      if (!inOrderedList) { html += '<ol>'; inOrderedList = true; }
      html += `<li>${inlineMarkdown(line.replace(/^\d+\. /, ''))}</li>`;
    }
    // Empty line
    else if (line.trim() === '') {
      flushList();
      html += '<div class="spacer"></div>';
    }
    // Regular paragraph
    else {
      flushList();
      html += `<p>${inlineMarkdown(line)}</p>`;
    }
  }

  flushList();
  if (inTable) flushTable();

  return html;
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const html = useMemo(() => parseMarkdown(content), [content]);

  return (
    <div
      className={`markdown-body ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
