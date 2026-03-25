import React, { useState, useRef, useEffect } from 'react';
import { X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../store/AppContext';

export function QuickCapture() {
  const { showQuickCapture, setShowQuickCapture, createNote, setView } = useApp();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (showQuickCapture) {
      setContent('');
      setTitle('');
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [showQuickCapture]);

  const save = () => {
    if (!content.trim() && !title.trim()) return;
    createNote({
      title: title.trim() || `Quick Capture — ${new Date().toLocaleString()}`,
      content: content.trim(),
      isInbox: true,
    });
    setShowQuickCapture(false);
    setView('inbox');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      save();
    }
    if (e.key === 'Escape') {
      setShowQuickCapture(false);
    }
  };

  return (
    <AnimatePresence>
      {showQuickCapture && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={() => setShowQuickCapture(false)}
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        >
          <motion.div
            initial={{ scale: 0.93, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.93, opacity: 0, y: 20 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg mx-4 rounded-lg overflow-hidden"
            style={{
              background: '#16161A',
              border: '1px solid #2A2A2F',
              boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center gap-3 px-4 py-3 border-b"
              style={{ borderColor: '#2A2A2F' }}
            >
              <Zap size={15} style={{ color: '#E8A949' }} />
              <span
                className="text-sm font-semibold flex-1"
                style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Quick Capture
              </span>
              <span
                className="text-xs"
                style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
              >
                Saves to Inbox
              </span>
              <button
                onClick={() => setShowQuickCapture(false)}
                style={{ color: '#8B8B99' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#F0EDE8')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8B8B99')}
              >
                <X size={16} />
              </button>
            </div>

            {/* Title */}
            <div className="px-4 pt-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title (optional)"
                className="w-full bg-transparent outline-none text-base font-semibold"
                style={{
                  color: '#F0EDE8',
                  fontFamily: "'Playfair Display', serif",
                }}
                onKeyDown={handleKeyDown}
              />
            </div>

            {/* Content */}
            <div className="px-4 pb-3">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Capture your thought, idea, or note..."
                rows={6}
                className="w-full bg-transparent outline-none resize-none text-sm"
                style={{
                  color: '#C8C4BF',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  lineHeight: 1.7,
                }}
              />
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between px-4 py-3 border-t"
              style={{ borderColor: '#2A2A2F', background: '#131316' }}
            >
              <div className="flex items-center gap-1.5">
                <kbd
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{
                    background: '#2A2A2F',
                    color: '#8B8B99',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                  }}
                >
                  ⌘ Enter
                </kbd>
                <span className="text-xs" style={{ color: '#4A4A55' }}>to save</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowQuickCapture(false)}
                  className="px-3 py-1.5 rounded text-xs"
                  style={{
                    color: '#8B8B99',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={save}
                  disabled={!content.trim() && !title.trim()}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold transition-all"
                  style={{
                    background: content.trim() || title.trim()
                      ? 'linear-gradient(135deg, #E8A949, #C4882A)'
                      : '#2A2A2F',
                    color: content.trim() || title.trim() ? '#0E0E10' : '#8B8B99',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  <Zap size={12} />
                  Save to Inbox
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
