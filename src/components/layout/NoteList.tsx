import React, { useState } from 'react';
import {
  Search, Plus, ChevronLeft, ChevronRight, MoreVertical,
  Trash2, Copy, Clock, Filter, X, SortDesc,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'motion/react';
import { useApp } from '../../store/AppContext';
import { extractPlainText } from '../../lib/markdownToHtml';

interface NoteListProps {
  onNewNote: () => void;
}

type SortKey = 'updatedAt' | 'createdAt' | 'title';

export function NoteList({ onNewNote }: NoteListProps) {
  const {
    filteredNotes, activeNoteId, setActiveNote, searchQuery, setSearchQuery,
    tags, getTagsByIds, noteListCollapsed, setNoteListCollapsed,
    deleteNote, duplicateNote, permanentlyDeleteNote, view, tagFilter,
  } = useApp();
  const [sort, setSort] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [contextMenu, setContextMenu] = useState<{ noteId: string; x: number; y: number } | null>(null);

  const sorted = [...filteredNotes].sort((a, b) => {
    let cmp = 0;
    if (sort === 'title') {
      cmp = a.title.localeCompare(b.title);
    } else {
      cmp = new Date(a[sort]).getTime() - new Date(b[sort]).getTime();
    }
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const viewLabel: Record<string, string> = {
    notes: tagFilter ? `#${tags.find((t) => t.id === tagFilter)?.name ?? 'tag'}` : 'All Notes',
    journal: 'Journal',
    portfolio: 'Portfolio',
    trash: 'Trash',
    inbox: 'Inbox',
  };

  const toggleSort = (key: SortKey) => {
    if (sort === key) setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    else { setSort(key); setSortDir('desc'); }
  };

  const handleContextMenu = (e: React.MouseEvent, noteId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ noteId, x: e.clientX, y: e.clientY });
  };

  if (noteListCollapsed) {
    return (
      <div
        className="flex flex-col items-center py-3 gap-2 flex-shrink-0"
        style={{ width: 40, background: '#0C0C0F', borderRight: '1px solid #2A2A2F' }}
      >
        <button
          onClick={() => setNoteListCollapsed(false)}
          className="p-1.5 rounded transition-colors"
          style={{ color: '#8B8B99' }}
          title="Show Note List"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    );
  }

  const menuActions = contextMenu
    ? [
      {
        icon: <Copy size={12} />, label: 'Duplicate', color: '#F0EDE8',
        action: () => { duplicateNote(contextMenu.noteId); setContextMenu(null); },
      },
      {
        icon: <Clock size={12} />, label: 'View History', color: '#F0EDE8',
        action: () => { setActiveNote(contextMenu.noteId); setContextMenu(null); },
      },
      {
        icon: <Trash2 size={12} />,
        label: view === 'trash' ? 'Delete Forever' : 'Move to Trash',
        color: '#E05454',
        action: () => {
          if (view === 'trash') permanentlyDeleteNote(contextMenu.noteId);
          else deleteNote(contextMenu.noteId);
          setContextMenu(null);
        },
      },
    ]
    : [];

  return (
    <>
      <div
        className="flex flex-col flex-shrink-0 overflow-hidden"
        style={{ width: 300, background: '#0C0C0F', borderRight: '1px solid #2A2A2F' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-3 py-2.5 border-b flex-shrink-0"
          style={{ borderColor: '#2A2A2F' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="text-sm font-semibold"
              style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              {viewLabel[view] ?? 'Notes'}
            </span>
            <span
              className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: '#1F1F24', color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace", fontSize: 10 }}
            >
              {sorted.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => toggleSort(sort === 'updatedAt' ? 'title' : 'updatedAt')}
              className="p-1.5 rounded"
              style={{ color: '#4A4A55' }}
              title="Sort"
              onMouseEnter={(e) => (e.currentTarget.style.color = '#8B8B99')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A55')}
            >
              <SortDesc size={13} />
            </button>
            {view !== 'trash' && (
              <button onClick={onNewNote} className="p-1.5 rounded" style={{ color: '#E8A949' }} title="New Note">
                <Plus size={14} />
              </button>
            )}
            <button
              onClick={() => setNoteListCollapsed(true)}
              className="p-1.5 rounded"
              style={{ color: '#4A4A55' }}
              title="Collapse"
              onMouseEnter={(e) => (e.currentTarget.style.color = '#8B8B99')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A55')}
            >
              <ChevronLeft size={13} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2 flex-shrink-0">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded" style={{ background: '#1F1F24' }}>
            <Search size={13} style={{ color: '#4A4A55', flexShrink: 0 }} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="flex-1 bg-transparent outline-none text-xs"
              style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ color: '#4A4A55' }}>
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Note list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {sorted.length === 0 && (
            <div className="flex flex-col items-center justify-center h-32 gap-2" style={{ color: '#4A4A55' }}>
              <Filter size={20} />
              <span className="text-xs" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {searchQuery ? 'No matching notes' : 'No notes here'}
              </span>
              {view !== 'trash' && !searchQuery && (
                <button
                  onClick={onNewNote}
                  className="text-xs mt-1 px-3 py-1 rounded"
                  style={{ color: '#E8A949', border: '1px solid rgba(232,169,73,0.3)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  + New Note
                </button>
              )}
            </div>
          )}
          {sorted.map((note) => {
            const isActive = note.id === activeNoteId;
            const noteTags = getTagsByIds(note.tags.slice(0, 3));
            const preview = extractPlainText(note.content, 100);

            return (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                <div
                  onClick={() => setActiveNote(note.id)}
                  onContextMenu={(e) => handleContextMenu(e, note.id)}
                  className="px-3 py-3 border-b cursor-pointer transition-colors relative group"
                  style={{
                    borderColor: '#1A1A1E',
                    background: isActive ? 'rgba(232,169,73,0.06)' : 'transparent',
                    borderLeft: isActive ? '2px solid #E8A949' : '2px solid transparent',
                  }}
                  onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = '#131316'; }}
                  onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); handleContextMenu(e, note.id); }}
                    className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: '#4A4A55', background: '#1F1F24' }}
                  >
                    <MoreVertical size={12} />
                  </button>

                  <h3
                    className="text-sm font-semibold mb-1 pr-6 truncate"
                    style={{ color: isActive ? '#F0EDE8' : '#D0CCC7', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {note.title}
                  </h3>

                  {preview && (
                    <p
                      className="text-xs mb-2 line-clamp-2"
                      style={{ color: '#6B6B78', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.5 }}
                    >
                      {preview}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {noteTags.map((tag) => (
                        <span
                          key={tag.id}
                          className="text-xs px-1.5 py-0.5 rounded"
                          style={{ background: '#1F1F24', color: tag.color || '#E8A949', fontSize: 10 }}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {note.contentHiFi && (
                        <span className="text-xs" style={{ color: '#E8A949', fontSize: 10 }} title="Has AI enhancement">
                          ✦
                        </span>
                      )}
                      <span
                        className="text-xs"
                        style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace", fontSize: 10 }}
                      >
                        {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Context menu */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className="fixed z-50 rounded shadow-xl overflow-hidden"
            style={{
              top: contextMenu.y,
              left: contextMenu.x,
              background: '#1F1F24',
              border: '1px solid #2A2A2F',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              minWidth: 160,
            }}
          >
            {menuActions.map((item) => (
              <button
                key={item.label}
                onClick={item.action}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-left transition-colors"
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
    </>
  );
}
