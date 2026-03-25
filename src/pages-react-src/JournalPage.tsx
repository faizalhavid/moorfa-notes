import React, { useState } from 'react';
import { BookOpen, Plus, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, isToday, isYesterday, startOfDay, isSameDay } from 'date-fns';
import { useApp } from '../store/AppContext';
import { NoteEditor } from '../components/editor/NoteEditor';
import { MarkdownRenderer } from '../components/editor/MarkdownRenderer';

export function JournalPage() {
  const { filteredNotes, activeNoteId, setActiveNote, createNote, activeNote } = useApp();
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const journalNotes = [...filteredNotes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Group by date
  const grouped: Record<string, typeof journalNotes> = {};
  journalNotes.forEach((note) => {
    const key = format(new Date(note.createdAt), 'yyyy-MM-dd');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(note);
  });

  const dateKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const formatDateHeader = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'EEEE, MMMM d, yyyy');
  };

  const handleNewJournalEntry = () => {
    createNote({
      title: `Journal — ${format(new Date(), 'MMM d, yyyy')}`,
      content: `## ${format(new Date(), 'EEEE, MMMM d yyyy')}\n\n`,
      tags: ['tag_005'],
    });
  };

  if (activeNoteId && activeNote) {
    return (
      <div className="flex-1 flex overflow-hidden">
        {/* Narrow journal list */}
        <div
          className="w-72 flex-shrink-0 flex flex-col border-r overflow-y-auto custom-scrollbar"
          style={{ borderColor: '#2A2A2F', background: '#0C0C0F' }}
        >
          <div
            className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ borderColor: '#2A2A2F' }}
          >
            <div className="flex items-center gap-2">
              <BookOpen size={14} style={{ color: '#E8A949' }} />
              <span
                className="text-sm font-semibold"
                style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Journal
              </span>
            </div>
            <button
              onClick={handleNewJournalEntry}
              className="p-1.5 rounded"
              style={{ color: '#E8A949' }}
            >
              <Plus size={14} />
            </button>
          </div>
          {dateKeys.map((key) => (
            <div key={key}>
              <div
                className="px-4 py-1.5 text-xs"
                style={{
                  color: '#4A4A55',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  background: '#0A0A0D',
                  borderBottom: '1px solid #1A1A1E',
                }}
              >
                {formatDateHeader(key)}
              </div>
              {grouped[key].map((note) => (
                <button
                  key={note.id}
                  onClick={() => setActiveNote(note.id)}
                  className="w-full px-4 py-2.5 text-left border-b transition-colors"
                  style={{
                    borderColor: '#1A1A1E',
                    background: activeNoteId === note.id ? 'rgba(232,169,73,0.06)' : 'transparent',
                    borderLeft: activeNoteId === note.id ? '2px solid #E8A949' : '2px solid transparent',
                  }}
                >
                  <p
                    className="text-xs font-medium truncate"
                    style={{ color: '#D0CCC7', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {note.title}
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {format(new Date(note.createdAt), 'HH:mm')}
                  </p>
                </button>
              ))}
            </div>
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
          <BookOpen size={20} style={{ color: '#E8A949' }} />
          <h1
            className="text-2xl font-bold"
            style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
          >
            Journal
          </h1>
          <span
            className="text-sm"
            style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
          >
            {journalNotes.length} entries
          </span>
        </div>
        <button
          onClick={handleNewJournalEntry}
          className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold"
          style={{
            background: 'rgba(232,169,73,0.12)',
            color: '#E8A949',
            border: '1px solid rgba(232,169,73,0.2)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <Plus size={14} />
          New Entry
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-8 py-6">
        {journalNotes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <BookOpen size={40} style={{ color: '#2A2A2F' }} />
            <p style={{ color: '#4A4A55', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              No journal entries yet. Start writing!
            </p>
            <button
              onClick={handleNewJournalEntry}
              className="flex items-center gap-2 px-4 py-2 rounded text-sm"
              style={{
                background: 'rgba(232,169,73,0.12)',
                color: '#E8A949',
                border: '1px solid rgba(232,169,73,0.2)',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              <Plus size={14} />
              Create First Entry
            </button>
          </div>
        )}

        {dateKeys.map((key) => (
          <div key={key} className="mb-10">
            {/* Date header */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-1 h-10 rounded-full flex-shrink-0"
                style={{ background: 'linear-gradient(to bottom, #E8A949, transparent)' }}
              />
              <div>
                <p
                  className="text-lg font-bold"
                  style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
                >
                  {formatDateHeader(key)}
                </p>
                <p
                  className="text-xs"
                  style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {format(new Date(key), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>

            {/* Notes for this day */}
            <div className="space-y-4 pl-4">
              {grouped[key].map((note) => (
                <div
                  key={note.id}
                  onClick={() => setActiveNote(note.id)}
                  className="p-5 rounded-lg cursor-pointer transition-all"
                  style={{
                    background: '#16161A',
                    border: '1px solid #2A2A2F',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#E8A949';
                    (e.currentTarget as HTMLElement).style.background = '#1A1A1F';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#2A2A2F';
                    (e.currentTarget as HTMLElement).style.background = '#16161A';
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3
                      className="text-base font-semibold"
                      style={{ color: '#F0EDE8', fontFamily: "'Playfair Display', serif" }}
                    >
                      {note.title}
                    </h3>
                    <span
                      className="text-xs flex-shrink-0 ml-3"
                      style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {format(new Date(note.createdAt), 'HH:mm')}
                    </span>
                  </div>
                  <div
                    className="text-sm line-clamp-4"
                    style={{ color: '#6B6B78', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {note.content.replace(/[#*`>\-]/g, '').slice(0, 200)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
