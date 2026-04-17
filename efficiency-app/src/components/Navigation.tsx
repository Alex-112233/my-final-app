import React from 'react';
import { Timer, Wind, FileText, Calendar, Mic, BarChart3 } from 'lucide-react';
import { ViewType } from '../types';
import { motion } from 'motion/react';

interface NavigationProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export default function Navigation({ currentView, onViewChange }: NavigationProps) {
  const tabs = [
    { id: 'timer' as ViewType, icon: Timer },
    { id: 'meditation' as ViewType, icon: Wind },
    { id: 'memo' as ViewType, icon: Mic },
    { id: 'kanban' as ViewType, icon: FileText },
    { id: 'calendar' as ViewType, icon: Calendar },
    { id: 'stats' as ViewType, icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full glass-nav flex justify-around items-center px-4 pb-8 pt-4 z-50 rounded-t-[3rem] shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentView === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onViewChange(tab.id)}
            className={`relative flex flex-col items-center justify-center p-4 transition-all duration-300 active:scale-95 ${
              isActive ? 'text-primary' : 'text-on-surface-variant/50 hover:text-primary/70'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="nav-bg"
                className="absolute inset-0 bg-primary/10 rounded-full"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <Icon className={`w-6 h-6 relative z-10 ${isActive ? 'fill-primary/20' : ''}`} />
          </button>
        );
      })}
    </nav>
  );
}
