import React, { useState } from 'react';
import { X, Clock, RotateCcw, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow, format } from 'date-fns';
import { useApp } from '../../store/AppContext';
import { MarkdownRenderer } from '../editor/MarkdownRenderer';
import type { NoteVersion } from '../../store/types';
import { toast } from 'sonner';

interface VersionHistoryProps {
  noteId: string;
  onClose: () => void;
}

export function VersionHistory({ noteId, onClose }: VersionHistoryProps) {
  const { notes, updateNote } = useApp();
  const note = notes.find((n) => n.id === noteId);
  const [selected, setSelected] = useState<NoteVersion | null>(
    note?.versions[note.versions.length - 1] ?? null
  );

  if (!note) return null;

  const versions = [...note.versions].reverse();

  const handleRestore = (version: NoteVersion) => {
    updateNote(noteId, { content: version.snapshot });
    toast.success(`Restored to version from ${format(new Date(version.timestamp), 'MMM d, HH:mm')}`);
    onClose();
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
          className="w-full max-w-4xl mx-4 rounded-lg overflow-hidden flex"
          style={{
            background: '#16161A',
            border: '1px solid #2A2A2F',
            boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
            maxHeight: '80vh',
          }}
        >
          {/* Left: version list */}
          <div
            className="w-64 flex-shrink-0 flex flex-col border-r overflow-y-auto custom-scrollbar"
            style={{ borderColor: '#2A2A2F' }}
          >
            <div
              className="flex items-center gap-2 px-4 py-3 border-b flex-shrink-0"
              style={{ borderColor: '#2A2A2F' }}
            >
              <Clock size={14} style={{ color: '#E8A949' }} />
              <span
                className="text-sm font-semibold"
                style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Version History
              </span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {versions.length === 0 && (
                <div
                  className="px-4 py-6 text-xs"
                  style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  No versions yet
                </div>
              )}
              {versions.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => setSelected(v)}
                  className="flex flex-col gap-1 w-full px-4 py-3 text-left border-b transition-colors"
                  style={{
                    borderColor: '#1F1F24',
                    background: selected?.id === v.id ? '#2A2A2F' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-medium"
                      style={{
                        background: v.type === 'hifi' ? 'rgba(232,169,73,0.15)' : '#1F1F24',
                        color: v.type === 'hifi' ? '#E8A949' : '#8B8B99',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {v.type === 'hifi' ? '✦ hi-fi' : '◦ lo-fi'}
                    </span>
                    {i === 0 && (
                      <span
                        className="text-xs px-1 py-0.5 rounded"
                        style={{ background: '#1A3A2A', color: '#78C99A', fontSize: 10 }}
                      >
                        current
                      </span>
                    )}
                  </div>
                  <span
                    className="text-xs"
                    style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {v.label || 'Version'}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: '#8B8B99', fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {format(new Date(v.timestamp), 'MMM d, HH:mm')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: version preview */}
          <div className="flex-1 flex flex-col min-w-0">
            <div
              className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
              style={{ borderColor: '#2A2A2F' }}
            >
              <div className="flex items-center gap-3">
                {selected && (
                  <>
                    <span
                      className="text-xs px-2 py-0.5 rounded font-medium"
                      style={{
                        background: selected.type === 'hifi' ? 'rgba(232,169,73,0.15)' : '#1F1F24',
                        color: selected.type === 'hifi' ? '#E8A949' : '#8B8B99',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {selected.type === 'hifi' ? '✦ High-fidelity' : '◦ Low-fidelity'}
                    </span>
                    <span
                      className="text-xs"
                      style={{ color: '#8B8B99', fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {format(new Date(selected.timestamp), 'MMM d, yyyy HH:mm')}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                {selected && (
                  <button
                    onClick={() => handleRestore(selected)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors"
                    style={{
                      background: 'rgba(232,169,73,0.15)',
                      color: '#E8A949',
                      border: '1px solid rgba(232,169,73,0.3)',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <RotateCcw size={12} />
                    Restore
                  </button>
                )}
                <button
                  onClick={onClose}
                  style={{ color: '#8B8B99' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#F0EDE8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#8B8B99')}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              {selected ? (
                <MarkdownRenderer content={selected.snapshot} />
              ) : (
                <div
                  className="text-sm"
                  style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Select a version to preview
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
