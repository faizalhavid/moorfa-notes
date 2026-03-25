/**
 * Settings Hooks
 * 
 * Provides hooks for reading and writing individual settings or groups of settings.
 * Integrates with AppContext and provides validation.
 */

import { useCallback, useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import type { UserSettings } from '../store/types';
import { validateSetting, getSettingDefinition } from './settingsRegistry';

/**
 * Hook to read and write a single setting with validation
 * 
 * @param id - The setting ID
 * @returns Object with current value, setter, and validation status
 */
export function useSetting<K extends keyof UserSettings>(id: K) {
  const { settings } = useApp();
  const context = useApp();
  
  const value = settings[id];
  
  const setValue = useCallback(
    (newValue: UserSettings[K]) => {
      // Validate before setting
      if (!validateSetting(id, newValue)) {
        console.warn(`Invalid value for setting "${id}":`, newValue);
        return;
      }
      
      // Call appropriate setter based on setting ID
      if (id === 'autoSaveDelay') {
        context.setAutoSaveDelay(newValue as number);
      } else if (id === 'theme') {
        context.setTheme(newValue as 'dark' | 'light');
      }
    },
    [id, context]
  );
  
  const isValid = validateSetting(id, value);
  const definition = getSettingDefinition(id);
  
  return {
    value,
    setValue,
    isValid,
    definition,
  };
}

/**
 * Hook to manage multiple settings together (e.g., for a settings modal)
 * 
 * Provides a local state that syncs with AppContext on save
 * 
 * @returns Object with local settings state, update functions, save/reset handlers
 */
export function useSettingGroup() {
  const { settings } = useApp();
  const context = useApp();
  
  // Local state for unsaved changes
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  
  // Sync local state when context settings change
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);
  
  /**
   * Update a single setting in local state (doesn't save yet)
   */
  const updateSetting = useCallback(
    <K extends keyof UserSettings>(id: K, value: UserSettings[K]) => {
      // Validate before updating local state
      if (!validateSetting(id, value)) {
        console.warn(`Invalid value for setting "${id}":`, value);
        return;
      }
      
      setLocalSettings((prev) => ({
        ...prev,
        [id]: value,
      }));
    },
    []
  );
  
  /**
   * Save all pending settings to context/localStorage
   */
  const saveSettings = useCallback(() => {
    // Save each changed setting
    for (const [key, value] of Object.entries(localSettings)) {
      const settingId = key as keyof UserSettings;
      
      if (settings[settingId] !== value) {
        if (!validateSetting(settingId, value)) {
          console.warn(`Invalid value for setting "${settingId}":`, value);
          continue;
        }
        
        // Call appropriate setter
        if (settingId === 'autoSaveDelay') {
          context.setAutoSaveDelay(value as number);
        } else if (settingId === 'theme') {
          context.setTheme(value as 'dark' | 'light');
        }
      }
    }
  }, [localSettings, settings, context]);
  
  /**
   * Reset local settings to current context settings (undo unsaved changes)
   */
  const resetSettings = useCallback(() => {
    setLocalSettings(settings);
  }, [settings]);
  
  /**
   * Check if there are unsaved changes
   */
  const hasChanges = Object.entries(localSettings).some(
    ([key, value]) => settings[key as keyof UserSettings] !== value
  );
  
  return {
    localSettings,
    updateSetting,
    saveSettings,
    resetSettings,
    hasChanges,
  };
}

/**
 * Hook to get all available settings with their definitions
 * 
 * @returns Array of setting definitions
 */
export function useAvailableSettings() {
  const { settings } = useApp();
  
  // Import inside hook to avoid circular dependency
  const { getAllSettings } = require('./settingsRegistry');
  
  return getAllSettings().map((definition: any) => ({
    ...definition,
    value: settings[definition.id],
  }));
}
