import React, { useState, useEffect } from 'react';
import { RotateCcw, Settings, Pause, Play, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import SettingsModal from './SettingsModal';

interface TimerViewProps {
  settings: {
    focus: number;
    shortBreak: number;
    longBreak: number;
    meditation: number;
  };
  onUpdateSettings: (s: any) => void;
  onPomodoroComplete: () => void;
}

type TimerMode = 'focus' | 'short' | 'long';

export default function TimerView({ settings, onUpdateSettings, onPomodoroComplete }: TimerViewProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(settings.focus * 60);
  const [isActive, setIsActive] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Update time left when mode or settings change
  useEffect(() => {
    if (!isActive) {
      if (mode === 'focus') setTimeLeft(settings.focus * 60);
      else if (mode === 'short') setTimeLeft(settings.shortBreak * 60);
      else if (mode === 'long') setTimeLeft(settings.longBreak * 60);
    }
  }, [mode, settings, isActive]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else {
      clearInterval(interval);
      if (timeLeft === 0) {
        setIsActive(false);
        if (mode === 'focus') {
          onPomodoroComplete();
        }
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getModeLabel = () => {
    switch (mode) {
      case 'focus': return '深度工作阶段';
      case 'short': return '短暂休息阶段';
      case 'long': return '长时间休息阶段';
    }
  };

  const getTotalTimeForMode = () => {
    if (mode === 'focus') return settings.focus * 60;
    if (mode === 'short') return settings.shortBreak * 60;
    return settings.longBreak * 60;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 pt-24 pb-32 max-w-lg mx-auto w-full">
      <div className="w-full mb-12 text-center">
        <span className="text-primary font-bold tracking-widest text-[10px] uppercase mb-2 block opacity-70">
          {getModeLabel()}
        </span>
        <h2 className="text-on-background font-bold text-3xl tracking-tight">
          {mode === 'focus' ? '保持专注' : '放松一下'}
        </h2>
      </div>

      <div className="relative w-full aspect-square max-w-[320px] flex items-center justify-center mb-16">
        <div className="absolute inset-0 rounded-full border-[12px] border-surface-container-high opacity-50"></div>
        <div className="relative z-10 text-center timer-glow w-[85%] h-[85%] rounded-full bg-surface-container-lowest flex flex-col items-center justify-center transition-transform hover:scale-[1.02] duration-500 shadow-xl shadow-primary/5">
          <button className="group relative" onClick={() => setIsSettingsOpen(true)}>
            <span className="text-on-surface-variant font-bold text-[10px] uppercase tracking-widest mb-1 block group-hover:text-primary transition-colors opacity-60">
              {isActive ? '进行中' : '准备开始'}
            </span>
            <div className="font-manrope font-medium text-7xl tracking-tighter text-on-surface leading-none">
              {formatTime(timeLeft)}
            </div>
            <Edit3 className="w-4 h-4 text-outline-variant absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <motion.circle 
            initial={{ pathLength: 1 }}
            animate={{ pathLength: timeLeft / getTotalTimeForMode() }}
            transition={{ duration: 1, ease: "linear" }}
            cx="50%" 
            cy="50%" 
            fill="none" 
            r="48%" 
            className="stroke-primary"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex items-center gap-12 mb-16">
        <button 
          onClick={() => { 
            setIsActive(false);
            if (mode === 'focus') setTimeLeft(settings.focus * 60);
            else if (mode === 'short') setTimeLeft(settings.shortBreak * 60);
            else if (mode === 'long') setTimeLeft(settings.longBreak * 60);
          }}
          className="flex flex-col items-center gap-2 group"
        >
          <div className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant group-hover:bg-surface-container-highest transition-colors active:scale-90 duration-200">
            <RotateCcw className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant opacity-60">重置</span>
        </button>

        <button 
          onClick={() => setIsActive(!isActive)}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary-dim flex items-center justify-center text-on-primary shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
        >
          {isActive ? <Pause className="w-10 h-10 fill-on-primary" /> : <Play className="w-10 h-10 fill-on-primary ml-1" />}
        </button>

        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="flex flex-col items-center gap-2 group"
        >
          <div className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant group-hover:bg-surface-container-highest transition-colors active:scale-90 duration-200">
            <Settings className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant opacity-60">设置</span>
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 w-full justify-center">
        {[
          { id: 'focus' as TimerMode, label: '专注模式' },
          { id: 'short' as TimerMode, label: '短暂休息' },
          { id: 'long' as TimerMode, label: '长时间休息' }
        ].map((m) => (
          <button 
            key={m.id}
            onClick={() => { setMode(m.id); setIsActive(false); }}
            className={`px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
              mode === m.id ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' : 'bg-surface-container-high text-on-surface-variant opacity-70 hover:opacity-100'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        settings={settings}
        onUpdate={onUpdateSettings}
      />
    </div>
  );
}
