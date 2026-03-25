import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner';
import type { Note, Tag, Template, ViewType, SavedFilter, UserSettings } from './types';
import { INITIAL_NOTES, INITIAL_TAGS, INITIAL_TEMPLATES } from '../data/initialData';
import { createKeyboardRegistry, useKeyboardShortcuts } from '../lib/keyboardShortcuts';

interface AppContextType {
  // State
  notes: Note[];
  tags: Tag[];
  templates: Template[];
  activeNoteId: string | null;
  view: ViewType;
  searchQuery: string;
  tagFilter: string | null;
  showCommandPalette: boolean;
  showQuickCapture: boolean;
  showTagManager: boolean;
  showSettingsModal: boolean;
  sidebarCollapsed: boolean;
  noteListCollapsed: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  savedFilters: SavedFilter[];
  settings: UserSettings;

  // Derived
  activeNote: Note | null;
  filteredNotes: Note[];

  // Actions
  setActiveNote: (id: string | null) => void;
  setView: (view: ViewType) => void;
  setSearchQuery: (q: string) => void;
  setTagFilter: (tagId: string | null) => void;
  setShowCommandPalette: (show: boolean) => void;
  setShowQuickCapture: (show: boolean) => void;
  setShowTagManager: (show: boolean) => void;
  setShowSettingsModal: (show: boolean) => void;
  setSidebarCollapsed: (v: boolean) => void;
  setNoteListCollapsed: (v: boolean) => void;

  createNote: (opts?: { templateId?: string; title?: string; content?: string; tags?: string[]; isInbox?: boolean }) => Note;
  updateNote: (id: string, updates: Partial<Note>, silent?: boolean) => void;
  deleteNote: (id: string) => void;
  restoreNote: (id: string) => void;
  permanentlyDeleteNote: (id: string) => void;
  duplicateNote: (id: string) => void;

  createTag: (tag: Omit<Tag, 'id'>) => Tag;
  updateTag: (id: string, updates: Partial<Tag>) => void;
  deleteTag: (id: string) => void;
  getTagById: (id: string) => Tag | undefined;
  getTagsByIds: (ids: string[]) => Tag[];

  acceptEnhancement: (noteId: string, hifiContent: string) => void;
  addSavedFilter: (name: string, query: string) => void;
  removeSavedFilter: (id: string) => void;

