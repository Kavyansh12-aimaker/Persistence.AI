import React from 'react';
import { AppSection } from '../types';
import { LayoutGrid, Target, BarChart3, BookOpen, Sparkles } from 'lucide-react';

interface NavigationProps {
  activeSection: AppSection;
  onSectionChange: (section: AppSection) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeSection, onSectionChange }) => {
  const navItems = [
    { id: 'disciplines', label: 'Disciplines', icon: LayoutGrid },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'templates', label: 'Templates', icon: Sparkles },
    { id: 'guide', label: 'Guide', icon: BookOpen },
  ] as const;

  return (
    <nav className="flex items-center gap-1 bg-zinc-950/50 p-1 rounded-full border border-zinc-900 backdrop-blur-md">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSectionChange(item.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all
              ${isActive 
                ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'}
            `}
          >
            <Icon size={14} />
            <span className="hidden md:inline">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
