/**
 * Reusable Setting Control Component
 * 
 * Renders the appropriate UI control based on setting type.
 * Supports: slider, toggle, select, input
 */

import type { SettingDefinition } from '../../lib/settingsRegistry';

interface SettingControlProps<T = any> {
  /** The setting definition */
  definition: SettingDefinition;
  
  /** Current value of the setting */
  value: T;
  
  /** Callback when value changes */
  onChange: (value: T) => void;
  
  /** Whether the control is disabled */
  disabled?: boolean;
}

/**
 * Main SettingControl component that dispatches to specific control types
 */
export function SettingControl({
  definition,
  value,
  onChange,
  disabled = false,
}: SettingControlProps) {
  switch (definition.type) {
    case 'slider':
      return (
        <SliderControl
          definition={definition}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    
    case 'toggle':
      return (
        <ToggleControl
          definition={definition}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    
    case 'select':
      return (
        <SelectControl
          definition={definition}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    
    case 'input':
      return (
        <InputControl
          definition={definition}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    
    default:
      return null;
  }
}

/**
 * Slider Control for numeric range settings
 */
function SliderControl({ definition, value, onChange, disabled }: SettingControlProps) {
  const min = definition.options?.min ?? 0;
  const max = definition.options?.max ?? 100;
  const step = definition.options?.step ?? 1;
  
  const displayValue = typeof value === 'number' ? (value / 1000).toFixed(1) : '0';
  
  return (
    <div className="space-y-3">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-[#2A2A2E] rounded-lg appearance-none cursor-pointer accent-[#E8A949] disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <div className="flex justify-between items-center text-xs text-[#C8C4BF]">
        <span>{(min / 1000).toFixed(1)}s</span>
        <span className="text-[#E8A949] font-semibold">{displayValue}s</span>
        <span>{(max / 1000).toFixed(1)}s</span>
      </div>
    </div>
  );
}

/**
 * Toggle Control for boolean settings
 */
function ToggleControl({ value, onChange, disabled }: SettingControlProps) {
  return (
    <button
      onClick={() => onChange(!value)}
      disabled={disabled}
      className={`px-4 py-2 rounded transition-colors ${
        value
          ? 'bg-[#E8A949] text-[#0E0E10]'
          : 'bg-[#2A2A2E] text-[#C8C4BF] hover:bg-[#3A3A3E]'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {value ? 'On' : 'Off'}
    </button>
  );
}

/**
 * Select Control for enumerated settings
 */
function SelectControl({ definition, value, onChange, disabled }: SettingControlProps) {
  const choices = definition.options?.choices ?? [];
  
  if (choices.length === 0) {
    return null;
  }
  
  // For button-based select (like theme), render as button group
  if (choices.length <= 3) {
    return (
      <div className="flex gap-3">
        {choices.map((choice) => (
          <button
            key={choice.value}
            onClick={() => onChange(choice.value)}
            disabled={disabled}
            className={`flex-1 py-2 px-4 rounded transition-colors ${
              value === choice.value
                ? 'bg-[#E8A949] text-[#0E0E10]'
                : 'bg-[#2A2A2E] text-[#C8C4BF] hover:bg-[#3A3A3E]'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {choice.label}
          </button>
        ))}
      </div>
    );
  }
  
  // For dropdown select
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full px-3 py-2 bg-[#2A2A2E] text-[#F0EDE8] border border-[#3A3A3E] rounded hover:border-[#E8A949] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {choices.map((choice) => (
        <option key={choice.value} value={choice.value}>
          {choice.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Input Control for text/string settings
 */
function InputControl({ definition, value, onChange, disabled }: SettingControlProps) {
  const maxLength = definition.options?.maxLength ?? 255;
  const placeholder = definition.options?.placeholder ?? '';
  
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full px-3 py-2 bg-[#2A2A2E] text-[#F0EDE8] placeholder-[#8A8680] border border-[#3A3A3E] rounded hover:border-[#E8A949] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-[#E8A949]"
    />
  );
}
