import React, { useEffect, useRef, createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

/**
 * Modal variant types
 */
export type ModalVariant = 'dialog' | 'alert' | 'confirmation' | 'form';

/**
 * Modal size types (width-based)
 */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen';

/**
 * Modal mode/theme types
 */
export type ModalMode = 'normal' | 'destructive' | 'success' | 'info';

/**
 * Modal animation types
 */
export type ModalAnimation = 'scale' | 'slide' | 'fade';

/**
 * Size configuration
 */
const SIZE_CONFIG: Record<ModalSize, { width: string; maxWidth: string; maxHeight?: string }> = {
  sm: { width: '20rem', maxWidth: '90vw' },
  md: { width: '28rem', maxWidth: '90vw' },
  lg: { width: '36rem', maxWidth: '92vw' },
  xl: { width: '48rem', maxWidth: '95vw' },
  fullscreen: { width: '100vw', maxWidth: '100vw', maxHeight: '100vh' },
};

/**
 * Mode configuration with theme colors
 */
const MODE_CONFIG: Record<ModalMode, { header: string; border: string; accent: string }> = {
  normal: { header: '#16161A', border: '#2A2A2E', accent: '#E8A949' },
  destructive: { header: '#1a1414', border: '#4a2a2a', accent: '#ff6b6b' },
  success: { header: '#141a14', border: '#2a4a2a', accent: '#51cf66' },
  info: { header: '#14161a', border: '#2a3a4a', accent: '#4dabf7' },
};

/**
 * Animation variants for framer-motion
 */
const ANIMATION_VARIANTS = {
  scale: {
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.95, opacity: 0 },
  },
  slide: {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: 20, opacity: 0 },
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
};

/**
 * Context for modal internal state
 */
interface ModalContextType {
  mode: ModalMode;
  size: ModalSize;
  variant: ModalVariant;
  headerCloseButton: boolean;
}

const ModalContext = createContext<ModalContextType | null>(null);

const useModalContext = () => {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('Modal sub-components must be used within Modal component');
  return ctx;
};

/**
 * Main Modal component with sub-components
 */
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: ModalVariant;
  size?: ModalSize;
  mode?: ModalMode;
  animation?: ModalAnimation;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  onBeforeClose?: () => boolean;
  overlayClassName?: string;
  contentClassName?: string;
  showHeaderCloseButton?: boolean;
  children?: ReactNode;
}

/**
 * Modal.Header - Header section with optional close button
 */
interface ModalHeaderProps {
  title?: string;
  icon?: ReactNode;
  onClose?: () => void;
  children?: ReactNode;
}

function ModalHeader({ title, icon, onClose, children }: ModalHeaderProps) {
  const { mode, headerCloseButton } = useModalContext();
  const config = MODE_CONFIG[mode];

  return (
    <div
      className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
      style={{ backgroundColor: config.header, borderColor: config.border }}
    >
      <div className="flex items-center gap-3 flex-1">
        {icon && <div className="flex-shrink-0">{icon}</div>}
        {title && (
          <h2 className="text-lg font-semibold" style={{ color: '#F0EDE8' }}>
            {title}
          </h2>
        )}
        {children}
      </div>
      {(onClose || headerCloseButton) && (
        <button
          onClick={onClose}
          className="ml-2 p-1 hover:bg-[#2A2A2E] rounded transition-colors flex-shrink-0"
        >
          <X size={20} style={{ color: '#C8C4BF' }} />
        </button>
      )}
    </div>
  );
}

/**
 * Modal.Content - Main content area
 */
interface ModalContentProps {
  children?: ReactNode;
  className?: string;
  padding?: boolean;
}

function ModalContent({ children, className = '', padding = true }: ModalContentProps) {
  return (
    <div
      className={`overflow-y-auto flex-1 ${padding ? 'px-6 py-4' : ''} ${className}`}
      style={{ maxHeight: 'calc(100vh - 280px)' }}
    >
      {children}
    </div>
  );
}

/**
 * Modal.Footer - Footer section for actions
 */
interface ModalFooterProps {
  children?: ReactNode;
  spacing?: 'compact' | 'normal' | 'spacious';
  className?: string;
}

function ModalFooter({ children, spacing = 'normal', className = '' }: ModalFooterProps) {
  const spacing_map = {
    compact: 'gap-2',
    normal: 'gap-3',
    spacious: 'gap-4',
  };

  return (
    <div
      className={`flex items-center justify-end ${spacing_map[spacing]} px-6 py-4 border-t flex-shrink-0 ${className}`}
      style={{ borderColor: '#2A2A2E' }}
    >
      {children}
    </div>
  );
}

/**
 * Main Modal component
 */
export function Modal({
  isOpen,
  onClose,
  variant = 'dialog',
  size = 'md',
  mode = 'normal',
  animation = 'scale',
  closeOnBackdrop = true,
  closeOnEscape = true,
  onBeforeClose,
  overlayClassName = '',
  contentClassName = '',
  showHeaderCloseButton = true,
  children,
}: ModalProps) {
  const focusTrapRef = useRef<HTMLDivElement>(null);

  // Handle escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onBeforeClose && !onBeforeClose()) return;
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, closeOnEscape, onClose, onBeforeClose]);

  // Handle focus trap
  useEffect(() => {
    if (!isOpen || !focusTrapRef.current) return;

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const focusableElements = focusTrapRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      if (!focusableElements || focusableElements.length === 0) return;

      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleTab);
    return () => window.removeEventListener('keydown', handleTab);
  }, [isOpen]);

  const sizeConfig = SIZE_CONFIG[size];
  const modeConfig = MODE_CONFIG[mode];
  const animationVariant = ANIMATION_VARIANTS[animation];

  const handleBackdropClick = () => {
    if (!closeOnBackdrop) return;
    if (onBeforeClose && !onBeforeClose()) return;
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center ${overlayClassName}`}
          onClick={handleBackdropClick}
          style={{
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <motion.div
            ref={focusTrapRef}
            initial={animationVariant.initial}
            animate={animationVariant.animate}
            exit={animationVariant.exit}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className={`bg-[#16161A] rounded-lg overflow-hidden shadow-2xl flex flex-col ${contentClassName}`}
            style={{
              width: sizeConfig.width,
              maxWidth: sizeConfig.maxWidth,
              maxHeight: sizeConfig.maxHeight,
              minHeight: variant === 'form' ? 'auto' : 'auto',
              border: `1px solid ${modeConfig.border}`,
              boxShadow: '0 24px 64px rgba(0,0,0,0.8)',
            }}
          >
            <ModalContext.Provider
              value={{ mode, size, variant, headerCloseButton: showHeaderCloseButton }}
            >
              {children}
            </ModalContext.Provider>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Attach sub-components to Modal
 */
Modal.Header = ModalHeader;
Modal.Content = ModalContent;
Modal.Footer = ModalFooter;

export type { ModalProps, ModalHeaderProps, ModalContentProps, ModalFooterProps };
