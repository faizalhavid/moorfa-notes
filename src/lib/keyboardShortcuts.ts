import { useEffect } from 'react';

/**
 * Represents a single keyboard binding
 */
export interface KeyboardBinding {
  key: string;
  modifiers: ('ctrl' | 'shift')[];
  description: string;
  action: () => void;
}

/**
 * Registry of keyboard shortcuts
 */
export type KeyboardRegistry = Record<string, KeyboardBinding>;

/**
 * Handlers for keyboard shortcuts
 */
export interface KeyboardHandlers {
  openCommandPalette: () => void;
  openQuickCapture: () => void;
  closeModals: () => void;
}

/**
 * Factory function to create a keyboard registry from handlers
 * Centralizes all keyboard shortcuts in one place
 * 
 * @param handlers - Functions to execute for each shortcut
 * @returns KeyboardRegistry with all defined shortcuts
 */
export function createKeyboardRegistry(handlers: KeyboardHandlers): KeyboardRegistry {
  return {
    commandPalette: {
      key: 'k',
      modifiers: ['ctrl'],
      description: 'Open command palette',
      action: handlers.openCommandPalette,
    },
    quickCapture: {
      key: 'N',
      modifiers: ['ctrl', 'shift'],
      description: 'Quick capture note',
      action: handlers.openQuickCapture,
    },
    closeModals: {
      key: 'Escape',
      modifiers: [],
      description: 'Close all modals',
      action: handlers.closeModals,
    },
  };
}

/**
 * Hook to attach keyboard event listeners based on registry
 * Matches key presses against bindings and executes corresponding actions
 * 
 * Usage:
 * ```tsx
 * const registry = useMemo(() => createKeyboardRegistry({
 *   openCommandPalette: () => setState(true),
 *   openQuickCapture: () => setState(true),
 *   closeModals: () => setState(false),
 * }), []);
 * useKeyboardShortcuts(registry);
 * ```
 * 
 * @param registry - KeyboardRegistry to use for matching
 */
export function useKeyboardShortcuts(registry: KeyboardRegistry): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const hasCtrl = e.ctrlKey || e.metaKey;
      const hasShift = e.shiftKey;
      const key = e.key;

      for (const binding of Object.values(registry)) {
        const keyMatch = binding.key.toLowerCase() === key.toLowerCase();
        const ctrlMatch = binding.modifiers.includes('ctrl') ? hasCtrl : !hasCtrl;
        const shiftMatch = binding.modifiers.includes('shift') ? hasShift : !hasShift;

        if (keyMatch && ctrlMatch && shiftMatch) {
          e.preventDefault();
          binding.action();
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [registry]);
}

/**
 * Get human-readable description of a key combination
 * Useful for displaying shortcuts in UI
 * 
 * @param binding - KeyboardBinding to describe
 * @returns Human-readable string (e.g., "Cmd+K" or "Ctrl+Shift+N")
 */
export function getKeyboardShortcutDisplay(binding: KeyboardBinding): string {
  const platform = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'mac' : 'win';
  const mod = platform === 'mac' ? '⌘' : 'Ctrl';
  
  const modifiers = binding.modifiers
    .map((m) => (m === 'ctrl' ? mod : m === 'shift' ? 'Shift' : m))
    .join('+');

  const key = binding.key === 'Escape' ? 'Esc' : binding.key.toUpperCase();
  
  return modifiers ? `${modifiers}+${key}` : key;
}
