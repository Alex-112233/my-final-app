import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: {
    focus: number;
    shortBreak: number;
    longBreak: number;
    meditation: number;
  };
  onUpdate: (settings: {
    focus: number;
    shortBreak: number;
    longBreak: number;
    meditation: number;
  }) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onUpdate }: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    onUpdate(localSettings);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-surface p-8 rounded-[3rem] shadow-2xl overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-primary-dim"></div>
            
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-on-surface">偏好设置</h2>
                <p className="text-xs font-medium text-on-surface-variant opacity-60 mt-1 uppercase tracking-widest">设定你的专注步调</p>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-8">
              <SettingItem 
                label="专注时长" 
                value={localSettings.focus} 
                onChange={(v) => setLocalSettings({...localSettings, focus: v})} 
                min={1} 
                max={60}
              />
              <SettingItem 
                label="短暂休息" 
                value={localSettings.shortBreak} 
                onChange={(v) => setLocalSettings({...localSettings, shortBreak: v})} 
                min={1} 
                max={30}
              />
              <SettingItem 
                label="长时间休息" 
                value={localSettings.longBreak} 
                onChange={(v) => setLocalSettings({...localSettings, longBreak: v})} 
                min={1} 
                max={60}
              />
              <SettingItem 
                label="冥想时长" 
                value={localSettings.meditation} 
                onChange={(v) => setLocalSettings({...localSettings, meditation: v})} 
                min={1} 
                max={120}
              />
            </div>

            <button
              onClick={handleSave}
              className="w-full mt-12 bg-primary text-on-primary py-4 rounded-full font-bold flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Save className="w-5 h-5" />
              保存更改
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SettingItem({ label, value, onChange, min, max }: { label: string, value: number, onChange: (v: number) => void, min: number, max: number }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="font-bold text-on-surface text-sm tracking-tight">{label}</span>
        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold">{value} 分钟</span>
      </div>
      <input 
        type="range" 
        min={min} 
        max={max} 
        value={value} 
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-1.5 bg-surface-container-high rounded-full appearance-none cursor-pointer accent-primary"
      />
    </div>
  );
}
