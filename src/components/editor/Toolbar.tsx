import React from 'react';
import {
  Bold, Italic, Code, Heading1, Heading2, Quote, List, ListOrdered,
  Minus, Image, Link, Sparkles, Eye, Edit3, Hash,
} from 'lucide-react';

interface ToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  mode: 'write' | 'preview' | 'split';
  onModeChange: (mode: 'write' | 'preview' | 'split') => void;
  onAIEnhance: () => void;
  aiLoading: boolean;
}

function insertMarkdown(
  textarea: HTMLTextAreaElement,
  before: string,
  after = '',
  defaultText = 'text'
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.substring(start, end) || defaultText;
  const newText =
    textarea.value.substring(0, start) +
    before +
    selected +
    after +
    textarea.value.substring(end);
  const event = new Event('input', { bubbles: true });
  Object.defineProperty(event, 'target', { value: textarea });
  textarea.value = newText;
  textarea.dispatchEvent(event);
  textarea.selectionStart = start + before.length;
  textarea.selectionEnd = start + before.length + selected.length;
  textarea.focus();
}

function insertLinePrefix(textarea: HTMLTextAreaElement, prefix: string) {
  const start = textarea.selectionStart;
  const lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
  const newText =
    textarea.value.substring(0, lineStart) +
    prefix +
    textarea.value.substring(lineStart);
  const event = new Event('input', { bubbles: true });
  textarea.value = newText;
  textarea.dispatchEvent(event);
  textarea.selectionStart = start + prefix.length;
  textarea.selectionEnd = start + prefix.length;
  textarea.focus();
}

type ToolbarAction = {
  icon: React.ReactNode;
  label: string;
  action: (ta: HTMLTextAreaElement) => void;
  divider?: boolean;
};

export function Toolbar({ textareaRef, mode, onModeChange, onAIEnhance, aiLoading }: ToolbarProps) {
  const ta = () => textareaRef.current;

  const actions: ToolbarAction[] = [
    {
      icon: <Heading1 size={14} />,
      label: 'Heading 1 (Ctrl+1)',
      action: (el) => insertLinePrefix(el, '# '),
    },
    {
      icon: <Heading2 size={14} />,
      label: 'Heading 2 (Ctrl+2)',
      action: (el) => insertLinePrefix(el, '## '),
    },
    {
      icon: <Hash size={14} />,
      label: 'Heading 3',
      action: (el) => insertLinePrefix(el, '### '),
      divider: true,
    },
    {
      icon: <Bold size={14} />,
      label: 'Bold (Ctrl+B)',
      action: (el) => insertMarkdown(el, '**', '**', 'bold text'),
    },
    {
      icon: <Italic size={14} />,
      label: 'Italic (Ctrl+I)',
      action: (el) => insertMarkdown(el, '*', '*', 'italic text'),
    },
    {
      icon: <Code size={14} />,
      label: 'Inline Code',
      action: (el) => insertMarkdown(el, '`', '`', 'code'),
      divider: true,
    },
    {
      icon: <List size={14} />,
      label: 'Bullet List',
      action: (el) => insertLinePrefix(el, '- '),
    },
    {
      icon: <ListOrdered size={14} />,
      label: 'Numbered List',
      action: (el) => insertLinePrefix(el, '1. '),
    },
    {
      icon: <Quote size={14} />,
      label: 'Blockquote',
      action: (el) => insertLinePrefix(el, '> '),
    },
    {
      icon: <Minus size={14} />,
      label: 'Divider',
      action: (el) => {
        const pos = el.selectionStart;
        const newText = el.value.substring(0, pos) + '\n---\n' + el.value.substring(pos);
        el.value = newText;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.selectionStart = pos + 5;
        el.selectionEnd = pos + 5;
        el.focus();
      },
      divider: true,
    },
    {
      icon: <span className="text-xs font-mono font-bold leading-none">∑</span>,
      label: 'Math Block',
      action: (el) => {
        const pos = el.selectionStart;
        const insert = '\n$$\nE = mc^2\n$$\n';
        const newText = el.value.substring(0, pos) + insert + el.value.substring(pos);
        el.value = newText;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.selectionStart = pos + 5;
        el.selectionEnd = pos + 5 + 8;
        el.focus();
      },
    },
    {
      icon: <span className="text-xs font-mono font-bold leading-none">{'```'}</span>,
      label: 'Code Block',
      action: (el) => {
        const pos = el.selectionStart;
        const selected = el.value.substring(el.selectionStart, el.selectionEnd);
        const insert = `\n\`\`\`javascript\n${selected || 'code here'}\n\`\`\`\n`;
        const newText = el.value.substring(0, pos) + insert + el.value.substring(pos);
        el.value = newText;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.focus();
      },
    },
    {
      icon: <Image size={14} />,
      label: 'Image',
      action: (el) => insertMarkdown(el, '![alt text](', ')', 'image-url'),
      divider: true,
    },
    {
      icon: <Link size={14} />,
      label: 'Link',
      action: (el) => insertMarkdown(el, '[', '](url)', 'link text'),
    },
  ];

  return (
    <div
      className="flex items-center gap-0.5 px-3 py-1.5 border-b"
      style={{
        borderColor: '#2A2A2F',
        background: '#16161A',
      }}
    >
      {/* Format actions */}
      <div className="flex items-center gap-0.5 flex-1 flex-wrap">
        {actions.map((action, i) => (
          <React.Fragment key={i}>
            {action.divider && (
              <div className="w-px h-4 mx-1.5 flex-shrink-0" style={{ background: '#2A2A2F' }} />
            )}
            <button
              type="button"
              onClick={() => { const el = ta(); if (el) action.action(el); }}
              title={action.label}
              className="flex items-center justify-center w-7 h-7 rounded transition-colors flex-shrink-0"
              style={{ color: '#8B8B99' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#2A2A2F';
                (e.currentTarget as HTMLButtonElement).style.color = '#F0EDE8';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.color = '#8B8B99';
              }}
            >
              {action.icon}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Mode toggles */}
      <div
        className="flex items-center rounded overflow-hidden flex-shrink-0 mr-2"
        style={{ background: '#1F1F24', border: '1px solid #2A2A2F' }}
      >
        {(['write', 'split', 'preview'] as const).map((m) => (
          <button
            key={m}
            onClick={() => onModeChange(m)}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium transition-colors"
            style={{
              background: mode === m ? '#2A2A2F' : 'transparent',
              color: mode === m ? '#F0EDE8' : '#8B8B99',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            {m === 'write' && <Edit3 size={11} />}
            {m === 'preview' && <Eye size={11} />}
            {m === 'split' && <span style={{ fontSize: 10 }}>⊞</span>}
            <span className="capitalize">{m}</span>
          </button>
        ))}
      </div>

      {/* AI Enhance button */}
      <button
        onClick={onAIEnhance}
        disabled={aiLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all flex-shrink-0"
        style={{
          background: aiLoading ? '#2A2A2F' : 'linear-gradient(135deg, #E8A949, #C4882A)',
          color: aiLoading ? '#8B8B99' : '#0E0E10',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          opacity: aiLoading ? 0.7 : 1,
        }}
      >
        {aiLoading ? (
          <span className="animate-spin text-xs">⟳</span>
        ) : (
          <Sparkles size={12} />
        )}
        {aiLoading ? 'Enhancing...' : '✦ Enhance'}
      </button>
    </div>
  );
}
