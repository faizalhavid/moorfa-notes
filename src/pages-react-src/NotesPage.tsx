import React, { useState } from 'react';
import { Zap, Plus, BookOpen } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Sidebar } from '../components/layout/Sidebar';
import { NoteList } from '../components/layout/NoteList';
import { NoteEditor } from '../components/editor/NoteEditor';
import { CommandPalette } from '../components/search/CommandPalette';
import { QuickCapture } from '../components/modals/QuickCapture';
import { TagManager } from '../components/modals/TagManager';
import { TemplateModal } from '../components/modals/TemplateModal';
import { SettingsModal } from '../components/modals/SettingsModal';
import { JournalPage } from './JournalPage';
import { PortfolioPage } from './PortfolioPage';
import { TrashPage } from './TrashPage';
import { Toaster } from 'sonner';

export function NotesPage() {
  const {
    view, showCommandPalette, showQuickCapture, setShowQuickCapture,
    showTagManager, setShowTagManager, createNote, setView, setActiveNote,
    filteredNotes, activeNoteId,
  } = useApp();

  const [showTemplates, setShowTemplates] = useState(false);

  const handleNewNote = () => {
    setShowTemplates(true);
  };

  const handleSelectTemplate = (templateId: string | null) => {
    setShowTemplates(false);
    const note = createNote({ templateId: templateId ?? undefined });
    setView('notes');
  };

  const renderMainContent = () => {
    if (view === 'journal') {
      return <JournalPage />;
    }
    if (view === 'portfolio') {
      return <PortfolioPage />;
    }
    if (view === 'trash') {
      return (
        <div className="flex-1 flex overflow-hidden">
          <NoteList onNewNote={handleNewNote} />
          <TrashPage />
        </div>
      );
    }
    // Default: notes / inbox
    return (
      <div className="flex-1 flex overflow-hidden">
        <NoteList onNewNote={handleNewNote} />
        {filteredNotes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center" style={{ background: '#0E0E10' }}>
            <BookOpen size={48} style={{ color: '#8B8B99', marginBottom: '1rem' }} />
            <h2 style={{ color: '#F0EDE8', fontSize: '20px', fontWeight: 600, marginBottom: '0.5rem' }}>
              No notes yet
            </h2>
            <p style={{ color: '#8B8B99', marginBottom: '2rem', maxWidth: '300px', textAlign: 'center' }}>
              Start creating notes to see them here. Use the button below to add your first note.
            </p>
            <button
              onClick={handleNewNote}
              className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition-all"
              style={{
                background: 'linear-gradient(135deg, #E8A949, #C4882A)',
                color: '#0E0E10',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
              }}
            >
              <Plus size={16} />
              Create Note
            </button>
          </div>
        ) : (
          <NoteEditor />
        )}
      </div>
    );
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#0E0E10', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Sidebar */}
      <Sidebar
        onNewNote={handleNewNote}
        onShowTagManager={() => setShowTagManager(true)}
      />

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {renderMainContent()}
      </div>
      {/* Quick capture floating button */}
      <button
        onClick={() => setShowQuickCapture(true)}
        className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full flex items-center justify-center shadow-xl transition-all"
        style={{
          background: 'linear-gradient(135deg, #E8A949, #C4882A)',
          color: '#0E0E10',
          boxShadow: '0 4px 20px rgba(232,169,73,0.4)',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(232,169,73,0.5)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(232,169,73,0.4)';
        }}
        title="Quick Capture (⌘⇧N)"
      >
        <Zap size={18} />
      </button>

      {/* Global overlays */}
      <CommandPalette />
      <QuickCapture />
      <SettingsModal />

      {showTagManager && (
        <TagManager onClose={() => setShowTagManager(false)} />
      )}

      {showTemplates && (
        <TemplateModal
          onClose={() => setShowTemplates(false)}
          onSelect={handleSelectTemplate}
        />
      )}

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1F1F24',
            color: '#F0EDE8',
            border: '1px solid #2A2A2F',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 13,
          },
        }}
      />
    </div>
  );
}
