import React, { useState, useEffect, useRef } from 'react';
import { Play, Droplets, Trees, Coffee, Waves, Volume2, Star, Settings, Pause, RotateCcw, Image as ImageIcon, Flame, Moon, BookOpen, Wind as WindIcon } from 'lucide-react';
import { motion } from 'motion/react';
import SettingsModal from './SettingsModal';

interface MeditationViewProps {
  settings: {
    focus: number;
    shortBreak: number;
    longBreak: number;
    meditation: number;
  };
  onUpdateSettings: (s: any) => void;
  onMeditationComplete: (minutes: number) => void;
}

export default function MeditationView({ settings, onUpdateSettings, onMeditationComplete }: MeditationViewProps) {
  const [selectedSound, setSelectedSound] = useState('雨声');
  const [timeLeft, setTimeLeft] = useState(settings.meditation * 60);
  const [isActive, setIsActive] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [title, setTitle] = useState('深呼吸');
  const [subtitle, setSubtitle] = useState('在宁静的声音中寻找你的避风港。');
  const [bgImage, setBgImage] = useState<string | null>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return localStorage.getItem('meditation_bg_image');
      }
    } catch (e) {
      console.error("Storage access blocked", e);
    }
    return null;
  });
  const [volume, setVolume] = useState(65);

  useEffect(() => {
    if (bgImage && typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('meditation_bg_image', bgImage);
      } catch (e) {
        console.error("Storage write failed", e);
      }
    }
  }, [bgImage]);
  
  const [meditationTimeToday, setMeditationTimeToday] = useState(() => {
    try {
      const saved = localStorage.getItem('app_stats');
      if (saved) return JSON.parse(saved).meditationMinutesToday || 0;
    } catch {}
    return 0;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(settings.meditation * 60);
    }
  }, [settings.meditation, isActive]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBgImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
        // Every 60 seconds of real-time passing, increment today's meditation time
        // Since this is a UI mock, we can just increment it every minute or based on the timer
      }, 1000);
    } else {
      clearInterval(interval);
      if (timeLeft === 0) {
        setIsActive(false);
        setMeditationTimeToday(prev => prev + settings.meditation);
        onMeditationComplete(settings.meditation);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, settings.meditation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const sounds = [
    { name: '雨声', icon: Droplets },
    { name: '森林', icon: Trees },
    { name: '咖啡馆', icon: Coffee },
    { name: '海洋', icon: Waves },
    { name: '篝火', icon: Flame },
    { name: '深夜', icon: Moon },
    { name: '图书馆', icon: BookOpen },
    { name: '微风', icon: WindIcon },
  ];

  return (
    <div className="pt-24 px-6 max-w-4xl mx-auto space-y-12 pb-32">
      <header 
        className="relative overflow-hidden rounded-[2.5rem] h-56 flex flex-col justify-end p-10 text-on-primary shadow-2xl shadow-primary/20 transition-all duration-500 hover:shadow-primary/30 group"
        style={bgImage ? { backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
      >
        {!bgImage && <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-dim z-0"></div>}
        {bgImage && <div className="absolute inset-0 bg-black/30 z-0"></div>}
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] z-1"></div>
        
        <div className="relative z-10 flex flex-col justify-end w-full">
          <input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent border-none outline-none text-4xl font-bold tracking-tight text-on-primary placeholder:text-on-primary/40 focus:ring-2 focus:ring-white/20 rounded-lg p-0 -ml-1 pl-1 transition-all"
            spellCheck={false}
          />
          <input 
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="bg-transparent border-none outline-none font-medium text-on-primary/80 mt-1 placeholder:text-on-primary/30 focus:ring-2 focus:ring-white/20 rounded-lg p-0 -ml-1 pl-1 transition-all"
            spellCheck={false}
          />
        </div>

        <button 
          onClick={() => fileInputRef.current?.click()}
          className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-white hover:bg-white/40 transition-all border border-white/20 shadow-xl active:scale-90 z-20 group-hover:scale-110"
          title="点击从相册更换背景"
        >
          <div className="relative">
            <ImageIcon className="w-6 h-6" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full border-2 border-white animate-pulse"></div>
          </div>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleImageUpload} 
        />
      </header>

      <section className="flex flex-col items-center justify-center space-y-10 py-8 relative">
        <div className="relative flex items-center justify-center w-72 h-72">
          <svg className="absolute w-full h-full -rotate-90">
            <circle className="text-surface-container-high" cx="144" cy="144" fill="transparent" r="130" stroke="currentColor" strokeWidth="8"></circle>
            <motion.circle 
              initial={{ strokeDashoffset: 816 }}
              animate={{ strokeDashoffset: 816 * (1 - timeLeft / (settings.meditation * 60)) }}
              transition={{ duration: 1, ease: "linear" }}
              cx="144" 
              cy="144" 
              fill="transparent" 
              r="130" 
              className="text-primary"
              stroke="currentColor" 
              strokeDasharray="816" 
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-center z-10">
            <span className="block font-manrope text-5xl font-medium tracking-tighter text-on-surface mb-2">
              {formatTime(timeLeft)}
            </span>
            <p className="text-[10px] font-bold text-on-surface-variant tracking-widest uppercase opacity-60">
              {isActive ? '正在禅修' : '剩余时间'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <button 
            onClick={() => { setIsActive(false); setTimeLeft(settings.meditation * 60); }}
            className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest transition-all"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => setIsActive(!isActive)}
            className="bg-gradient-to-br from-primary to-primary-dim text-on-primary w-20 h-20 rounded-full flex items-center justify-center shadow-2xl shadow-primary/30 hover:scale-105 transition-transform active:scale-95 group"
          >
            {isActive ? <Pause className="w-10 h-10 fill-on-primary" /> : <Play className="w-10 h-10 fill-on-primary ml-1" />}
          </button>

          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest transition-all"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-on-surface tracking-tight">声音库</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {sounds.map((sound) => {
            const Icon = sound.icon;
            const isSelected = selectedSound === sound.name;
            return (
              <motion.div
                whileTap={{ scale: 0.95 }}
                key={sound.name}
                onClick={() => setSelectedSound(sound.name)}
                className={`p-6 rounded-3xl flex flex-col items-center gap-3 transition-all cursor-pointer group border-2 ${
                  isSelected ? 'bg-primary/10 border-primary/20' : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md transition-transform group-hover:scale-110 ${
                  isSelected ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-sm font-bold ${isSelected ? 'text-primary' : 'text-on-surface-variant opacity-70'}`}>
                  {sound.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="bg-surface-container-low p-8 rounded-[2.5rem] space-y-6 border border-black/5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-on-surface-variant opacity-60" />
            <span className="font-bold text-on-surface text-sm tracking-tight">环境音量</span>
          </div>
          <span className="text-xs font-bold text-on-surface-variant opacity-60">{volume}%</span>
        </div>
        <div className="relative w-full h-8 flex items-center">
          <input 
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => setVolume(parseInt(e.target.value))}
            className="w-full h-2 bg-surface-container-high rounded-full appearance-none cursor-pointer accent-primary slider-thumb-custom"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-secondary-container p-8 rounded-[2.5rem] flex flex-col justify-between h-56 group hover:shadow-lg transition-all duration-300">
          <div>
            <h3 className="text-on-secondary-container text-lg font-bold">今日旅程</h3>
            <p className="text-on-secondary-container/70 text-sm font-medium mt-1">你今天已经完成了 {meditationTimeToday} 分钟的深度专注。</p>
          </div>
          <div className="flex items-end justify-between">
            <div className="flex gap-2 h-20 items-end">
              {[0.4, 0.6, 0.9, 0.5, 0.7, 0.3, meditationTimeToday / 60].map((h, i) => (
                <motion.div 
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.min(h * 100, 100)}%` }}
                  transition={{ delay: i * 0.1, duration: 0.8 }}
                  className={`w-2 rounded-full ${i === 6 ? 'bg-white' : 'bg-on-secondary-container/20'}`}
                />
              ))}
            </div>
            <div className="text-right">
              <span className="block text-xs font-bold text-on-secondary-container/60 uppercase tracking-widest mb-1">目标完成度</span>
              <span className="text-4xl font-extrabold text-on-secondary-container tracking-tighter">
                {Math.round((meditationTimeToday / 60) * 100)}%
              </span>
            </div>
          </div>
        </div>
        <div className={`p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-4 border transition-all duration-500 group hover:shadow-lg ${
          meditationTimeToday >= 30 
            ? 'bg-primary/10 border-primary/20 text-primary' 
            : 'bg-surface-container-low border-black/5 text-on-surface-variant opacity-50 grayscale'
        }`}>
          <Star className={`w-12 h-12 transition-transform duration-500 group-hover:scale-110 ${
            meditationTimeToday >= 30 ? 'text-primary fill-primary/20' : 'text-on-surface-variant'
          }`} />
          <div>
            <p className="font-bold leading-tight text-sm tracking-tight px-4">
              {meditationTimeToday >= 30 ? '已解锁：禅修大师' : '解锁进度：30分钟'}
            </p>
            {meditationTimeToday < 30 && (
              <p className="text-[10px] uppercase tracking-widest mt-1 opacity-60">还差 {30 - meditationTimeToday} 分钟</p>
            )}
          </div>
        </div>
      </section>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        settings={settings}
        onUpdate={onUpdateSettings}
      />
    </div>
  );
}
