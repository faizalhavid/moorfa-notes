import React, { useState, useRef, useEffect } from 'react';
import { Zap } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Modal } from '../ui/Modal';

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
    <Modal
      isOpen={showQuickCapture}
      onClose={() => setShowQuickCapture(false)}
      variant="form"
      size="lg"
      animation="scale"
    >
      <Modal.Header>
        <div className="flex items-center gap-2 flex-1">
          <Zap size={16} style={{ color: '#E8A949' }} />
          <span className="text-sm font-semibold" style={{ color: '#F0EDE8' }}>
            Quick Capture
          </span>
          <span
            className="text-xs ml-auto"
            style={{ color: '#4A4A55', fontFamily: "'JetBrains Mono', monospace" }}
          >
            Saves to Inbox
          </span>
        </div>
      </Modal.Header>

      <Modal.Content padding={false}>
        {/* Title */}
        <div className="px-4 pt-4">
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
        <div className="px-4 pb-4">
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
      </Modal.Content>

      <Modal.Footer spacing="normal">
        <div className="flex items-center gap-1.5 mr-auto">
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
      </Modal.Footer>
    </Modal>
  );
}
