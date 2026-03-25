import { marked } from 'marked';
import TurndownService from 'turndown';

// Configure marked to generate clean HTML
marked.setOptions({
  breaks: true,
  gfm: true,
  // Use 'html' mode to allow raw HTML
  mangle: false,
  headerIds: false,
});

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  preformattedCode: true,
});

export function markdownToHtml(markdown: string): string {
  if (!markdown || typeof markdown !== 'string') {
    console.warn('[markdownToHtml] Empty or invalid markdown input');
    return '<p></p>';
  }

  try {
    // Parse markdown to HTML
    let html = marked.parse(markdown) as string;
    
    // Clean up: remove empty paragraphs, normalize whitespace, and remove newlines between tags
    html = html
      .replace(/<p><\/p>/g, '')
      .replace(/\n+/g, '') // Remove all newlines
      .trim();

    if (!html) {
      console.warn('[markdownToHtml] Parsed HTML is empty');
      return '<p></p>';
    }

    console.log('[markdownToHtml] Conversion success:', {
      inputLength: markdown.length,
      outputLength: html.length,
      output: html.slice(0, 200),
    });

    return html;
  } catch (error) {
    console.error('[markdownToHtml] Conversion error:', error, 'Input:', markdown.slice(0, 100));
    return '<p></p>';
  }
}

export function htmlToMarkdown(html: string): string {
  if (!html || typeof html !== 'string') {
    return '';
  }

  try {
    // Convert HTML back to markdown
    const markdown = turndownService.turndown(html);
    return markdown.trim();
  } catch (error) {
    console.error('Error converting HTML to markdown:', error);
    return '';
  }
}

export function extractPlainText(markdown: string, maxLength: number = 100): string {
  if (!markdown || typeof markdown !== 'string') {
    return '';
  }

  // Remove markdown syntax elements
  let text = markdown
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`[^`]*`/g, '')
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^\)]*\)/g, '$1')
    // Remove reference links [text][ref]
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    // Remove bold/italic
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
    // Remove headings
    .replace(/^#+\s+/gm, '')
    // Remove strikethrough
    .replace(/~~([^~]+)~~/g, '$1')
    // Remove blockquote markers
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^-{3,}|^\*{3,}|^_{3,}$/gm, '')
    // Remove list markers
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    // Collapse multiple spaces/newlines
    .replace(/\s+/g, ' ')
    .trim();

  // Return truncated text
  return text.slice(0, maxLength);
}
