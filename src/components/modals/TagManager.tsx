import React, { useState } from 'react';
import { X, Plus, Trash2, Edit3, Check, Tag, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../store/AppContext';
import type { Tag as TagType } from '../../store/types';

interface TagManagerProps {
  onClose: () => void;
}

const TAG_COLORS = ['#E8A949', '#7C9EE8', '#78C99A', '#C97BCE', '#E88A7C', '#7CC9C0', '#F0EDE8'];

export function TagManager({ onClose }: TagManagerProps) {
  const { tags, createTag, updateTag, deleteTag, notes } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAliases, setEditAliases] = useState('');
  const [editColor, setEditColor] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#E8A949');

  const rootTags = tags.filter((t) => !t.parentId);

  const getNoteCount = (tagId: string) =>
    notes.filter((n) => !n.isDeleted && n.tags.includes(tagId)).length;

  const startEdit = (tag: TagType) => {
    setEditingId(tag.id);
    setEditName(tag.name);
    setEditAliases(tag.aliases.join(', '));
    setEditColor(tag.color || '#E8A949');
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateTag(editingId, {
      name: editName.trim().toLowerCase(),
      aliases: editAliases.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean),
      color: editColor,
    });
    setEditingId(null);
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    createTag({
      name: newTagName.trim().toLowerCase(),
      aliases: [],
      parentId: null,
      children: [],
      color: newTagColor,
    });
    setNewTagName('');
    setNewTagColor('#E8A949');
  };

  const renderTagRow = (tag: TagType, depth = 0) => {
    const isEditing = editingId === tag.id;
    const count = getNoteCount(tag.id);
    const children = tags.filter((t) => t.parentId === tag.id);

    return (
      <div key={tag.id}>
        <div
          className="flex items-center gap-3 px-4 py-2 border-b transition-colors"
          style={{
            paddingLeft: `${16 + depth * 20}px`,
            borderColor: '#1F1F24',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = '#1F1F24')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
        >
          {depth > 0 && <ChevronRight size={12} style={{ color: '#4A4A55', flexShrink: 0 }} />}
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ background: tag.color || '#E8A949' }}
          />

          {isEditing ? (
            <div className="flex-1 flex items-center gap-2 flex-wrap">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-transparent outline-none text-sm px-2 py-0.5 rounded w-32"
                style={{
                  color: '#F0EDE8',
                  border: '1px solid #2A2A2F',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
                autoFocus
              />
              <input
                value={editAliases}
                onChange={(e) => setEditAliases(e.target.value)}
                placeholder="aliases (comma-separated)"
                className="bg-transparent outline-none text-xs px-2 py-0.5 rounded flex-1"
                style={{
                  color: '#8B8B99',
                  border: '1px solid #2A2A2F',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              />
              <div className="flex gap-1">
                {TAG_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setEditColor(c)}
                    className="w-4 h-4 rounded-full transition-transform"
                    style={{
                      background: c,
                      transform: editColor === c ? 'scale(1.3)' : 'scale(1)',
                      outline: editColor === c ? `2px solid ${c}` : 'none',
                      outlineOffset: 2,
                    }}
                  />
                ))}
              </div>
              <button
                onClick={saveEdit}
                className="p-1 rounded"
                style={{ color: '#78C99A' }}
              >
                <Check size={14} />
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="p-1 rounded"
                style={{ color: '#8B8B99' }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <span
                  className="text-sm font-medium"
                  style={{ color: tag.color || '#E8A949', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  #{tag.name}
                </span>
                {tag.aliases.length > 0 && (
                  <span className="text-xs" style={{ color: '#4A4A55' }}>
                    · {tag.aliases.slice(0, 2).join(', ')}
                  </span>
                )}
              </div>
              <span
                className="text-xs flex-shrink-0"
                style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
              >
                {count} note{count !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => startEdit(tag)}
                className="p-1 rounded transition-colors opacity-60 hover:opacity-100 flex-shrink-0"
                style={{ color: '#8B8B99' }}
              >
                <Edit3 size={13} />
              </button>
              <button
                onClick={() => deleteTag(tag.id)}
                className="p-1 rounded transition-colors opacity-60 hover:opacity-100 flex-shrink-0"
                style={{ color: '#E05454' }}
              >
                <Trash2 size={13} />
              </button>
            </>
          )}
        </div>
        {children.map((child) => renderTagRow(child, depth + 1))}
      </div>
    );
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={onClose}
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl mx-4 rounded-lg overflow-hidden"
          style={{
            background: '#16161A',
            border: '1px solid #2A2A2F',
            boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-3 px-5 py-3 border-b flex-shrink-0"
            style={{ borderColor: '#2A2A2F' }}
          >
            <Tag size={16} style={{ color: '#E8A949' }} />
            <span
              className="text-sm font-semibold flex-1"
              style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Tag Manager
            </span>
            <span
              className="text-xs"
              style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
            >
              {tags.length} tags
            </span>
            <button onClick={onClose} style={{ color: '#8B8B99' }}>
              <X size={16} />
            </button>
          </div>

          {/* Tag list */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {rootTags.map((tag) => renderTagRow(tag))}
            {tags.length === 0 && (
              <div
                className="px-5 py-8 text-sm text-center"
                style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                No tags yet. Create your first tag below.
              </div>
            )}
          </div>

          {/* Create new tag */}
          <div
            className="flex items-center gap-3 px-4 py-3 border-t flex-shrink-0"
            style={{ borderColor: '#2A2A2F', background: '#131316' }}
          >
            <Plus size={14} style={{ color: '#8B8B99' }} />
            <input
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
              placeholder="New tag name..."
              className="flex-1 bg-transparent outline-none text-sm"
              style={{
                color: '#F0EDE8',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            />
            <div className="flex gap-1">
              {TAG_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewTagColor(c)}
                  className="w-4 h-4 rounded-full transition-transform"
                  style={{
                    background: c,
                    transform: newTagColor === c ? 'scale(1.3)' : 'scale(1)',
                    outline: newTagColor === c ? `2px solid ${c}` : 'none',
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
            <button
              onClick={handleCreateTag}
              disabled={!newTagName.trim()}
              className="px-3 py-1.5 rounded text-xs font-semibold transition-colors"
              style={{
                background: newTagName.trim() ? 'rgba(232,169,73,0.15)' : 'transparent',
                color: newTagName.trim() ? '#E8A949' : '#4A4A55',
                border: '1px solid',
                borderColor: newTagName.trim() ? 'rgba(232,169,73,0.3)' : '#2A2A2F',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              Create
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
