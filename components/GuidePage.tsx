import React from 'react';
import { Play, BookOpen, Shield, Zap, Globe } from 'lucide-react';

export const GuidePage: React.FC = () => {
  const steps = [
    { title: 'Define Disciplines', desc: 'Start by adding habits you want to master. Be specific about the mission.', icon: Zap },
    { title: 'Track Daily', desc: 'Mark your progress every day. Persistence is built through consistency.', icon: Shield },
    { title: 'Analyze Growth', desc: 'Use the analytics dashboard to see your intensity flow and contribution.', icon: Globe },
  ];

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black tracking-tighter text-white uppercase">Operational Guide</h2>
        <p className="text-zinc-500 text-[10px] font-bold tracking-[0.4em] uppercase">Mastering the Persistence Terminal</p>
      </div>

      {/* Video Tutorial Placeholder */}
      <div className="relative group aspect-video bg-zinc-950 rounded-[48px] border border-zinc-900 overflow-hidden shadow-2xl">
        <img 
          src="https://picsum.photos/seed/persistence/1280/720?blur=2" 
          alt="Tutorial Thumbnail" 
          className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          <button className="w-20 h-20 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.4)] hover:scale-110 transition-transform">
            <Play size={32} fill="currentColor" />
          </button>
          <div className="text-center">
            <p className="text-white font-black uppercase tracking-[0.3em] text-sm">Video Tutorial</p>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">12:45 • High Performance Training</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={i} className="space-y-4">
              <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center text-white border border-zinc-800">
                <Icon size={20} />
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">{step.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{step.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-zinc-950 border border-zinc-900 p-10 rounded-[48px] space-y-6">
        <div className="flex items-center gap-4 border-b border-zinc-900 pb-6">
          <BookOpen className="text-zinc-500" />
          <h3 className="text-xl font-black text-white uppercase tracking-tighter">System Manifesto</h3>
        </div>
        <div className="prose prose-invert max-w-none text-zinc-400 text-sm leading-relaxed space-y-4">
          <p>
            Persistence is not just a tracker; it is a high-performance environment designed to eliminate friction between intent and action.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Disciplines:</strong> Your daily habits. The core of your growth.</li>
            <li><strong>Goals:</strong> The North Star. Where you are heading long-term.</li>
            <li><strong>Analytics:</strong> The mirror. Data-driven feedback on your actual performance.</li>
          </ul>
          <p className="pt-4 text-zinc-600 font-bold uppercase tracking-widest text-[10px]">
            Lifetime Updates Included • Version 2.4.0 • Enterprise Grade
          </p>
        </div>
      </div>
    </div>
  );
};