  triggerAutoSave: (noteId: string, content: string) => void;
  setAutoSaveDelay: (delay: number) => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

const AppContext = createContext<AppContextType | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored) as T;
  } catch {}
  return fallback;
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage('mn_notes', INITIAL_NOTES));
  const [tags, setTags] = useState<Tag[]>(() => loadFromStorage('mn_tags', INITIAL_TAGS));
  const [templates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [view, setView] = useState<ViewType>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [showTagManager, setShowTagManager] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [noteListCollapsed, setNoteListCollapsed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(() =>
    loadFromStorage('mn_filters', [])
  );
  const [settings, setSettingsState] = useState<UserSettings>(() =>
    loadFromStorage('mn_settings', { autoSaveDelay: 3000, theme: 'dark' })
  );

  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist notes
  useEffect(() => {
    saveToStorage('mn_notes', notes);
  }, [notes]);

  useEffect(() => {
    saveToStorage('mn_tags', tags);
  }, [tags]);

  useEffect(() => {
    saveToStorage('mn_settings', settings);
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  // Initialize keyboard shortcuts
  const keyboardRegistry = useMemo(() => createKeyboardRegistry({
    openCommandPalette: () => setShowCommandPalette(true),
    openQuickCapture: () => setShowQuickCapture(true),
    closeModals: () => {
      setShowCommandPalette(false);
      setShowQuickCapture(false);
    },
  }), []);

  useKeyboardShortcuts(keyboardRegistry);

  const activeNote = notes.find((n) => n.id === activeNoteId) ?? null;

  const filteredNotes = notes.filter((note) => {
    if (view === 'trash') return note.isDeleted;
    if (view === 'journal') return !note.isDeleted && note.tags.includes('tag_005');
    if (view === 'portfolio') return !note.isDeleted && note.tags.includes('tag_006');
    if (view === 'inbox') return !note.isDeleted && !!note.isInbox;
    if (note.isDeleted) return false;

    const matchesTag = tagFilter ? note.tags.includes(tagFilter) : true;
    if (!matchesTag) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inTitle = note.title.toLowerCase().includes(q);
      const inContent = note.content.toLowerCase().includes(q);
      const inTags = note.tags.some((tid) => {
        const t = tags.find((tag) => tag.id === tid);
        return t?.name.toLowerCase().includes(q);
      });
      return inTitle || inContent || inTags;
    }
    return true;
  });

  const setActiveNote = useCallback((id: string | null) => {
    setActiveNoteId(id);
  }, []);

  const triggerAutoSave = useCallback(
    (noteId: string, content: string) => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(() => {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === noteId
              ? {
                  ...n,
                  content,
                  updatedAt: new Date().toISOString(),
                  versions: [
                    ...n.versions,
                    {
                      id: `v_${noteId}_${Date.now()}`,
                      timestamp: new Date().toISOString(),
                      type: 'lofi' as const,
                      snapshot: content,
                      label: 'Auto-save',
                    },
                  ].slice(-20),
                }
              : n
          )
        );
        setIsSaving(true);
        setTimeout(() => {
          setIsSaving(false);
          setLastSaved(new Date());
        }, 600);
      }, settings.autoSaveDelay);
    },
    [settings.autoSaveDelay]
  );

  const createNote = useCallback(
    (opts: { templateId?: string; title?: string; content?: string; tags?: string[]; isInbox?: boolean } = {}) => {
      const template = opts.templateId ? templates.find((t) => t.id === opts.templateId) : null;
      const now = new Date().toISOString();
      const newNote: Note = {
        id: `note_${Date.now()}`,
        title: opts.title ?? (template ? `New ${template.name}` : 'Untitled Note'),
        content: opts.content ?? template?.content ?? '',
        contentHiFi: null,
        tags: opts.tags ?? [],
        backlinks: [],
        createdAt: now,
        updatedAt: now,
        isDeleted: false,
        templateId: opts.templateId ?? null,
        moduleId: 'moorfa_core',
        isInbox: opts.isInbox ?? false,
        versions: [
          {
            id: `v_${Date.now()}`,
            timestamp: now,
            type: 'lofi',
            snapshot: opts.content ?? template?.content ?? '',
            label: 'Created',
          },
        ],
      };
      setNotes((prev) => [newNote, ...prev]);
      setActiveNoteId(newNote.id);
      return newNote;
    },
    [templates]
  );

  const updateNote = useCallback((id: string, updates: Partial<Note>, silent = false) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      )
    );
    if (!silent) {
      setIsSaving(true);
      setTimeout(() => {
        setIsSaving(false);
        setLastSaved(new Date());
      }, 600);
    }
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, isDeleted: true } : n)));
    setActiveNoteId((prev) => (prev === id ? null : prev));
    toast.success('Note moved to Trash');
  }, []);

  const restoreNote = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, isDeleted: false } : n)));
    toast.success('Note restored');
  }, []);

  const permanentlyDeleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setActiveNoteId((prev) => (prev === id ? null : prev));
    toast.success('Note permanently deleted');
  }, []);

  const duplicateNote = useCallback(
    (id: string) => {
      const note = notes.find((n) => n.id === id);
      if (!note) return;
      const now = new Date().toISOString();
      const dup: Note = {
        ...note,
        id: `note_${Date.now()}`,
        title: `${note.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
        versions: [],
      };
      setNotes((prev) => [dup, ...prev]);
      setActiveNoteId(dup.id);
      toast.success('Note duplicated');
    },
    [notes]
  );

  const createTag = useCallback((tag: Omit<Tag, 'id'>): Tag => {
    const newTag: Tag = { ...tag, id: `tag_${Date.now()}` };
    setTags((prev) => [...prev, newTag]);
    return newTag;
  }, []);

  const updateTag = useCallback((id: string, updates: Partial<Tag>) => {
    setTags((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTag = useCallback((id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setNotes((prev) =>
      prev.map((n) => ({ ...n, tags: n.tags.filter((tid) => tid !== id) }))
    );
  }, []);

  const getTagById = useCallback((id: string) => tags.find((t) => t.id === id), [tags]);
  const getTagsByIds = useCallback(
    (ids: string[]) => ids.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as Tag[],
    [tags]
  );

  const acceptEnhancement = useCallback((noteId: string, hifiContent: string) => {
    const now = new Date().toISOString();
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              contentHiFi: hifiContent,
              updatedAt: now,
              versions: [
                ...n.versions,
                {
                  id: `v_${noteId}_${Date.now()}`,
                  timestamp: now,
                  type: 'hifi' as const,
                  snapshot: hifiContent,
                  label: 'AI Enhanced',
                },
              ].slice(-20),
            }
          : n
      )
    );
    toast.success('✦ AI enhancement accepted');
  }, []);

  const addSavedFilter = useCallback((name: string, query: string) => {
    const filter: SavedFilter = { id: `filter_${Date.now()}`, name, query };
    setSavedFilters((prev) => {
      const updated = [...prev, filter];
      saveToStorage('mn_filters', updated);
      return updated;
    });
    toast.success('Filter saved');
  }, []);

  const removeSavedFilter = useCallback((id: string) => {
    setSavedFilters((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      saveToStorage('mn_filters', updated);
      return updated;
    });
  }, []);

  const setAutoSaveDelay = useCallback((delay: number) => {
    setSettingsState((prev) => ({
      ...prev,
      autoSaveDelay: Math.max(1000, Math.min(10000, delay)),
    }));
  }, []);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setSettingsState((prev) => ({
      ...prev,
      theme,
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        notes,
        tags,
        templates,
        activeNoteId,
        view,
        searchQuery,
        tagFilter,
        showCommandPalette,
        showQuickCapture,
        showTagManager,
        showSettingsModal,
        sidebarCollapsed,
        noteListCollapsed,
        isSaving,
        lastSaved,
        savedFilters,
        settings,
        activeNote,
        filteredNotes,
        setActiveNote,
        setView,
        setSearchQuery,
        setTagFilter,
        setShowCommandPalette,
        setShowQuickCapture,
        setShowTagManager,
        setShowSettingsModal,
        setSidebarCollapsed,
        setNoteListCollapsed,
        createNote,
        updateNote,
        deleteNote,
        restoreNote,
        permanentlyDeleteNote,
        duplicateNote,
        createTag,
        updateTag,
        deleteTag,
        getTagById,
        getTagsByIds,
        acceptEnhancement,
        addSavedFilter,
        removeSavedFilter,
        triggerAutoSave,
        setAutoSaveDelay,
        setTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
