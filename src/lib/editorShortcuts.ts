/**
 * Editor keyboard shortcuts utility
 * Manages undo/redo stack and text editing shortcuts
 */

export interface UndoRedoState {
  content: string;
  cursorPos: number;
}

export class EditorHistory {
  private undoStack: UndoRedoState[] = [];
  private redoStack: UndoRedoState[] = [];
  private currentState: UndoRedoState | null = null;

  init(content: string) {
    this.currentState = { content, cursorPos: content.length };
    this.undoStack = [];
    this.redoStack = [];
  }

  save(content: string, cursorPos: number) {
    if (this.currentState) {
      this.undoStack.push(this.currentState);
    }
    this.currentState = { content, cursorPos };
    this.redoStack = []; // Clear redo stack when new edit happens
  }

  undo(): UndoRedoState | null {
    if (this.undoStack.length === 0 || !this.currentState) return null;
    this.redoStack.push(this.currentState);
    this.currentState = this.undoStack.pop() || null;
    return this.currentState;
  }

  redo(): UndoRedoState | null {
    if (this.redoStack.length === 0) return null;
    if (this.currentState) {
      this.undoStack.push(this.currentState);
    }
    this.currentState = this.redoStack.pop() || null;
    return this.currentState;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
}

interface TextRange {
  start: number;
  end: number;
  text: string;
}

function getSelection(textarea: HTMLTextAreaElement): TextRange {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value.substring(start, end);
  return { start, end, text };
}

function setSelection(textarea: HTMLTextAreaElement, start: number, end: number) {
  textarea.selectionStart = start;
  textarea.selectionEnd = end;
}

function insertText(textarea: HTMLTextAreaElement, text: string) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const before = textarea.value.substring(0, start);
  const after = textarea.value.substring(end);
  textarea.value = before + text + after;
  textarea.selectionStart = textarea.selectionEnd = start + text.length;
}

function wrapSelection(textarea: HTMLTextAreaElement, before: string, after: string) {
  const range = getSelection(textarea);
  if (!range.text) {
    insertText(textarea, before + after);
    setSelection(textarea, range.start + before.length, range.start + before.length);
    return;
  }

  const before_text = textarea.value.substring(0, range.start);
  const after_text = textarea.value.substring(range.end);
  textarea.value = before_text + before + range.text + after + after_text;
  setSelection(textarea, range.start + before.length, range.start + before.length + range.text.length);
}

export const shortcutHandlers = {
  bold: (textarea: HTMLTextAreaElement) => {
    wrapSelection(textarea, '**', '**');
  },

  italic: (textarea: HTMLTextAreaElement) => {
    wrapSelection(textarea, '*', '*');
  },

  underline: (textarea: HTMLTextAreaElement) => {
    wrapSelection(textarea, '__', '__');
  },

  strikethrough: (textarea: HTMLTextAreaElement) => {
    wrapSelection(textarea, '~~', '~~');
  },

  code: (textarea: HTMLTextAreaElement) => {
    wrapSelection(textarea, '`', '`');
  },

  codeBlock: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const before_text = textarea.value.substring(0, range.start);
    let insertion = '\n```\n\n```\n';

    // If at start of line, don't add leading newline
    if (range.start === 0 || textarea.value[range.start - 1] === '\n') {
      insertion = '```\n\n```\n';
    }

    textarea.value = before_text + insertion + textarea.value.substring(range.start);
    textarea.selectionStart = textarea.selectionEnd = range.start + (insertion.lastIndexOf('\n') - 1);
  },

  link: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const text = range.text || 'link';
    const link = '[' + text + '](https://example.com)';

    if (range.text) {
      const before_text = textarea.value.substring(0, range.start);
      const after_text = textarea.value.substring(range.end);
      textarea.value = before_text + link + after_text;
      setSelection(textarea, range.start + text.length + 3, range.start + text.length + 3 + 18); // Select URL
    } else {
      insertText(textarea, link);
      setSelection(textarea, range.start + 1, range.start + 1 + 4); // Select 'link' text
    }
  },

  heading: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const start = textarea.value.lastIndexOf('\n', range.start - 1) + 1;
    const lineStart = start === 0 ? 0 : start;
    const lineEnd = textarea.value.indexOf('\n', range.start);
    const line = textarea.value.substring(lineStart, lineEnd === -1 ? undefined : lineEnd);

    // Remove existing heading markers
    const cleanLine = line.replace(/^#+\s*/, '');

    const before_text = textarea.value.substring(0, lineStart);
    const after_text = textarea.value.substring(lineEnd === -1 ? textarea.value.length : lineEnd);
    textarea.value = before_text + '## ' + cleanLine + after_text;
    setSelection(textarea, lineStart + 3, lineStart + 3 + cleanLine.length);
  },

  quote: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const start = textarea.value.lastIndexOf('\n', range.start - 1) + 1;
    const lineStart = start === 0 ? 0 : start;
    const lineEnd = textarea.value.indexOf('\n', range.start);
    const line = textarea.value.substring(lineStart, lineEnd === -1 ? undefined : lineEnd);

    const before_text = textarea.value.substring(0, lineStart);
    const after_text = textarea.value.substring(lineEnd === -1 ? textarea.value.length : lineEnd);
    textarea.value = before_text + '> ' + line + after_text;
    setSelection(textarea, lineStart + 2, lineStart + 2 + line.length);
  },

  bulletList: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const start = textarea.value.lastIndexOf('\n', range.start - 1) + 1;
    const lineStart = start === 0 ? 0 : start;
    const lineEnd = textarea.value.indexOf('\n', range.start);
    const line = textarea.value.substring(lineStart, lineEnd === -1 ? undefined : lineEnd);

    const before_text = textarea.value.substring(0, lineStart);
    const after_text = textarea.value.substring(lineEnd === -1 ? textarea.value.length : lineEnd);
    textarea.value = before_text + '• ' + line + after_text;
    setSelection(textarea, lineStart + 2, lineStart + 2 + line.length);
  },

  numberedList: (textarea: HTMLTextAreaElement) => {
    const range = getSelection(textarea);
    const start = textarea.value.lastIndexOf('\n', range.start - 1) + 1;
    const lineStart = start === 0 ? 0 : start;
    const lineEnd = textarea.value.indexOf('\n', range.start);
    const line = textarea.value.substring(lineStart, lineEnd === -1 ? undefined : lineEnd);

    const before_text = textarea.value.substring(0, lineStart);
    const after_text = textarea.value.substring(lineEnd === -1 ? textarea.value.length : lineEnd);
    textarea.value = before_text + '1) ' + line + after_text;
    setSelection(textarea, lineStart + 3, lineStart + 3 + line.length);
  },
};

export type ShortcutAction = keyof typeof shortcutHandlers;
