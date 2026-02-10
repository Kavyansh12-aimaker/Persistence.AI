
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Habit, Frequency, ViewType } from './types';
import { calculateStreaks, getTodayStr, calculateGrowth } from './utils/streakUtils';
import { GrowthLineChart, HabitPerformanceBar } from './components/Charts';
import { GoogleDocsExport } from './components/GoogleDocsExport';
import { getHabitAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('persistence_habits');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeView, setActiveView] = useState<ViewType>('weekly');
  const [showAddModal, setShowAddModal] = useState(false);
  const [coachAnalysis, setCoachAnalysis] = useState<string>("Analyzing your data...");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    localStorage.setItem('persistence_habits', JSON.stringify(habits));
  }, [habits]);

  const refreshAnalysis = useCallback(async () => {
    if (habits.length === 0) {
        setCoachAnalysis("Persistence begins with the first step.");
        return;
    }
    setIsAnalyzing(true);
    const analysis = await getHabitAnalysis(habits);
    setCoachAnalysis(analysis);
    setIsAnalyzing(false);
  }, [habits]);

  // Only run on initial mount to save API quota
  useEffect(() => {
    refreshAnalysis();
  }, []); // Removed [refreshAnalysis] to prevent frequent firing

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const habit: Habit = {
      id: crypto.randomUUID(),
      title: newTitle,
      description: newDesc,
      category: 'General',
      startDate: new Date().toISOString(),
      frequency: Frequency.DAILY,
      completionLogs: [],
      currentStreak: 0,
      longestStreak: 0,
    };

    setHabits([...habits, habit]);
    setNewTitle('');
    setNewDesc('');
    setShowAddModal(false);
  };

  const toggleCompletion = (habitId: string, dateStr: string = getTodayStr()) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const isCompletedOnDate = h.completionLogs.includes(dateStr);
        const newLogs = isCompletedOnDate 
          ? h.completionLogs.filter(l => l !== dateStr)
          : [...h.completionLogs, dateStr];
        
        const streaks = calculateStreaks(newLogs);
        return {
          ...h,
          completionLogs: newLogs,
          currentStreak: streaks.current,
          longestStreak: streaks.longest
        };
      }
      return h;
    }));
  };

  const deleteHabit = (id: string) => {
    if (confirm('Delete this record?')) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const trackingWindow = useMemo(() => {
    return Array.from({ length: 10 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (9 - i));
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'narrow' });
      const dayNum = d.getDate();
      return { dateStr, dayLabel, dayNum };
    });
  }, []);

  const weekGrowth = useMemo(() => calculateGrowth(habits, 7), [habits]);
  const monthGrowth = useMemo(() => calculateGrowth(habits, 30), [habits]);
  const yearGrowth = useMemo(() => calculateGrowth(habits, 365), [habits]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#ededed] p-4 md:p-12 selection:bg-white selection:text-black">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-baseline gap-4 mb-20">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
            Persistence
          </h1>
          <p className="text-zinc-500 text-[10px] mt-1 font-bold tracking-[0.3em] uppercase">The Art of Discipline</p>
        </div>
        <div className="flex items-center gap-10">
          <GoogleDocsExport habits={habits} />
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-8 py-3 white-gradient text-black text-[11px] font-black uppercase tracking-[0.25em] rounded-full shine-glow hover:shine-glow-intense transition-all transform hover:scale-105 active:scale-95"
          >
            Add Habit
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
        
        {/* Habit List */}
        <div className="lg:col-span-7 space-y-16">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-6 px-2">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-600">Disciplines</h2>
            <div className="flex gap-8">
              {(['weekly', 'monthly', 'yearly'] as ViewType[]).map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`text-[10px] font-bold uppercase tracking-widest transition-all ${activeView === view ? 'text-white border-b-2 border-white pb-1' : 'text-zinc-700 hover:text-zinc-500'}`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-12">
            {habits.length === 0 ? (
              <div className="py-24 border border-zinc-900 rounded-[40px] text-center border-dashed">
                <p className="text-zinc-700 text-[10px] font-bold uppercase tracking-[0.3em]">Awaiting first command.</p>
              </div>
            ) : (
              habits.map(habit => (
                <div key={habit.id} className="group flex flex-col gap-10 bg-zinc-900/5 p-4 rounded-[32px] hover:bg-zinc-900/10 transition-colors">
                  <div className="flex items-baseline justify-between gap-4 px-4">
                    <div className="min-w-0">
                      <h3 className="text-2xl font-bold text-white tracking-tight group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.15)] transition-all">
                        {habit.title}
                      </h3>
                      <div className="flex gap-6 mt-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 bg-zinc-950 px-3 py-1.5 rounded-full border border-zinc-800">
                          Streak: <span className="text-white">{habit.currentStreak}d</span>
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 bg-zinc-950 px-3 py-1.5 rounded-full border border-zinc-800">
                          Best: <span className="text-white">{habit.longestStreak}d</span>
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteHabit(habit.id)}
                      className="opacity-0 group-hover:opacity-100 text-zinc-800 hover:text-white transition-all text-[9px] uppercase font-bold tracking-widest"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Rounded Minimal Horizontal Tracking */}
                  <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide px-4 pb-2">
                    {trackingWindow.map(({ dateStr, dayLabel, dayNum }) => {
                      const isToday = dateStr === getTodayStr();
                      const completed = habit.completionLogs.includes(dateStr);
                      return (
                        <button
                          key={dateStr}
                          onClick={() => toggleCompletion(habit.id, dateStr)}
                          className="flex flex-col items-center gap-4 group/day shrink-0"
                        >
                          <div className="flex flex-col items-center">
                            <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isToday ? 'text-white' : 'text-zinc-800 group-hover/day:text-zinc-600'}`}>
                              {dayLabel}
                            </span>
                          </div>
                          <div 
                            className={`w-14 h-14 rounded-[20px] transition-all duration-300 flex items-center justify-center border-2 ${
                              completed 
                              ? 'bg-white border-white text-black shine-glow scale-105' 
                              : isToday 
                                ? 'bg-transparent border-zinc-700 hover:border-zinc-400' 
                                : 'bg-transparent border-zinc-900 hover:border-zinc-800'
                            }`}
                          >
                            {completed && (
                              <svg className="w-6 h-6 text-black animate-glow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Analytics - Right Side */}
        <div className="lg:col-span-5 space-y-24">
          {/* Insights */}
          <section className="space-y-8 bg-zinc-950 p-10 rounded-[40px] border border-zinc-900 shadow-2xl relative group">
             <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700">Strategic Insight</h2>
                <button 
                  onClick={refreshAnalysis} 
                  disabled={isAnalyzing}
                  className="text-[9px] font-bold uppercase tracking-widest text-zinc-800 hover:text-white transition-colors"
                >
                  {isAnalyzing ? "Recalibrating..." : "Refresh"}
                </button>
             </div>
             <div className="relative">
                <p className="text-lg font-medium leading-relaxed text-zinc-200 italic tracking-tight">
                  {isAnalyzing ? "Analyzing performance patterns..." : `"${coachAnalysis}"`}
                </p>
             </div>
          </section>

          {/* Growth Stats */}
          <section className="space-y-8">
             <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 border-b border-zinc-900 pb-4 px-2">Growth Matrix</h2>
             <div className="grid grid-cols-3 gap-8 px-2">
               <div className="bg-[#0a0a0a] p-6 rounded-[24px] border border-zinc-900 group hover:border-zinc-600 transition-all">
                  <span className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.2em] mb-2">Week</span>
                  <span className="text-2xl font-black text-white tracking-tighter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] transition-all">
                    {weekGrowth > 0 ? '+' : ''}{weekGrowth}%
                  </span>
               </div>
               <div className="bg-[#0a0a0a] p-6 rounded-[24px] border border-zinc-900 group hover:border-zinc-600 transition-all">
                  <span className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.2em] mb-2">Month</span>
                  <span className="text-2xl font-black text-white tracking-tighter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] transition-all">
                    {monthGrowth > 0 ? '+' : ''}{monthGrowth}%
                  </span>
               </div>
               <div className="bg-[#0a0a0a] p-6 rounded-[24px] border border-zinc-900 group hover:border-zinc-600 transition-all">
                  <span className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.2em] mb-2">Year</span>
                  <span className="text-2xl font-black text-white tracking-tighter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] transition-all">
                    {yearGrowth > 0 ? '+' : ''}{yearGrowth}%
                  </span>
               </div>
             </div>
          </section>

          {/* Visuals */}
          <section className="space-y-20">
            <div className="bg-zinc-950/50 p-8 rounded-[48px] border border-zinc-900">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 mb-10 px-2">Performance Flow</h2>
              <GrowthLineChart habits={habits} />
            </div>
            <div className="bg-zinc-950/50 p-8 rounded-[48px] border border-zinc-900">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 mb-10 px-2">Dominance</h2>
              <HabitPerformanceBar habits={habits} />
            </div>
          </section>
        </div>
      </main>

      {/* Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/98 backdrop-blur-3xl">
          <div className="w-full max-lg p-12 bg-zinc-950 border border-zinc-800 rounded-[64px] shadow-[0_0_100px_rgba(255,255,255,0.05)]">
            <div className="flex justify-between items-center mb-16 px-2">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.5em] text-white">New Discipline</h2>
              <button onClick={() => setShowAddModal(false)} className="w-12 h-12 flex items-center justify-center text-zinc-600 hover:text-white transition-all bg-black rounded-full border border-zinc-800 hover:border-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={addHabit} className="space-y-16">
              <div className="px-2">
                <label className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em] mb-4">Designation</label>
                <input 
                  autoFocus
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="HABIT NAME"
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-4 text-2xl font-bold focus:border-white outline-none transition-all placeholder:text-zinc-900 uppercase tracking-widest text-white"
                />
              </div>
              <div className="px-2">
                <label className="block text-[9px] font-bold text-zinc-700 uppercase tracking-[0.3em] mb-4">Manifesto</label>
                <textarea 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="MISSION PARAMETERS"
                  rows={2}
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-4 text-base font-bold focus:border-white outline-none transition-all placeholder:text-zinc-900 uppercase tracking-widest resize-none text-zinc-200"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-6 white-gradient text-black font-black uppercase tracking-[0.5em] text-[12px] rounded-full shine-glow hover:shine-glow-intense transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl"
              >
                Initialize Discipline
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
