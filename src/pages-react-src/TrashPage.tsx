import React from 'react';
import { Trash2, RotateCcw, X, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../store/AppContext';

export function TrashPage() {
  const { filteredNotes, restoreNote, permanentlyDeleteNote, getTagsByIds } = useApp();

  const trashNotes = [...filteredNotes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div
      className="flex-1 overflow-y-auto custom-scrollbar"
      style={{ background: '#0E0E10' }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-8 py-5 border-b"
        style={{ borderColor: '#2A2A2F', background: '#0E0E10' }}
      >
        <div className="flex items-center gap-3">
          <Trash2 size={20} style={{ color: '#E05454' }} />
          <h1
            className="text-2xl font-bold"
            style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
          >
            Trash
          </h1>
          <span
            className="text-sm"
            style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
          >
            {trashNotes.length} deleted
          </span>
        </div>
        {trashNotes.length > 0 && (
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs"
              style={{
                background: 'rgba(224,84,84,0.1)',
                color: '#E05454',
                border: '1px solid rgba(224,84,84,0.2)',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              <AlertTriangle size={12} />
              Auto-purge after 30 days
            </div>
          </div>
        )}
      </div>

      <div className="max-w-3xl mx-auto px-8 py-6">
        {trashNotes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: '#1F1F24' }}
            >
              <Trash2 size={28} style={{ color: '#4A4A55' }} />
            </div>
            <p
              className="text-sm"
              style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Trash is empty
            </p>
          </div>
        )}

        <div className="space-y-3">
          {trashNotes.map((note) => {
            const tags = getTagsByIds(note.tags.slice(0, 3));
            return (
              <div
                key={note.id}
                className="flex items-start gap-4 p-4 rounded-lg"
                style={{
                  background: '#16161A',
                  border: '1px solid #2A2A2F',
                }}
              >
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-sm font-semibold mb-1 truncate"
                    style={{
                      color: '#8B8B99',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      textDecoration: 'line-through',
                    }}
                  >
                    {note.title}
                  </h3>
                  <p
                    className="text-xs mb-2 line-clamp-2"
                    style={{
                      color: '#4A4A55',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      lineHeight: 1.5,
                    }}
                  >
                    {note.content.replace(/[#*`>\-]/g, '').trim().slice(0, 120)}
                  </p>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs"
                      style={{ color: '#3A3A42', fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      Deleted · Last edited {format(new Date(note.updatedAt), 'MMM d, yyyy')}
                    </span>
                    {tags.map((tag) => (
                      <span
                        key={tag.id}
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{
                          background: '#1F1F24',
                          color: '#4A4A55',
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                        }}
                      >
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => restoreNote(note.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors"
                    style={{
                      background: 'rgba(120,201,154,0.1)',
                      color: '#78C99A',
                      border: '1px solid rgba(120,201,154,0.2)',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(120,201,154,0.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(120,201,154,0.1)';
                    }}
                  >
                    <RotateCcw size={11} />
                    Restore
                  </button>
                  <button
                    onClick={() => permanentlyDeleteNote(note.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors"
                    style={{
                      background: 'rgba(224,84,84,0.1)',
                      color: '#E05454',
                      border: '1px solid rgba(224,84,84,0.2)',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(224,84,84,0.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(224,84,84,0.1)';
                    }}
                  >
                    <X size={11} />
                    Delete Forever
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
