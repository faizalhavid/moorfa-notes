import React from 'react';
import { X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../store/AppContext';

interface TemplateModalProps {
  onClose: () => void;
  onSelect: (templateId: string | null) => void;
}

const MODULE_LABELS: Record<string, string> = {
  moorfa_core: 'Core',
  moorfa_journal: 'Journal',
  moorfa_portfolio: 'Portfolio',
};

export function TemplateModal({ onClose, onSelect }: TemplateModalProps) {
  const { templates } = useApp();

  const grouped = templates.reduce<Record<string, typeof templates>>((acc, t) => {
    const key = t.moduleId;
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={onClose}
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 10 }}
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
            <FileText size={16} style={{ color: '#E8A949' }} />
            <span
              className="text-sm font-semibold flex-1"
              style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Choose a Template
            </span>
            <button onClick={onClose} style={{ color: '#8B8B99' }}>
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            {/* Blank note option */}
            <button
              onClick={() => onSelect(null)}
              className="flex items-start gap-4 w-full p-4 rounded-lg mb-4 text-left transition-all"
              style={{
                background: '#1F1F24',
                border: '1px solid #2A2A2F',
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = '#E8A949')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = '#2A2A2F')}
            >
              <span className="text-2xl leading-none">📄</span>
              <div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Blank Note
                </p>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Start with an empty canvas
                </p>
              </div>
            </button>

            {Object.entries(grouped).map(([moduleId, tmplList]) => (
              <div key={moduleId} className="mb-5">
                <div
                  className="text-xs uppercase tracking-widest mb-2 px-1"
                  style={{
                    color: '#4A4A55',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  {MODULE_LABELS[moduleId] ?? moduleId}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {tmplList.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onSelect(t.id)}
                      className="flex items-start gap-3 p-4 rounded-lg text-left transition-all"
                      style={{
                        background: '#1F1F24',
                        border: '1px solid #2A2A2F',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#E8A949';
                        (e.currentTarget as HTMLElement).style.background = '#242428';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#2A2A2F';
                        (e.currentTarget as HTMLElement).style.background = '#1F1F24';
                      }}
                    >
                      <span className="text-xl leading-none flex-shrink-0">{t.icon}</span>
                      <div className="min-w-0">
                        <p
                          className="text-sm font-medium truncate"
                          style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                        >
                          {t.name}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                        >
                          {t.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
