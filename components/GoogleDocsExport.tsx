
import React from 'react';
import { Habit } from '../types';

interface ExportProps {
  habits: Habit[];
}

export const GoogleDocsExport: React.FC<ExportProps> = ({ habits }) => {
  const copyToClipboard = () => {
    let tableHtml = `
      <table border="1" style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr style="background-color: #f3f4f6;">
            <th style="padding: 8px; text-align: left;">Habit</th>
            <th style="padding: 8px; text-align: left;">Description</th>
            <th style="padding: 8px; text-align: center;">Total Completions</th>
            <th style="padding: 8px; text-align: center;">Current Streak</th>
            <th style="padding: 8px; text-align: center;">Longest Streak</th>
          </tr>
        </thead>
        <tbody>
    `;

    habits.forEach(h => {
      tableHtml += `
        <tr>
          <td style="padding: 8px;">${h.title}</td>
          <td style="padding: 8px;">${h.description}</td>
          <td style="padding: 8px; text-align: center;">${h.completionLogs.length}</td>
          <td style="padding: 8px; text-align: center;">${h.currentStreak} days</td>
          <td style="padding: 8px; text-align: center;">${h.longestStreak} days</td>
        </tr>
      `;
    });

    tableHtml += `</tbody></table>`;

    const blob = new Blob([tableHtml], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];

    navigator.clipboard.write(data).then(() => {
      alert('Table copied.');
    }).catch(err => {
      console.error('Failed to copy: ', err);
      const tsv = "Habit\tTotal\tCurrent Streak\tLongest Streak\n" + 
                  habits.map(h => `${h.title}\t${h.completionLogs.length}\t${h.currentStreak}\t${h.longestStreak}`).join("\n");
      navigator.clipboard.writeText(tsv).then(() => alert('TSV copied.'));
    });
  };

  return (
    <button 
      onClick={copyToClipboard}
      className="text-xs font-bold uppercase tracking-widest border-b-2 border-zinc-800 pb-1 text-zinc-600 hover:text-white hover:border-white transition-all"
    >
      Export
    </button>
  );
};
