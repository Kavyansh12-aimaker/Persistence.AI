
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Habit, Frequency, ViewType, User, AppSection } from './types';
import { calculateStreaks, getTodayStr, calculateGrowth } from './utils/streakUtils';
import { GrowthLineChart, HabitPerformanceBar } from './components/Charts';
import { GoogleDocsExport } from './components/GoogleDocsExport';
import { getHabitAnalysis } from './services/geminiService';
import { AuthPage } from './components/AuthPage';
import { getCurrentUser, logout } from './services/authService';
import { Navigation } from './components/Navigation';
import { GoalsPage } from './components/GoalsPage';
import { TemplatesPage } from './components/TemplatesPage';
import { GuidePage } from './components/GuidePage';
import { Sparkles, LogOut, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [hasFollowed, setHasFollowed] = useState<boolean>(() => {
    return localStorage.getItem('persistence_followed_ig') === 'true';
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);
  const [clickedFollowLink, setClickedFollowLink] = useState(false);
  const [activeSection, setActiveSection] = useState<AppSection>('disciplines');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [activeView, setActiveView] = useState<ViewType>('weekly');
  const [showAddModal, setShowAddModal] = useState(false);
  const [coachAnalysis, setCoachAnalysis] = useState<string>("Analyzing your data...");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Load habits when user changes
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`persistence_habits_${user.id}`);
      setHabits(saved ? JSON.parse(saved) : []);
    } else {
      setHabits([]);
    }
  }, [user]);

  // Save habits when they change
  useEffect(() => {
    if (user && habits.length >= 0) {
      localStorage.setItem(`persistence_habits_${user.id}`, JSON.stringify(habits));
    }
  }, [habits, user]);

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

  useEffect(() => {
    if (user) refreshAnalysis();
  }, [user]);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const handleFollowConfirm = () => {
    if (!clickedFollowLink) {
      setFollowError("Verification failed: Follow link not accessed.");
      return;
    }
    
    setIsVerifying(true);
    setFollowError(null);
    
    // Simulate API verification delay
    setTimeout(() => {
      localStorage.setItem('persistence_followed_ig', 'true');
      setHasFollowed(true);
      setIsVerifying(false);
    }, 2500);
  };

  const addHabitFromTemplate = (habit: Habit) => {
    setHabits([...habits, habit]);
    setActiveSection('disciplines');
  };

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

  const deleteIndividualHabit = (id: string) => {
    if (confirm('Purge this specific discipline?')) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const resetHabitTicks = (id: string) => {
    if (confirm('Remove all completion ticks for this habit? (Streaks will reset)')) {
      setHabits(prev => prev.map(h => {
        if (h.id === id) {
          return {
            ...h,
            completionLogs: [],
            currentStreak: 0,
            longestStreak: 0
          };
        }
        return h;
      }));
    }
  };

  const deleteAllHabits = () => {
    if (confirm('CRITICAL: Permanently remove ALL habits and progress from this account?')) {
      setHabits([]);
    }
  };

  // Tracking Window: Strictly from Registration Date to Today
  const trackingWindow = useMemo(() => {
    if (!user) return [];
    
    const start = new Date(user.createdAt);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // We show at least 7 columns for aesthetic balance
    const displayCount = Math.max(7, diffDays + 1);
    
    return Array.from({ length: displayCount }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'narrow' });
      const dayNum = d.getDate();
      return { dateStr, dayLabel, dayNum };
    }).reverse(); // Most recent first for usability
  }, [user]);

  const weekGrowth = useMemo(() => calculateGrowth(habits, 7), [habits]);
  const monthGrowth = useMemo(() => calculateGrowth(habits, 30), [habits]);
  const yearGrowth = useMemo(() => calculateGrowth(habits, 365), [habits]);

  if (!user) {
    return <AuthPage onAuthSuccess={setUser} />;
  }

  if (!hasFollowed) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="w-full max-w-md space-y-12 text-center">
          <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tighter text-white uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
              Persistence
            </h1>
            <p className="text-zinc-600 text-[10px] font-bold tracking-[0.4em] uppercase">
              Social Verification Required
            </p>
          </div>

          <div className="bg-zinc-950 p-10 rounded-[48px] border border-zinc-900 shadow-2xl space-y-10">
            <div className="space-y-4">
              <p className="text-zinc-400 text-sm font-medium leading-relaxed">
                To access the high-performance tracking terminal, you must join our discipline community on Instagram.
              </p>
            </div>

            <div className="space-y-6">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={() => setClickedFollowLink(true)}
                className="block w-full py-5 border border-zinc-800 text-white font-bold uppercase tracking-[0.3em] text-[11px] rounded-full hover:bg-white hover:text-black transition-all transform hover:scale-[1.02] active:scale-95"
              >
                Follow on Instagram
              </a>
              
              <button 
                onClick={handleFollowConfirm}
                disabled={isVerifying}
                className="w-full py-5 white-gradient text-black font-black uppercase tracking-[0.5em] text-[11px] rounded-full shine-glow hover:shine-glow-intense transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50"
              >
                {isVerifying ? 'Verifying Follow...' : 'I have followed'}
              </button>
            </div>

            {followError && (
              <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                {followError}
              </p>
            )}

            <button 
              onClick={handleLogout}
              className="text-[9px] font-bold text-zinc-700 uppercase tracking-widest hover:text-white transition-colors"
            >
              Cancel & Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#ededed] p-4 md:p-12 selection:bg-white selection:text-black">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 mb-20">
        <div className="flex items-center gap-6">
          <div className="relative">
            <h1 className="text-4xl font-black tracking-tighter text-white uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
              Persistence
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                <Sparkles size={10} className="text-emerald-500" />
                <span className="text-emerald-500 text-[8px] font-black uppercase tracking-widest">Lifetime Member</span>
              </div>
              <span className="w-1 h-1 bg-zinc-800 rounded-full" />
              <p className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase">
                {user.email.split('@')[0]}
              </p>
            </div>
          </div>
        </div>

        <Navigation activeSection={activeSection} onSectionChange={setActiveSection} />

        <div className="flex items-center gap-6">
          <GoogleDocsExport habits={habits} />
          <button 
            onClick={handleLogout}
            className="p-3 text-zinc-700 hover:text-white transition-all bg-zinc-950 border border-zinc-900 rounded-full hover:border-white"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {activeSection === 'disciplines' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Habit List */}
            <div className="lg:col-span-7 space-y-16">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-6 px-2">
                <div className="flex items-center gap-4">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-600">Current Disciplines</h2>
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-1.5 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded-full hover:scale-105 transition-all"
                  >
                    Add New
                  </button>
                </div>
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
                    <p className="text-zinc-700 text-[10px] font-bold uppercase tracking-[0.3em]">System idle. Define a discipline to begin tracking growth.</p>
                  </div>
                ) : (
                  habits.map(habit => (
                    <div key={habit.id} className="group flex flex-col gap-10 bg-zinc-900/5 p-4 rounded-[32px] hover:bg-zinc-900/10 transition-colors border border-transparent hover:border-zinc-900">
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
                        <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={() => resetHabitTicks(habit.id)}
                            className="text-zinc-800 hover:text-white transition-all text-[9px] uppercase font-bold tracking-widest px-2"
                          >
                            Reset
                          </button>
                          <button 
                            onClick={() => deleteIndividualHabit(habit.id)}
                            className="text-zinc-800 hover:text-red-500 transition-all text-[9px] uppercase font-bold tracking-widest px-2"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Horizontal Tracking Window */}
                      <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide px-4 pb-2 flex-row-reverse justify-end">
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

            {/* Analytics Section */}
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
                      {isAnalyzing ? "Processing..." : "Sync"}
                    </button>
                 </div>
                 <div className="relative">
                    <p className="text-lg font-medium leading-relaxed text-zinc-200 italic tracking-tight">
                      {isAnalyzing ? "Recalibrating growth vectors..." : `"${coachAnalysis}"`}
                    </p>
                 </div>
              </section>

              {/* Performance Matrix - Fixed Alignment */}
              <section className="space-y-8">
                 <div className="flex items-center border-b border-zinc-900 pb-4 mb-4">
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 px-2">Performance Matrix</h2>
                 </div>
                 <div className="grid grid-cols-3 gap-6">
                   {[
                     { label: 'Week', value: weekGrowth },
                     { label: 'Month', value: monthGrowth },
                     { label: 'Year', value: yearGrowth }
                   ].map((item) => (
                     <div key={item.label} className="bg-[#0a0a0a] py-6 px-4 rounded-[28px] border border-zinc-900 group hover:border-zinc-600 transition-all flex flex-col items-center justify-center text-center">
                        <span className="block text-[8px] font-black text-zinc-700 uppercase tracking-[0.3em] mb-2">{item.label}</span>
                        <span className={`text-xl font-black tracking-tighter transition-all group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] ${item.value >= 0 ? 'text-white' : 'text-red-500'}`}>
                          {item.value > 0 ? '+' : ''}{item.value}%
                        </span>
                     </div>
                   ))}
                 </div>
              </section>

              <div className="flex justify-center pt-8">
                <button 
                  onClick={deleteAllHabits}
                  className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-zinc-800 hover:text-red-500 transition-all"
                >
                  <Trash2 size={12} />
                  Purge All Data
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'goals' && <GoalsPage />}
        {activeSection === 'templates' && <TemplatesPage onAddHabit={addHabitFromTemplate} />}
        {activeSection === 'guide' && <GuidePage />}
        {activeSection === 'analytics' && (
          <div className="space-y-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="border-b border-zinc-900 pb-6">
              <h2 className="text-3xl font-black tracking-tighter text-white uppercase">Deep Analytics</h2>
              <p className="text-zinc-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Growth vector analysis</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-zinc-950/50 p-10 rounded-[48px] border border-zinc-900">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 mb-10 px-2">Intensity Flow</h2>
                <GrowthLineChart habits={habits} />
              </div>
              <div className="bg-zinc-950/50 p-10 rounded-[48px] border border-zinc-900">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-700 mb-10 px-2">Contribution</h2>
                <HabitPerformanceBar habits={habits} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/98 backdrop-blur-3xl">
          <div className="w-full max-w-lg p-12 bg-zinc-950 border border-zinc-800 rounded-[64px] shadow-[0_0_100px_rgba(255,255,255,0.05)]">
            <div className="flex justify-between items-center mb-16 px-2">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.5em] text-white">Initialize Discipline</h2>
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
                  placeholder="CORE MISSION"
                  rows={2}
                  className="w-full bg-transparent border-b-2 border-zinc-900 py-4 text-base font-bold focus:border-white outline-none transition-all placeholder:text-zinc-900 uppercase tracking-widest resize-none text-zinc-200"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-6 white-gradient text-black font-black uppercase tracking-[0.5em] text-[12px] rounded-full shine-glow hover:shine-glow-intense transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl"
              >
                Start Persistence
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
