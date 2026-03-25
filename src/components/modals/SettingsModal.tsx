import { useApp } from '../../store/AppContext';
import { Modal } from '../ui/Modal';
import { SettingControl } from '../ui/SettingControl';
import { useSettingGroup } from '../../lib/settingsHooks';
import { getAllSettings } from '../../lib/settingsRegistry';

export function SettingsModal() {
  const { showSettingsModal, setShowSettingsModal } = useApp();
  const { localSettings, updateSetting, saveSettings, resetSettings } = useSettingGroup();

  const handleSave = () => {
    saveSettings();
    setShowSettingsModal(false);
  };

  const handleClose = () => {
    resetSettings();
    setShowSettingsModal(false);
  };

  return (
    <Modal isOpen={showSettingsModal} onClose={handleClose} variant="form" size="md">
      <Modal.Header title="Settings" onClose={handleClose} />

      <Modal.Content>
        <div className="space-y-6">
          {getAllSettings().map((definition) => (
            <div key={definition.id}>
              <label className="block text-sm font-medium text-[#F0EDE8] mb-3">
                {definition.label}
              </label>
              <SettingControl
                definition={definition}
                value={localSettings[definition.id]}
                onChange={(value) => updateSetting(definition.id, value)}
              />
              {definition.description && (
                <p className="text-xs text-[#A8A49F] mt-2">{definition.description}</p>
              )}
            </div>
          ))}
        </div>
      </Modal.Content>

      <Modal.Footer>
        <button
          onClick={handleClose}
          className="flex-1 py-2 px-4 rounded bg-[#2A2A2E] text-[#C8C4BF] hover:bg-[#3A3A3E] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-2 px-4 rounded bg-[#E8A949] text-[#0E0E10] hover:bg-[#D89839] transition-colors font-medium"
        >
          Save
        </button>
      </Modal.Footer>
    </Modal>
  );
}
