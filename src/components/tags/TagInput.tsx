import React, { useState, useRef, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import type { Tag } from '../../store/types';

interface TagInputProps {
  noteId: string;
  tagIds: string[];
  onChange: (tagIds: string[]) => void;
}

export function TagInput({ noteId, tagIds, onChange }: TagInputProps) {
  const { tags, createTag } = useApp();
  const [inputVal, setInputVal] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentTags = tagIds.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as Tag[];

  const suggestions = tags.filter(
    (t) =>
      !tagIds.includes(t.id) &&
      (t.name.toLowerCase().includes(inputVal.toLowerCase()) ||
        t.aliases.some((a) => a.toLowerCase().includes(inputVal.toLowerCase())))
  ).slice(0, 8);

  const canCreate = inputVal.trim().length > 0 && !tags.some((t) => t.name === inputVal.trim().toLowerCase());

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addTag = (tagId: string) => {
    if (!tagIds.includes(tagId)) {
      onChange([...tagIds, tagId]);
    }
    setInputVal('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const removeTag = (tagId: string) => {
    onChange(tagIds.filter((id) => id !== tagId));
  };

  const handleCreateTag = () => {
    const name = inputVal.trim().toLowerCase();
    if (!name) return;
    const existing = tags.find((t) => t.name === name);
    if (existing) {
      addTag(existing.id);
    } else {
      const newTag = createTag({ name, aliases: [], parentId: null, children: [] });
      addTag(newTag.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length + (canCreate ? 0 : -1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions[highlight]) {
        addTag(suggestions[highlight].id);
      } else if (canCreate) {
        handleCreateTag();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setInputVal('');
    } else if (e.key === 'Backspace' && inputVal === '' && tagIds.length > 0) {
      removeTag(tagIds[tagIds.length - 1]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div
        className="flex flex-wrap items-center gap-1.5 px-2 py-1.5 rounded min-h-[36px] cursor-text"
        style={{ background: '#1F1F24', border: '1px solid #2A2A2F' }}
        onClick={() => inputRef.current?.focus()}
      >
        {currentTags.map((tag) => (
          <span
            key={tag.id}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium"
            style={{
              background: '#2A2A2F',
              color: tag.color || '#E8A949',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            #{tag.name}
            <button
              onClick={(e) => { e.stopPropagation(); removeTag(tag.id); }}
              className="transition-opacity opacity-60 hover:opacity-100 ml-0.5"
              type="button"
            >
              <X size={10} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputVal}
          onChange={(e) => {
            setInputVal(e.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={tagIds.length === 0 ? 'Add tags...' : ''}
          className="flex-1 min-w-[80px] bg-transparent outline-none text-xs"
          style={{
            color: '#F0EDE8',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        />
      </div>

      {open && (inputVal.length > 0 || suggestions.length > 0) && (
        <div
          className="absolute left-0 top-full mt-1 w-64 rounded shadow-xl z-50 overflow-hidden"
          style={{
            background: '#1F1F24',
            border: '1px solid #2A2A2F',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          }}
        >
          {suggestions.map((tag, i) => (
            <button
              key={tag.id}
              onMouseDown={(e) => { e.preventDefault(); addTag(tag.id); }}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-left transition-colors"
              style={{
                background: i === highlight ? '#2A2A2F' : 'transparent',
                color: '#F0EDE8',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
              onMouseEnter={() => setHighlight(i)}
            >
              <span style={{ color: tag.color || '#E8A949' }}>#{tag.name}</span>
              {tag.aliases.length > 0 && (
                <span style={{ color: '#8B8B99' }}>· {tag.aliases[0]}</span>
              )}
            </button>
          ))}
          {canCreate && (
            <button
              onMouseDown={(e) => { e.preventDefault(); handleCreateTag(); }}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-left border-t transition-colors"
              style={{
                borderColor: '#2A2A2F',
                color: '#E8A949',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                background: highlight === suggestions.length ? '#2A2A2F' : 'transparent',
              }}
              onMouseEnter={() => setHighlight(suggestions.length)}
            >
              <Plus size={11} />
              Create tag "<strong>{inputVal.trim()}</strong>"
            </button>
          )}
          {suggestions.length === 0 && !canCreate && (
            <div className="px-3 py-2 text-xs" style={{ color: '#8B8B99' }}>No matching tags</div>
          )}
        </div>
      )}
    </div>
  );
}
