
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';
import { Habit } from '../types';

interface ChartsProps {
  habits: Habit[];
}

export const GrowthLineChart: React.FC<ChartsProps> = ({ habits }) => {
  const data = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const dateStr = d.toISOString().split('T')[0];
    const count = habits.reduce((acc, h) => acc + (h.completionLogs.includes(dateStr) ? 1 : 0), 0);
    return {
      date: dateStr.split('-').slice(1).join('/'),
      completions: count,
    };
  });

  return (
    <div className="h-48 w-full px-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffffff" stopOpacity={0.25}/>
              <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="0" stroke="#111" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#333" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            dy={15}
          />
          <YAxis 
            stroke="#333" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            dx={-15}
          />
          <Tooltip 
            cursor={{ stroke: '#444' }}
            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '16px', fontSize: '10px' }}
            itemStyle={{ color: '#fff' }}
          />
          <Area 
            type="monotone" 
            dataKey="completions" 
            stroke="#fff" 
            fillOpacity={1} 
            fill="url(#colorComp)" 
            strokeWidth={3}
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const HabitPerformanceBar: React.FC<ChartsProps> = ({ habits }) => {
  const data = habits.map(h => ({
    name: h.title,
    completions: h.completionLogs.length,
  })).sort((a, b) => b.completions - a.completions).slice(0, 5);

  return (
    <div className="h-48 w-full px-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            stroke="#333" 
            fontSize={9} 
            width={80}
            tickLine={false} 
            axisLine={false}
          />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '16px', fontSize: '10px' }}
          />
          <Bar dataKey="completions" radius={[15, 15, 15, 15]} barSize={16}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={index === 0 ? '#ffffff' : '#111'} 
                stroke={index === 0 ? '#fff' : '#222'}
                className={index === 0 ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]' : ''}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
