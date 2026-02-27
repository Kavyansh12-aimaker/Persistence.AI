import React from 'react';
import { HabitTemplate, Habit, Frequency } from '../types';
import { Sparkles, Brain, Dumbbell, Book, Code, Plus } from 'lucide-react';

interface TemplatesPageProps {
  onAddHabit: (habit: Habit) => void;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ onAddHabit }) => {
  const templates: HabitTemplate[] = [
    { id: '1', title: 'Deep Work', description: '90 minutes of focused, distraction-free work.', category: 'Productivity', icon: 'Code' },
    { id: '2', title: 'Mindfulness', description: '10 minutes of guided meditation.', category: 'Mental Health', icon: 'Brain' },
    { id: '3', title: 'Physical Training', description: 'Resistance training or high-intensity cardio.', category: 'Fitness', icon: 'Dumbbell' },
    { id: '4', title: 'Active Learning', description: 'Read 20 pages of a non-fiction book.', category: 'Growth', icon: 'Book' },
  ];

  const handleUseTemplate = (template: HabitTemplate) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      title: template.title,
      description: template.description,
      category: template.category,
      startDate: new Date().toISOString(),
      frequency: Frequency.DAILY,
      completionLogs: [],
      currentStreak: 0,
      longestStreak: 0,
    };
    onAddHabit(newHabit);
  };

  const getIcon = (name?: string) => {
    switch (name) {
      case 'Brain': return <Brain size={24} />;
      case 'Dumbbell': return <Dumbbell size={24} />;
      case 'Book': return <Book size={24} />;
      case 'Code': return <Code size={24} />;
      default: return <Sparkles size={24} />;
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="border-b border-zinc-900 pb-6">
        <h2 className="text-3xl font-black tracking-tighter text-white uppercase">Discipline Blueprints</h2>
        <p className="text-zinc-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Pre-configured growth templates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {templates.map(template => (
          <div key={template.id} className="bg-zinc-950 border border-zinc-900 p-8 rounded-[40px] group hover:border-zinc-700 transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-zinc-900 rounded-2xl text-zinc-400 group-hover:text-white transition-colors">
                  {getIcon(template.icon)}
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-zinc-800 text-zinc-500">
                  {template.category}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2 tracking-tight">{template.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed mb-8">{template.description}</p>
            </div>
            
            <button 
              onClick={() => handleUseTemplate(template)}
              className="w-full py-4 bg-zinc-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2"
            >
              <Plus size={14} />
              Deploy Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
