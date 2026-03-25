import React, { useState } from 'react';
import {
  FileText, BookOpen, Briefcase, Trash2, ChevronRight, ChevronDown,
  Tag, Settings, Plus, Inbox, PanelLeftClose, PanelLeft, Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../store/AppContext';
import type { Tag as TagType } from '../../store/types';

interface SidebarProps {
  onNewNote: () => void;
  onShowTagManager: () => void;
}

export function Sidebar({ onNewNote, onShowTagManager }: SidebarProps) {
  const {
    view, setView, tagFilter, setTagFilter, tags, notes,
    sidebarCollapsed, setSidebarCollapsed, setActiveNote, setShowSettingsModal,
  } = useApp();
  const [tagTreeOpen, setTagTreeOpen] = useState(true);
  const [expandedTags, setExpandedTags] = useState<Set<string>>(new Set(['tag_001', 'tag_003']));

  const counts = {
    notes: notes.filter((n) => !n.isDeleted && !n.isInbox).length,
    journal: notes.filter((n) => !n.isDeleted && n.tags.includes('tag_005')).length,
    portfolio: notes.filter((n) => !n.isDeleted && n.tags.includes('tag_006')).length,
    trash: notes.filter((n) => n.isDeleted).length,
    inbox: notes.filter((n) => !n.isDeleted && n.isInbox).length,
  };

  const rootTags = tags.filter((t) => !t.parentId);

  const toggleExpand = (id: string) => {
    setExpandedTags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const navItems = [
    { id: 'notes', label: 'All Notes', icon: <FileText size={14} />, count: counts.notes },
    { id: 'inbox', label: 'Inbox', icon: <Inbox size={14} />, count: counts.inbox },
    { id: 'journal', label: 'Journal', icon: <BookOpen size={14} />, count: counts.journal },
    { id: 'portfolio', label: 'Portfolio', icon: <Briefcase size={14} />, count: counts.portfolio },
    { id: 'trash', label: 'Trash', icon: <Trash2 size={14} />, count: counts.trash },
  ] as const;

  const renderTag = (tag: TagType, depth = 0): React.ReactNode => {
    const children = tags.filter((t) => t.parentId === tag.id);
    const hasChildren = children.length > 0;
    const isExpanded = expandedTags.has(tag.id);
    const isActive = tagFilter === tag.id;
    const noteCount = notes.filter((n) => !n.isDeleted && n.tags.includes(tag.id)).length;

    return (
      <div key={tag.id}>
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer group transition-colors"
          style={{
            paddingLeft: `${8 + depth * 14}px`,
            background: isActive ? 'rgba(232,169,73,0.1)' : 'transparent',
            color: isActive ? '#E8A949' : '#8B8B99',
          }}
          onClick={() => {
            if (tagFilter === tag.id) {
              setTagFilter(null);
            } else {
              setTagFilter(tag.id);
              setView('notes');
              setActiveNote(null);
            }
          }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => { e.stopPropagation(); toggleExpand(tag.id); }}
              className="p-0.5 opacity-60 hover:opacity-100 transition-opacity flex-shrink-0"
            >
              {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
            </button>
          ) : (
            <div className="w-[18px] flex-shrink-0" />
          )}
          <div
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: tag.color || '#E8A949' }}
          />
          <span
            className="text-xs truncate flex-1"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            #{tag.name}
          </span>
          {noteCount > 0 && (
            <span
              className="text-xs flex-shrink-0 opacity-60"
              style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10 }}
            >
              {noteCount}
            </span>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div>{children.map((child) => renderTag(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  if (sidebarCollapsed) {
    return (
      <div
        className="flex flex-col items-center py-3 gap-3 flex-shrink-0"
        style={{
          width: 48,
          background: '#0E0E10',
          borderRight: '1px solid #2A2A2F',
        }}
      >
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="p-2 rounded transition-colors"
          style={{ color: '#8B8B99' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#F0EDE8')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#8B8B99')}
          title="Expand Sidebar"
        >
          <PanelLeft size={16} />
        </button>
        <div className="w-full h-px" style={{ background: '#2A2A2F' }} />
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => { setView(item.id as any); setTagFilter(null); }}
            title={item.label}
            className="p-2 rounded transition-colors relative"
            style={{
              color: view === item.id && !tagFilter ? '#E8A949' : '#8B8B99',
              background: view === item.id && !tagFilter ? 'rgba(232,169,73,0.1)' : 'transparent',
            }}
          >
            {item.icon}
            {item.count > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full text-center flex items-center justify-center"
                style={{ background: '#E8A949', color: '#0E0E10', fontSize: 8, fontWeight: 700 }}
              >
                {item.count > 9 ? '9+' : item.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col flex-shrink-0 overflow-hidden"
      style={{
        width: 240,
        background: '#0E0E10',
        borderRight: '1px solid #2A2A2F',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
        style={{ borderColor: '#2A2A2F' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #E8A949, #C4882A)' }}
          >
            <Sparkles size={12} style={{ color: '#0E0E10' }} />
          </div>
          <span
            className="text-sm font-bold tracking-tight"
            style={{
              color: '#F0EDE8',
              fontFamily: "'Playfair Display', serif",
              letterSpacing: '-0.02em',
            }}
          >
            Moorfa-Notes
          </span>
        </div>
        <button
          onClick={() => setSidebarCollapsed(true)}
          className="p-1 rounded transition-colors"
          style={{ color: '#4A4A55' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#8B8B99')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A55')}
          title="Collapse Sidebar"
        >
          <PanelLeftClose size={14} />
        </button>
      </div>

      {/* New Note button */}
      <div className="px-3 py-2 flex-shrink-0">
        <button
          onClick={onNewNote}
          className="flex items-center gap-2 w-full px-3 py-2 rounded text-sm font-semibold transition-all"
          style={{
            background: 'rgba(232,169,73,0.12)',
            color: '#E8A949',
            border: '1px solid rgba(232,169,73,0.2)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(232,169,73,0.2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(232,169,73,0.12)';
          }}
        >
          <Plus size={14} />
          New Note
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-2 flex-shrink-0">
        {navItems.map((item) => {
          const isActive = view === item.id && !tagFilter;
          return (
            <button
              key={item.id}
              onClick={() => { setView(item.id as any); setTagFilter(null); setActiveNote(null); }}
              className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded text-left transition-colors mb-0.5"
              style={{
                background: isActive ? 'rgba(232,169,73,0.1)' : 'transparent',
                color: isActive ? '#E8A949' : '#8B8B99',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = '#1F1F24';
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              <span className="flex-1 text-xs font-medium">{item.label}</span>
              {item.count > 0 && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                  style={{
                    background: isActive ? 'rgba(232,169,73,0.2)' : '#1F1F24',
                    color: isActive ? '#E8A949' : '#4A4A55',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                  }}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-3 my-2 flex-shrink-0" style={{ height: 1, background: '#1F1F24' }} />

      {/* Tag Tree */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setTagTreeOpen((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setTagTreeOpen((v) => !v);
            }
          }}
          className="group flex items-center gap-1.5 w-full px-2 py-1.5 text-left mb-1"
        >
          {tagTreeOpen ? (
            <ChevronDown size={11} style={{ color: '#4A4A55' }} />
          ) : (
            <ChevronRight size={11} style={{ color: '#4A4A55' }} />
          )}
          <span
            className="text-xs uppercase tracking-widest"
            style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Tags
          </span>
          <div className="flex-1" />
          <button
            onClick={(e) => { e.stopPropagation(); onShowTagManager(); }}
            className="p-0.5 rounded transition-colors opacity-0 group-hover:opacity-100"
            style={{ color: '#4A4A55' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#8B8B99')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#4A4A55')}
            title="Manage Tags"
          >
            <Settings size={11} />
          </button>
        </div>

        <AnimatePresence>
          {tagTreeOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              {rootTags.map((tag) => renderTag(tag))}
              {rootTags.length === 0 && (
                <div
                  className="px-2 py-2 text-xs"
                  style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  No tags yet
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom: Tag manager & settings */}
      <div
        className="flex items-center gap-1 px-3 py-2 border-t flex-shrink-0"
        style={{ borderColor: '#1F1F24' }}
      >
        <button
          onClick={onShowTagManager}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded text-xs transition-colors"
          style={{
            color: '#4A4A55',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#8B8B99';
            (e.currentTarget as HTMLElement).style.background = '#1F1F24';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#4A4A55';
            (e.currentTarget as HTMLElement).style.background = 'transparent';
          }}
        >
          <Tag size={12} />
          Tags
        </button>
        <div className="flex-1" />
        <button
          onClick={() => setShowSettingsModal(true)}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded text-xs transition-colors"
          style={{
            color: '#4A4A55',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#8B8B99';
            (e.currentTarget as HTMLElement).style.background = '#1F1F24';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#4A4A55';
            (e.currentTarget as HTMLElement).style.background = 'transparent';
          }}
          title="Settings"
        >
          <Settings size={12} />
        </button>
      </div>
    </div>
  );
}
