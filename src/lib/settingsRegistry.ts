/**
 * Settings Registry System
 * 
 * Provides a declarative, type-safe system for defining and managing app settings.
 * Similar to the keyboard shortcuts registry, this allows settings to be defined once
 * and referenced across the app without duplication.
 */

import { UserSettings } from '../store/types';

/**
 * Defines the configuration for a single setting
 */
export interface SettingDefinition<K extends keyof UserSettings = keyof UserSettings> {
  id: K;
  label: string;
  description: string;
  type: 'slider' | 'toggle' | 'select' | 'input';
  defaultValue: UserSettings[K];
  
  // Validation and constraints
  validate?: (value: any) => boolean;
  
  // Type-specific options
  options?: {
    // For slider type
    min?: number;
    max?: number;
    step?: number;
    
    // For select type
    choices?: Array<{ label: string; value: any }>;
    
    // For input type
    placeholder?: string;
    maxLength?: number;
  };
}

/**
 * All available settings in the app
 */
export type SettingsRegistry = Record<keyof UserSettings, SettingDefinition>;

/**
 * Default settings configuration
 * Defines all available settings and their properties
 */
export const SETTINGS_CONFIG: SettingsRegistry = {
  autoSaveDelay: {
    id: 'autoSaveDelay',
    label: 'Auto-save Delay',
    description: 'How long to wait after typing before saving the note',
    type: 'slider',
    defaultValue: 3000,
    validate: (value) => value >= 1000 && value <= 10000,
    options: {
      min: 1000,
      max: 10000,
      step: 100,
    },
  },
  
  theme: {
    id: 'theme',
    label: 'Theme',
    description: 'Choose between dark and light color schemes',
    type: 'select',
    defaultValue: 'dark',
    validate: (value) => value === 'dark' || value === 'light',
    options: {
      choices: [
        { label: 'Dark', value: 'dark' },
        { label: 'Light', value: 'light' },
      ],
    },
  },
};

/**
 * Get all setting definitions
 */
export function getAllSettings(): SettingDefinition[] {
  return Object.values(SETTINGS_CONFIG);
}

/**
 * Get a specific setting definition by ID
 */
export function getSettingDefinition<K extends keyof UserSettings>(
  id: K
): SettingDefinition<K> | undefined {
  return SETTINGS_CONFIG[id] as SettingDefinition<K>;
}

/**
 * Validate a setting value against its definition
 */
export function validateSetting<K extends keyof UserSettings>(
  id: K,
  value: any
): boolean {
  const setting = getSettingDefinition(id);
  if (!setting) return false;
  
  // Run custom validator if defined
  if (setting.validate) {
    return setting.validate(value);
  }
  
  // Type check
  if (typeof value !== typeof setting.defaultValue) {
    return false;
  }
  
  // Range check for slider
  if (setting.type === 'slider' && setting.options?.min && setting.options?.max) {
    return value >= setting.options.min && value <= setting.options.max;
  }
  
  // Choice check for select
  if (setting.type === 'select' && setting.options?.choices) {
    return setting.options.choices.some((choice) => choice.value === value);
  }
  
  return true;
}

/**
 * Get the control type for a setting
 */
export function getSettingControlType(
  id: keyof UserSettings
): 'slider' | 'toggle' | 'select' | 'input' | null {
  const setting = getSettingDefinition(id);
  return setting?.type ?? null;
}

/**
 * Create default settings object with all defaults
 */
export function createDefaultSettings(): UserSettings {
  const defaults: Partial<UserSettings> = {};
  
  for (const setting of getAllSettings()) {
    defaults[setting.id] = setting.defaultValue;
  }
  
  return defaults as UserSettings;
}
