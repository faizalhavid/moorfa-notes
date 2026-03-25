import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MoreVertical, Trash2, Clock, Copy, ExternalLink, X, Link,
  ChevronDown, Sparkles,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Toolbar } from './Toolbar';
import { MarkdownRenderer } from './MarkdownRenderer';
import { TagInput } from '../tags/TagInput';
import { AIEnhancePanel } from '../ai/AIEnhancePanel';
import { VersionHistory } from '../modals/VersionHistory';
import { useApp } from '../../store/AppContext';

export function NoteEditor() {
  const {
    activeNote, updateNote, deleteNote, duplicateNote, getTagsByIds, isSaving,
    lastSaved, triggerAutoSave, notes, setActiveNote,
  } = useApp();

  const [mode, setMode] = useState<'write' | 'preview' | 'split'>('split');
  const [showAI, setShowAI] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [viewingHiFi, setViewingHiFi] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [localContent, setLocalContent] = useState('');
  const [localTitle, setLocalTitle] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeNote) {
      setLocalContent(activeNote.content);
      setLocalTitle(activeNote.title);
      setViewingHiFi(false);
      setShowAI(false);
    }
  }, [activeNote?.id]);

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      setLocalContent(val);
      if (activeNote) {
        triggerAutoSave(activeNote.id, val);
      }
    },
    [activeNote, triggerAutoSave]
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalTitle(val);
    if (activeNote) {
      updateNote(activeNote.id, { title: val }, true);
    }
  };

  const handleTagsChange = (tagIds: string[]) => {
    if (activeNote) {
      updateNote(activeNote.id, { tags: tagIds }, true);
    }
  };

  const handleAIEnhance = () => {
    if (!activeNote?.content?.trim()) {
      toast.error('Write some content first to enhance');
      return;
    }
    setShowAI(true);
  };

  // Keyboard shortcuts in editor
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === 'b') {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const s = ta.selectionStart; const en = ta.selectionEnd;
      const sel = ta.value.substring(s, en) || 'bold';
      const before = ta.value.substring(0, s);
      const after = ta.value.substring(en);
      ta.value = `${before}**${sel}**${after}`;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.selectionStart = s + 2;
      ta.selectionEnd = s + 2 + sel.length;
    }
    if (mod && e.key === 'i') {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const s = ta.selectionStart; const en = ta.selectionEnd;
      const sel = ta.value.substring(s, en) || 'italic';
      ta.value = `${ta.value.substring(0, s)}*${sel}*${ta.value.substring(en)}`;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.selectionStart = s + 1;
      ta.selectionEnd = s + 1 + sel.length;
    }
    // Tab indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const s = ta.selectionStart;
      ta.value = `${ta.value.substring(0, s)}  ${ta.value.substring(s)}`;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.selectionStart = ta.selectionEnd = s + 2;
    }
  };

  // Backlinks
  const backlinkedNotes = activeNote
    ? notes.filter(
        (n) =>
          !n.isDeleted &&
          n.id !== activeNote.id &&
          n.content.includes(`[[${activeNote.title}]]`)
      )
    : [];

  if (!activeNote) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center"
        style={{ background: '#0E0E10' }}
      >
        <div className="text-center max-w-sm">
          <div
            className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
            style={{ background: 'rgba(232,169,73,0.08)', border: '1px solid rgba(232,169,73,0.15)' }}
          >
            <Sparkles size={28} style={{ color: '#E8A949', opacity: 0.7 }} />
          </div>
          <h2
            className="text-xl font-bold mb-2"
            style={{
              color: '#F0EDE8',
              fontFamily: "'Playfair Display', serif",
            }}
          >
            No note selected
          </h2>
          <p
            className="text-sm"
            style={{
              color: '#4A4A55',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              lineHeight: 1.6,
            }}
          >
            Select a note from the list or create a new one to start writing.
          </p>
          <div className="flex items-center justify-center gap-3 mt-4">
            {[
              { key: '⌘K', label: 'Command Palette' },
              { key: '⌘⇧N', label: 'Quick Capture' },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center gap-1.5">
                <kbd
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{
                    background: '#1F1F24',
                    color: '#8B8B99',
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {key}
                </kbd>
                <span className="text-xs" style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const displayContent = viewingHiFi && activeNote.contentHiFi
    ? activeNote.contentHiFi
    : localContent;

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden relative"
      style={{ background: '#0E0E10' }}
    >
      {/* Note Header */}
      <div
        className="flex items-center gap-3 px-5 py-2.5 border-b flex-shrink-0"
        style={{ borderColor: '#2A2A2F' }}
      >
        {/* Title */}
        <input
          ref={titleRef}
          value={localTitle}
          onChange={handleTitleChange}
          className="flex-1 bg-transparent outline-none font-bold"
          style={{
            color: '#F0EDE8',
            fontFamily: "'Playfair Display', serif",
            fontSize: 20,
            letterSpacing: '-0.01em',
          }}
          placeholder="Untitled Note"
        />

        {/* Save indicator */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {isSaving && (
            <span
              className="text-xs"
              style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
            >
              saving...
            </span>
          )}
          {!isSaving && lastSaved && (
            <span
              className="text-xs"
              style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
            >
              saved {format(lastSaved, 'HH:mm')}
            </span>
          )}
        </div>

        {/* HiFi toggle */}
        {activeNote.contentHiFi && (
          <div
            className="flex items-center rounded overflow-hidden flex-shrink-0"
            style={{ border: '1px solid #2A2A2F', background: '#1F1F24' }}
          >
            <button
              onClick={() => setViewingHiFi(false)}
              className="px-2 py-1 text-xs transition-colors"
              style={{
                background: !viewingHiFi ? '#2A2A2F' : 'transparent',
                color: !viewingHiFi ? '#F0EDE8' : '#8B8B99',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Original
            </button>
            <button
              onClick={() => setViewingHiFi(true)}
              className="flex items-center gap-1 px-2 py-1 text-xs transition-colors"
              style={{
                background: viewingHiFi ? 'rgba(232,169,73,0.15)' : 'transparent',
                color: viewingHiFi ? '#E8A949' : '#8B8B99',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              <Sparkles size={10} />
              Enhanced
            </button>
          </div>
        )}

        {/* More menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowMenu((v) => !v)}
            className="p-1.5 rounded transition-colors"
            style={{ color: '#4A4A55' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#8B8B99')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A55')}
          >
            <MoreVertical size={16} />
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
              <div
                className="absolute top-full right-0 mt-1 rounded shadow-xl z-40 overflow-hidden"
                style={{
                  background: '#1F1F24',
                  border: '1px solid #2A2A2F',
                  minWidth: 180,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                }}
              >
                {[
                  {
                    icon: <Clock size={13} />, label: 'Version History', color: '#F0EDE8',
                    action: () => { setShowHistory(true); setShowMenu(false); }
                  },
                  {
                    icon: <Copy size={13} />, label: 'Duplicate Note', color: '#F0EDE8',
                    action: () => { duplicateNote(activeNote.id); setShowMenu(false); }
                  },
                  {
                    icon: <ExternalLink size={13} />, label: 'Copy Link', color: '#F0EDE8',
                    action: () => {
                      navigator.clipboard.writeText(`[[${activeNote.title}]]`);
                      toast.success('Link copied!');
                      setShowMenu(false);
                    }
                  },
                  {
                    icon: <Trash2 size={13} />, label: 'Move to Trash', color: '#E05454',
                    action: () => { deleteNote(activeNote.id); setShowMenu(false); }
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-left transition-colors"
                    style={{ color: item.color, fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = '#2A2A2F')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tags */}
      <div
        className="px-5 py-2 border-b flex-shrink-0"
        style={{ borderColor: '#2A2A2F' }}
      >
        <TagInput
          noteId={activeNote.id}
          tagIds={activeNote.tags}
          onChange={handleTagsChange}
        />
      </div>

      {/* Toolbar */}
      <Toolbar
        textareaRef={textareaRef}
        mode={mode}
        onModeChange={setMode}
        onAIEnhance={handleAIEnhance}
        aiLoading={aiLoading}
      />

      {/* Editor / Preview area */}
      <div className="flex-1 overflow-hidden flex">
        {/* Write mode */}
        {(mode === 'write' || mode === 'split') && !viewingHiFi && (
          <div
            className={`flex flex-col overflow-hidden ${mode === 'split' ? 'flex-1 border-r' : 'flex-1'}`}
            style={{ borderColor: '#2A2A2F' }}
          >
            {mode === 'split' && (
              <div
                className="px-4 py-1 text-xs uppercase tracking-widest border-b flex-shrink-0"
                style={{
                  color: '#4A4A55',
                  borderColor: '#2A2A2F',
                  background: '#0C0C0F',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Write
              </div>
            )}
            <textarea
              ref={textareaRef}
              value={localContent}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className="flex-1 w-full p-5 bg-transparent outline-none resize-none custom-scrollbar"
              style={{
                color: '#C8C4BF',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 13,
                lineHeight: 1.8,
                caretColor: '#E8A949',
              }}
              placeholder="Start writing... (Markdown supported)"
            />
          </div>
        )}

        {/* Preview mode */}
        {(mode === 'preview' || mode === 'split') && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {mode === 'split' && !viewingHiFi && (
              <div
                className="px-4 py-1 text-xs uppercase tracking-widest border-b flex-shrink-0"
                style={{
                  color: '#4A4A55',
                  borderColor: '#2A2A2F',
                  background: '#0C0C0F',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              >
                Preview
              </div>
            )}
            {viewingHiFi && mode === 'split' && (
              <div
                className="px-4 py-1 text-xs border-b flex-shrink-0 flex items-center gap-1.5"
                style={{
                  color: '#E8A949',
                  borderColor: '#2A2A2F',
                  background: '#0C0C0F',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              >
                <Sparkles size={11} />
                AI Enhanced View
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              <MarkdownRenderer content={displayContent} />
              {backlinkedNotes.length > 0 && (
                <div className="mt-8 pt-6 border-t" style={{ borderColor: '#2A2A2F' }}>
                  <h4
                    className="text-xs uppercase tracking-widest mb-3"
                    style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Backlinks — {backlinkedNotes.length} note{backlinkedNotes.length !== 1 ? 's' : ''}
                  </h4>
                  <div className="space-y-2">
                    {backlinkedNotes.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => setActiveNote(n.id)}
                        className="flex items-center gap-2 text-xs px-3 py-2 rounded w-full text-left transition-colors"
                        style={{
                          background: '#1F1F24',
                          color: '#E8A949',
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                        }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = '#2A2A2F')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = '#1F1F24')}
                      >
                        <Link size={11} />
                        {n.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Full preview when in HiFi view and split mode */}
        {viewingHiFi && mode === 'write' && (
          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            <MarkdownRenderer content={displayContent} />
          </div>
        )}
      </div>

      {/* Note metadata footer */}
      <div
        className="flex items-center gap-4 px-5 py-1.5 border-t flex-shrink-0"
        style={{ borderColor: '#2A2A2F', background: '#0C0C0F' }}
      >
        <span
          className="text-xs"
          style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
        >
          Created {format(new Date(activeNote.createdAt), 'MMM d, yyyy')}
        </span>
        <span style={{ color: '#2A2A2F' }}>·</span>
        <span
          className="text-xs"
          style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
        >
          {localContent.split(/\s+/).filter(Boolean).length} words
        </span>
        <span style={{ color: '#2A2A2F' }}>·</span>
        <span
          className="text-xs"
          style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
        >
          {activeNote.versions.length} version{activeNote.versions.length !== 1 ? 's' : ''}
        </span>
        {activeNote.moduleId && (
          <>
            <span style={{ color: '#2A2A2F' }}>·</span>
            <span
              className="text-xs"
              style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
            >
              {activeNote.moduleId}
            </span>
          </>
        )}
      </div>

      {/* AI Enhance Panel (overlay) */}
      {showAI && (
        <AIEnhancePanel
          noteId={activeNote.id}
          originalContent={localContent}
          onClose={() => setShowAI(false)}
        />
      )}

      {/* Version History Modal */}
      {showHistory && (
        <VersionHistory noteId={activeNote.id} onClose={() => setShowHistory(false)} />
      )}
    </div>
  );
}
