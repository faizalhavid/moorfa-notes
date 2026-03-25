import React, { useState, useEffect, useMemo } from 'react';
import { X, Check, RefreshCw, ChevronLeft, Sparkles, Copy, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { MarkdownRenderer } from '../editor/MarkdownRenderer';
import { useApp } from '../../store/AppContext';

interface AIEnhancePanelProps {
  noteId: string;
  originalContent: string;
  onClose: () => void;
}

export function AIEnhancePanel({ noteId, originalContent, onClose }: AIEnhancePanelProps) {
  const supabaseConfig = useMemo(() => {
    const url = import.meta.env.PUBLIC_SUPABASE_URL || 'https://tvleoswrknpwpteocgfj.supabase.co';
    const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY || '';
    return { url, key };
  }, []);

  const BASE = `${supabaseConfig.url}/functions/v1/make-server-4745f01b`;
  const HEADERS = { 'Content-Type': 'application/json', Authorization: `Bearer ${supabaseConfig.key}` };
  const { acceptEnhancement, activeNote } = useApp();
  const [enhanced, setEnhanced] = useState<string | null>(null);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editedEnhanced, setEditedEnhanced] = useState('');
  const [editMode, setEditMode] = useState(false);

  const enhance = async () => {
    setLoading(true);
    setError(null);
    setSuggestedTags([]);
    try {
      // Call enhance and tag-suggest in parallel
      const [enhanceRes, tagRes] = await Promise.allSettled([
        fetch(`${BASE}/ai/enhance`, {
          method: 'POST',
          headers: HEADERS,
          body: JSON.stringify({ content: originalContent }),
        }),
        fetch(`${BASE}/ai/suggest-tags`, {
          method: 'POST',
          headers: HEADERS,
          body: JSON.stringify({
            content: originalContent,
            title: activeNote?.title,
            existingTags: activeNote?.tags ?? [],
          }),
        }),
      ]);

      if (enhanceRes.status === 'rejected') throw new Error('Network error calling enhance API');
      const res = enhanceRes.value;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error ${res.status}`);
      }
      const data = await res.json();
      setEditedEnhanced(data.enhanced);

      // Tag suggestions (non-critical, fail silently)
      if (tagRes.status === 'fulfilled' && tagRes.value.ok) {
        const tagData = await tagRes.value.json().catch(() => ({}));
        setSuggestedTags(tagData.suggestedTags || []);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to enhance content');
      console.error('AI enhance error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { enhance(); }, []);

  const handleAccept = () => {
    acceptEnhancement(noteId, editedEnhanced);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="absolute inset-0 flex flex-col z-20"
        style={{ background: '#0E0E10', borderLeft: '1px solid #2A2A2F' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-3 border-b flex-shrink-0" style={{ borderColor: '#2A2A2F' }}>
          <button
            onClick={onClose}
            className="p-1 rounded"
            style={{ color: '#8B8B99' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#F0EDE8')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#8B8B99')}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles size={16} style={{ color: '#E8A949' }} />
            <span className="text-sm font-semibold" style={{ color: '#F0EDE8', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              AI Enhancement
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded"
              style={{ background: '#2A2A2F', color: '#E8A949', fontFamily: "'JetBrains Mono', monospace" }}
            >
              Gemini 2.0
            </span>
          </div>
          <div className="flex-1" />
          <button onClick={onClose} style={{ color: '#8B8B99' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#F0EDE8')} onMouseLeave={(e) => (e.currentTarget.style.color = '#8B8B99')}>
            <X size={16} />
          </button>
        </div>

        {/* Two-column diff view */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Original */}
          <div className="flex-1 flex flex-col overflow-hidden border-r" style={{ borderColor: '#2A2A2F' }}>
            <div
              className="px-4 py-2 text-xs font-semibold flex-shrink-0"
              style={{ color: '#8B8B99', background: '#16161A', borderBottom: '1px solid #2A2A2F', fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '0.08em', textTransform: 'uppercase' }}
            >
              ◦ Original · Low-fi
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <MarkdownRenderer content={originalContent} />
            </div>
          </div>

          {/* Right: Enhanced */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div
              className="px-4 py-2 text-xs font-semibold flex-shrink-0 flex items-center gap-1.5"
              style={{ color: '#E8A949', background: '#16161A', borderBottom: '1px solid #2A2A2F', fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '0.08em', textTransform: 'uppercase' }}
            >
              <Sparkles size={11} /> ✦ Enhanced · High-fi
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {loading && editedEnhanced === '' && (
                <div className="flex flex-col items-center justify-center h-full gap-5">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#2A2A2F', borderTopColor: '#E8A949' }} />
                    <Sparkles size={14} className="absolute inset-0 m-auto" style={{ color: '#E8A949' }} />
                  </div>
                  <div className="space-y-2.5 w-full max-w-xs">
                    {[100, 85, 90, 70, 80].map((w, i) => (
                      <div key={i} className="h-2.5 rounded animate-pulse" style={{ background: '#1F1F24', width: `${w}%` }} />
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    Gemini is thinking...
                  </p>
                </div>
              )}
              {error && (
                <div className="p-4 rounded" style={{ background: '#2A1A1A', border: '1px solid #4A2020' }}>
                  <p className="text-sm font-semibold mb-1" style={{ color: '#E05454' }}>Enhancement failed</p>
                  <p className="text-xs mb-3" style={{ color: '#A07070' }}>{error}</p>
                  <button
                    onClick={enhance}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded"
                    style={{ background: '#2A2A2F', color: '#F0EDE8' }}
                  >
                    <RefreshCw size={11} /> Retry
                  </button>
                </div>
              )}
              {editedEnhanced && !loading && (
                <>
                  {editMode ? (
                    <textarea
                      value={editedEnhanced}
                      onChange={(e) => setEditedEnhanced(e.target.value)}
                      className="w-full min-h-[400px] bg-transparent outline-none resize-none text-sm"
                      style={{ color: '#F0EDE8', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.7 }}
                    />
                  ) : (
                    <MarkdownRenderer content={editedEnhanced} />
                  )}

                  {suggestedTags.length > 0 && (
                    <div className="mt-5 pt-4 border-t" style={{ borderColor: '#2A2A2F' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <Tag size={12} style={{ color: '#8B8B99' }} />
                        <span className="text-xs uppercase tracking-widest" style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                          Suggested Tags
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestedTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded text-xs"
                            style={{ background: '#2A2A2F', color: '#E8A949', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        {editedEnhanced && !loading && (
          <div className="flex items-center gap-2 px-5 py-3 border-t flex-shrink-0" style={{ borderColor: '#2A2A2F', background: '#16161A' }}>
            <button
              onClick={handleAccept}
              className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold"
              style={{ background: 'linear-gradient(135deg, #E8A949, #C4882A)', color: '#0E0E10', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <Check size={14} />
              Accept Enhancement
            </button>
            <button
              onClick={() => setEditMode((v) => !v)}
              className="flex items-center gap-2 px-3 py-2 rounded text-sm"
              style={{ background: editMode ? '#2A2A2F' : 'transparent', color: '#F0EDE8', border: '1px solid #2A2A2F', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              ✎ {editMode ? 'Preview' : 'Edit'}
            </button>
            <button
              onClick={() => { navigator.clipboard.writeText(editedEnhanced); toast.success('Copied!'); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded text-sm"
              style={{ color: '#8B8B99', border: '1px solid #2A2A2F', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <Copy size={13} />
              Copy
            </button>
            <button
              onClick={enhance}
              className="flex items-center gap-1.5 px-3 py-2 rounded text-sm ml-auto"
              style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <RefreshCw size={13} />
              Regenerate
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-2 rounded text-sm"
              style={{ color: '#8B8B99', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <X size={13} />
              Reject
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
