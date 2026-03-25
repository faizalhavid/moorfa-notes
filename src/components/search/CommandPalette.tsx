import React, { useState, useEffect, useRef, useMemo } from 'react';
import Fuse from 'fuse.js';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, FileText, Tag, Trash2, BookOpen, Briefcase, Plus,
  Clock, ArrowRight, X, Inbox
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import type { Note, Tag as TagType } from '../../store/types';

interface CommandItem {
  id: string;
  type: 'note' | 'tag' | 'action' | 'page';
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandPalette() {
  const {
    notes, tags, showCommandPalette, setShowCommandPalette,
    setActiveNote, setView, createNote, setTagFilter
  } = useApp();
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showCommandPalette) {
      setQuery('');
      setHighlight(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [showCommandPalette]);

  const allItems = useMemo<CommandItem[]>(() => {
    const noteItems: CommandItem[] = notes
      .filter((n) => !n.isDeleted)
      .map((note) => ({
        id: note.id,
        type: 'note' as const,
        label: note.title,
        subtitle: note.content.slice(0, 60).replace(/[#*`]/g, '').trim() + '…',
        icon: <FileText size={14} />,
        action: () => {
          setActiveNote(note.id);
          setView('notes');
          setShowCommandPalette(false);
        },
      }));

    const tagItems: CommandItem[] = tags.map((tag) => ({
      id: tag.id,
      type: 'tag' as const,
      label: `#${tag.name}`,
      subtitle: tag.aliases.length > 0 ? `Aliases: ${tag.aliases.join(', ')}` : undefined,
      icon: <Tag size={14} />,
      action: () => {
        setTagFilter(tag.id);
        setView('notes');
        setShowCommandPalette(false);
      },
    }));

    const pages: CommandItem[] = [
      {
        id: 'page_notes', type: 'page', label: 'All Notes', icon: <FileText size={14} />,
        action: () => { setView('notes'); setTagFilter(null); setShowCommandPalette(false); }
      },
      {
        id: 'page_journal', type: 'page', label: 'Journal', icon: <BookOpen size={14} />,
        action: () => { setView('journal'); setShowCommandPalette(false); }
      },
      {
        id: 'page_portfolio', type: 'page', label: 'Portfolio', icon: <Briefcase size={14} />,
        action: () => { setView('portfolio'); setShowCommandPalette(false); }
      },
      {
        id: 'page_trash', type: 'page', label: 'Trash', icon: <Trash2 size={14} />,
        action: () => { setView('trash'); setShowCommandPalette(false); }
      },
      {
        id: 'page_inbox', type: 'page', label: 'Inbox', icon: <Inbox size={14} />,
        action: () => { setView('inbox'); setShowCommandPalette(false); }
      },
    ];

    const actions: CommandItem[] = [
      {
        id: 'action_new', type: 'action', label: 'New Note', subtitle: 'Create a blank note',
        icon: <Plus size={14} />,
        action: () => { createNote(); setView('notes'); setShowCommandPalette(false); }
      },
    ];

    return [...actions, ...pages, ...noteItems, ...tagItems];
  }, [notes, tags]);

  const filtered = useMemo(() => {
    if (!query.trim()) return allItems.slice(0, 12);
    const fuse = new Fuse(allItems, {
      keys: ['label', 'subtitle'],
      threshold: 0.4,
      includeScore: true,
    });
    return fuse.search(query).map((r) => r.item).slice(0, 12);
  }, [query, allItems]);

  const groupedItems = useMemo(() => {
    const groups: { label: string; items: CommandItem[] }[] = [];
    const actions = filtered.filter((i) => i.type === 'action');
    const pages = filtered.filter((i) => i.type === 'page');
    const notes = filtered.filter((i) => i.type === 'note');
    const tags = filtered.filter((i) => i.type === 'tag');
    if (actions.length) groups.push({ label: 'Actions', items: actions });
    if (pages.length) groups.push({ label: 'Pages', items: pages });
    if (notes.length) groups.push({ label: 'Notes', items: notes });
    if (tags.length) groups.push({ label: 'Tags', items: tags });
    return groups;
  }, [filtered]);

  // Flat list for keyboard nav
  const flatItems = groupedItems.flatMap((g) => g.items);

  useEffect(() => {
    setHighlight(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % Math.max(flatItems.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h - 1 + flatItems.length) % Math.max(flatItems.length, 1));
    } else if (e.key === 'Enter') {
      flatItems[highlight]?.action();
    } else if (e.key === 'Escape') {
      setShowCommandPalette(false);
    }
  };

  const typeColor: Record<string, string> = {
    action: '#E8A949',
    page: '#7C9EE8',
    note: '#F0EDE8',
    tag: '#78C99A',
  };

  return (
    <AnimatePresence>
      {showCommandPalette && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh]"
          onClick={() => setShowCommandPalette(false)}
          style={{ backdropFilter: 'blur(4px)', background: 'rgba(0,0,0,0.6)' }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: -10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -10 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-lg overflow-hidden shadow-2xl"
            style={{
              background: '#16161A',
              border: '1px solid #2A2A2F',
              boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
            }}
          >
            {/* Search input */}
            <div
              className="flex items-center gap-3 px-4 py-3 border-b"
              style={{ borderColor: '#2A2A2F' }}
            >
              <Search size={16} style={{ color: '#8B8B99', flexShrink: 0 }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search notes, tags, pages, actions..."
                className="flex-1 bg-transparent outline-none text-sm"
                style={{
                  color: '#F0EDE8',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              />
              {query && (
                <button onClick={() => setQuery('')} style={{ color: '#8B8B99' }}>
                  <X size={14} />
                </button>
              )}
              <kbd
                className="text-xs px-1.5 py-0.5 rounded"
                style={{
                  background: '#2A2A2F',
                  color: '#8B8B99',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                }}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {groupedItems.length === 0 && (
                <div
                  className="px-4 py-8 text-center text-sm"
                  style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  No results for "{query}"
                </div>
              )}
              {(() => {
                let globalIdx = 0;
                return groupedItems.map((group) => (
                  <div key={group.label}>
                    <div
                      className="px-4 py-1.5 text-xs uppercase tracking-widest"
                      style={{
                        color: '#4A4A55',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        borderTop: '1px solid #1F1F24',
                      }}
                    >
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const idx = globalIdx++;
                      const isActive = idx === highlight;
                      return (
                        <button
                          key={item.id}
                          onClick={item.action}
                          onMouseEnter={() => setHighlight(idx)}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors"
                          style={{
                            background: isActive ? '#2A2A2F' : 'transparent',
                            color: isActive ? '#F0EDE8' : '#8B8B99',
                          }}
                        >
                          <span style={{ color: typeColor[item.type] ?? '#8B8B99', flexShrink: 0 }}>
                            {item.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span
                              className="block text-sm truncate"
                              style={{
                                color: '#F0EDE8',
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                              }}
                            >
                              {item.label}
                            </span>
                            {item.subtitle && (
                              <span
                                className="block text-xs truncate mt-0.5"
                                style={{ color: '#8B8B99' }}
                              >
                                {item.subtitle}
                              </span>
                            )}
                          </div>
                          {isActive && <ArrowRight size={14} style={{ color: '#8B8B99', flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                ));
              })()}
            </div>

            {/* Footer */}
            <div
              className="flex items-center gap-4 px-4 py-2 border-t"
              style={{ borderColor: '#2A2A2F', background: '#131316' }}
            >
              {[
                { key: '↑↓', label: 'navigate' },
                { key: '↵', label: 'select' },
                { key: 'ESC', label: 'close' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-1.5">
                  <kbd
                    className="text-xs px-1.5 py-0.5 rounded"
                    style={{
                      background: '#2A2A2F',
                      color: '#8B8B99',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                    }}
                  >
                    {key}
                  </kbd>
                  <span className="text-xs" style={{ color: '#4A4A55' }}>
                    {label}
                  </span>
                </div>
              ))}
              <div className="flex-1" />
              <span
                className="text-xs"
                style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Moorfa-Notes
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
