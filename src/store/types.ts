export interface NoteVersion {
  id: string;
  timestamp: string;
  type: 'lofi' | 'hifi';
  snapshot: string;
  label?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  contentHiFi: string | null;
  tags: string[];
  backlinks: string[];
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  templateId: string | null;
  moduleId: string;
  coverImage?: string;
  versions: NoteVersion[];
  isInbox?: boolean;
}

export interface Tag {
  id: string;
  name: string;
  aliases: string[];
  parentId: string | null;
  children: string[];
  color?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  moduleId: string;
  content: string;
  icon: string;
}

export type ViewType = 'notes' | 'journal' | 'portfolio' | 'trash' | 'inbox';

export interface SavedFilter {
  id: string;
  name: string;
  query: string;
}

export interface UserSettings {
  autoSaveDelay: number; // milliseconds
  theme: 'dark' | 'light';
}
