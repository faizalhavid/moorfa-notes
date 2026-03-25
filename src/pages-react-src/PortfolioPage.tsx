import React from 'react';
import { Briefcase, Plus, ExternalLink, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../store/AppContext';
import { NoteEditor } from '../components/editor/NoteEditor';

const FALLBACK_COVERS = [
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format',
  'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&auto=format',
  'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=600&auto=format',
  'https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?w=600&auto=format',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format',
];

export function PortfolioPage() {
  const { filteredNotes, activeNoteId, setActiveNote, createNote, activeNote } = useApp();

  const portfolioNotes = [...filteredNotes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleNewPortfolioEntry = () => {
    createNote({
      title: 'Portfolio: New Project',
      content: `## Project: [Name]\n\n**Role**: \n**Duration**: \n\n---\n\n## Overview\n\n## Deliverables\n\n## Outcome\n`,
      tags: ['tag_006'],
    });
  };

  if (activeNoteId && activeNote && activeNote.tags.includes('tag_006')) {
    return (
      <div className="flex-1 flex overflow-hidden">
        {/* Portfolio grid sidebar */}
        <div
          className="w-72 flex-shrink-0 flex flex-col border-r overflow-y-auto custom-scrollbar"
          style={{ borderColor: '#2A2A2F', background: '#0C0C0F' }}
        >
          <div
            className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ borderColor: '#2A2A2F' }}
          >
            <div className="flex items-center gap-2">
              <Briefcase size={14} style={{ color: '#E8A949' }} />
              <span
                className="text-sm font-semibold"
                style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Portfolio
              </span>
            </div>
            <button
              onClick={handleNewPortfolioEntry}
              className="p-1.5 rounded"
              style={{ color: '#E8A949' }}
            >
              <Plus size={14} />
            </button>
          </div>
          {portfolioNotes.map((note, i) => (
            <button
              key={note.id}
              onClick={() => setActiveNote(note.id)}
              className="w-full text-left border-b transition-colors overflow-hidden"
              style={{
                borderColor: '#1A1A1E',
                background: activeNoteId === note.id ? 'rgba(232,169,73,0.06)' : 'transparent',
                borderLeft: activeNoteId === note.id ? '2px solid #E8A949' : '2px solid transparent',
              }}
            >
              {(note.coverImage || FALLBACK_COVERS[i % FALLBACK_COVERS.length]) && (
                <div className="h-16 overflow-hidden">
                  <img
                    src={note.coverImage || FALLBACK_COVERS[i % FALLBACK_COVERS.length]}
                    alt=""
                    className="w-full h-full object-cover opacity-60"
                  />
                </div>
              )}
              <div className="px-3 py-2">
                <p
                  className="text-xs font-medium truncate"
                  style={{ color: '#D0CCC7', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  {note.title}
                </p>
              </div>
            </button>
          ))}
        </div>
        <NoteEditor />
      </div>
    );
  }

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
          <Briefcase size={20} style={{ color: '#E8A949' }} />
          <h1
            className="text-2xl font-bold"
            style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
          >
            Portfolio
          </h1>
          <span
            className="text-sm"
            style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
          >
            {portfolioNotes.length} projects
          </span>
        </div>
        <button
          onClick={handleNewPortfolioEntry}
          className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold"
          style={{
            background: 'rgba(232,169,73,0.12)',
            color: '#E8A949',
            border: '1px solid rgba(232,169,73,0.2)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <Plus size={14} />
          New Project
        </button>
      </div>

      <div className="px-8 py-6">
        {portfolioNotes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Briefcase size={40} style={{ color: '#2A2A2F' }} />
            <p style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              No portfolio entries yet.
            </p>
            <button
              onClick={handleNewPortfolioEntry}
              className="flex items-center gap-2 px-4 py-2 rounded text-sm"
              style={{
                background: 'rgba(232,169,73,0.12)',
                color: '#E8A949',
                border: '1px solid rgba(232,169,73,0.2)',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              <Plus size={14} />
              Add First Project
            </button>
          </div>
        )}

        {portfolioNotes.length > 0 && (
          <div className="grid gap-5 auto-rows-max" style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'
          }}>
            {portfolioNotes.map((note, i) => {
              const cover = note.coverImage || FALLBACK_COVERS[i % FALLBACK_COVERS.length];
              const preview = note.content.replace(/[#*`>\-\[\]]/g, '').trim();

              return (
                <div
                  key={note.id}
                  onClick={() => setActiveNote(note.id)}
                  className="rounded-lg overflow-hidden cursor-pointer transition-all group"
                  style={{
                    background: '#16161A',
                    border: '1px solid #2A2A2F',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#E8A949';
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#2A2A2F';
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                  }}
                >
                  {cover && (
                    <div className="relative overflow-hidden" style={{ height: 180 }}>
                      <img
                        src={cover}
                        alt={note.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(14,14,16,0.8) 0%, transparent 50%)' }}
                      />
                      {note.contentHiFi && (
                        <div
                          className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full"
                          style={{
                            background: 'rgba(232,169,73,0.9)',
                            color: '#0E0E10',
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          <Sparkles size={9} />
                          AI
                        </div>
                      )}
                    </div>
                  )}
                  <div className="p-4">
                    <h3
                      className="text-sm font-semibold mb-2"
                      style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
                    >
                      {note.title}
                    </h3>
                    <p
                      className="text-xs line-clamp-3 mb-3"
                      style={{
                        color: '#6B6B78',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        lineHeight: 1.6,
                      }}
                    >
                      {preview.slice(0, 160)}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs"
                        style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {format(new Date(note.updatedAt), 'MMM yyyy')}
                      </span>
                      <ExternalLink size={13} style={{ color: '#4A4A55' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}