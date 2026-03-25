import React from 'react';
import { FileText } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Modal } from '../ui/Modal';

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
    <Modal isOpen={true} onClose={onClose} variant="dialog" size="xl" animation="scale">
      <Modal.Header
        title="Choose a Template"
        icon={<FileText size={18} style={{ color: '#E8A949' }} />}
        onClose={onClose}
      />

      <Modal.Content padding={false} className="p-5">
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
      </Modal.Content>
    </Modal>
  );
}
