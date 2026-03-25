import { useCallback } from 'react';
import {
  Sparkles, Bold, Italic, Code, List, ListOrdered, Heading1, Heading2, Quote, Undo, Redo,
} from 'lucide-react';
import { Editor } from '@tiptap/react';

interface ToolbarProps {
  editor: Editor | null;
  onAIEnhance: () => void;
}

export function Toolbar({ editor, onAIEnhance }: ToolbarProps) {
  if (!editor) {
    return null;
  }

  const buttonClass = 'p-1.5 rounded transition-colors hover:bg-opacity-100';
  const getButtonStyle = (isActive: boolean) => ({
    color: isActive ? '#E8A949' : '#8B8B99',
    background: isActive ? 'rgba(232,169,73,0.15)' : 'transparent',
    border: isActive ? '1px solid rgba(232,169,73,0.3)' : '1px solid transparent',
  });

  const ToolButton = ({
    onClick, isActive, icon: Icon, title,
  }: any) => (
    <button
      onClick={onClick}
      className={buttonClass}
      style={getButtonStyle(isActive)}
      title={title}
      type="button"
    >
      <Icon size={16} />
    </button>
  );

  return (
    <div
      className="flex items-center gap-1 px-5 py-2 border-b flex-shrink-0 flex-wrap"
      style={{
        borderColor: '#2A2A2F',
        background: '#0C0C0F',
      }}
    >
      <div className="flex items-center gap-1 border-r pr-2" style={{ borderColor: '#2A2A2F' }}>
        <span
          className="text-xs uppercase tracking-widest"
          style={{
            color: '#4A4A55',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          Format
        </span>
      </div>

      {/* Text Styling */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        icon={Bold}
        title="Bold (Ctrl+B)"
      />
      <ToolButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        icon={Italic}
        title="Italic (Ctrl+I)"
      />
      <ToolButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
        icon={Code}
        title="Inline Code"
      />

      <div className="w-px h-5 bg-gray-700" style={{ background: '#2A2A2F' }} />

      {/* Headings */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        icon={Heading1}
        title="Heading 1"
      />
      <ToolButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        icon={Heading2}
        title="Heading 2"
      />

      <div className="w-px h-5 bg-gray-700" style={{ background: '#2A2A2F' }} />

      {/* Lists */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        icon={List}
        title="Bullet List"
      />
      <ToolButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        icon={ListOrdered}
        title="Ordered List"
      />

      <div className="w-px h-5 bg-gray-700" style={{ background: '#2A2A2F' }} />

      {/* Blocks */}
      <ToolButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        icon={Quote}
        title="Quote"
      />

      <div className="w-px h-5 bg-gray-700" style={{ background: '#2A2A2F' }} />

      {/* History */}
      <ToolButton
        onClick={() => editor.chain().focus().undo().run()}
        isActive={false}
        icon={Undo}
        title="Undo (Ctrl+Z)"
      />
      <ToolButton
        onClick={() => editor.chain().focus().redo().run()}
        isActive={false}
        icon={Redo}
        title="Redo (Ctrl+Y)"
      />

      <div className="w-px h-5 bg-gray-700 ml-auto" style={{ background: '#2A2A2F' }} />

      {/* AI */}
      <button
        onClick={onAIEnhance}
        className="flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-colors"
        style={{
          color: '#E8A949',
          background: 'rgba(232,169,73,0.08)',
          border: '1px solid rgba(232,169,73,0.2)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(232,169,73,0.15)')}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'rgba(232,169,73,0.08)')}
        type="button"
      >
        <Sparkles size={13} />
        Enhance
      </button>
    </div>
  );
}
