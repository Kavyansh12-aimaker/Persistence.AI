import React, { useState } from 'react';
import { Goal } from '../types';
import { Plus, Target, CheckCircle2, Clock } from 'lucide-react';

export const GoalsPage: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('persistence_goals');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Complete 100 days of Meditation', targetDate: '2026-06-01', progress: 45, status: 'active' },
      { id: '2', title: 'Run a Half Marathon', targetDate: '2026-09-15', progress: 20, status: 'active' },
    ];
  });

  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const addGoal = () => {
    if (!newTitle.trim()) return;
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      title: newTitle,
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      progress: 0,
      status: 'active'
    };
    const updated = [...goals, newGoal];
    setGoals(updated);
    localStorage.setItem('persistence_goals', JSON.stringify(updated));
    setNewTitle('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center border-b border-zinc-900 pb-6">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-white uppercase">Strategic Objectives</h2>
          <p className="text-zinc-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Long-term vision mapping</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {goals.map(goal => (
          <div key={goal.id} className="bg-zinc-950 border border-zinc-900 p-8 rounded-[40px] group hover:border-zinc-700 transition-all">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-zinc-900 rounded-2xl text-zinc-400 group-hover:text-white transition-colors">
                <Target size={24} />
              </div>
              <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${goal.status === 'active' ? 'border-emerald-500/30 text-emerald-500 bg-emerald-500/5' : 'border-zinc-800 text-zinc-500'}`}>
                {goal.status}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mb-4 tracking-tight">{goal.title}</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                <span>Progress</span>
                <span className="text-white">{goal.progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-1000 ease-out" 
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <div className="flex items-center gap-2 text-[9px] font-bold text-zinc-600 uppercase tracking-widest">
                <Clock size={12} />
                <span>Target: {new Date(goal.targetDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-900 p-10 rounded-[48px]">
            <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-8">New Objective</h3>
            <input 
              autoFocus
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder="GOAL TITLE"
              className="w-full bg-transparent border-b-2 border-zinc-900 py-4 text-xl font-bold focus:border-white outline-none transition-all placeholder:text-zinc-800 text-white uppercase"
            />
            <div className="flex gap-4 mt-10">
              <button 
                onClick={() => setShowAdd(false)}
                className="flex-1 py-4 border border-zinc-800 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={addGoal}
                className="flex-1 py-4 bg-white text-black rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all"
              >
                Initialize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
