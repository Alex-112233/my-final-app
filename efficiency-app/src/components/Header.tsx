import React from 'react';
import { Menu } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  title: string;
  user: UserProfile;
  onMenuClick: () => void;
}

export default function Header({ title, user, onMenuClick }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-header flex justify-between items-center w-full px-6 py-4">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="hover:bg-primary/10 transition-colors p-2 rounded-full active:scale-95"
        >
          <Menu className="w-5 h-5 text-primary" />
        </button>
        <h1 className="text-xl font-semibold tracking-tighter text-primary">{title}</h1>
      </div>
      <div className="flex items-center gap-6">
        <div 
          onClick={onMenuClick}
          className="w-10 h-10 rounded-full overflow-hidden border-2 border-surface-container-high transition-transform hover:scale-105 cursor-pointer"
        >
          <img 
            alt={user.name} 
            src={user.avatar} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
