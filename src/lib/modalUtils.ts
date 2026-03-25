import { useCallback, useState } from 'react';
import type { ModalVariant, ModalSize, ModalMode, ModalAnimation } from '../components/ui/Modal';

/**
 * Preset configuration for common modal patterns
 */
export const MODAL_PRESETS = {
  alert: {
    variant: 'alert' as const,
    size: 'sm' as const,
    animation: 'scale' as const,
    closeOnBackdrop: false,
  },
  confirmation: {
    variant: 'confirmation' as const,
    size: 'sm' as const,
    animation: 'scale' as const,
    closeOnBackdrop: true,
  },
  form: {
    variant: 'form' as const,
    size: 'md' as const,
    animation: 'scale' as const,
    closeOnBackdrop: false,
  },
  dialog: {
    variant: 'dialog' as const,
    size: 'md' as const,
    animation: 'scale' as const,
    closeOnBackdrop: true,
  },
};

/**
 * Hook for managing modal state
 * Provides simple open/close functionality with optional callback
 */
export function useModal(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle };
}

/**
 * Hook for confirmation modals
 * Provides state management for confirmation dialogs with yes/no/cancel
 */
export function useConfirmation() {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
  } | null>(null);

  const open = useCallback(
    (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => {
      setConfig({ title, message, onConfirm, onCancel });
      setIsOpen(true);
    },
    []
  );

  const confirm = useCallback(() => {
    config?.onConfirm();
    setIsOpen(false);
  }, [config]);

  const cancel = useCallback(() => {
    config?.onCancel?.();
    setIsOpen(false);
  }, [config]);

  return { isOpen, open, confirm, cancel, config };
}

/**
 * Hook for alert modals
 * Provides state management for alert dialogs with single confirmation
 */
export function useAlert() {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<{
    title: string;
    message: string;
    onDismiss?: () => void;
    mode?: ModalMode;
  } | null>(null);

  const show = useCallback(
    (title: string, message: string, onDismiss?: () => void, mode?: ModalMode) => {
      setConfig({ title, message, onDismiss, mode });
      setIsOpen(true);
    },
    []
  );

  const dismiss = useCallback(() => {
    config?.onDismiss?.();
    setIsOpen(false);
  }, [config]);

  return { isOpen, show, dismiss, config };
}

/**
 * Size presets for common use cases
 */
export const MODAL_SIZES = {
  small: 'sm' as ModalSize,
  medium: 'md' as ModalSize,
  large: 'lg' as ModalSize,
  extraLarge: 'xl' as ModalSize,
  fullScreen: 'fullscreen' as ModalSize,
};

/**
 * Mode presets for common use cases
 */
export const MODAL_MODES = {
  default: 'normal' as ModalMode,
  destructive: 'destructive' as ModalMode,
  success: 'success' as ModalMode,
  info: 'info' as ModalMode,
};

/**
 * Animation presets
 */
export const MODAL_ANIMATIONS = {
  scale: 'scale' as ModalAnimation,
  slide: 'slide' as ModalAnimation,
  fade: 'fade' as ModalAnimation,
};

/**
 * Helper to get default props for a preset modal variant
 */
export function getModalPreset(type: keyof typeof MODAL_PRESETS) {
  return MODAL_PRESETS[type];
}
