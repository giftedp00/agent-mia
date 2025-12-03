import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

// Mock data generator for visual demonstration
// In a real scenario, we would parse the JSON output from Gemini to populate this
const data = [
  { time: '08:00', intensity: 20, event: 'Surveillance Start' },
  { time: '09:15', intensity: 45, event: 'Subject Arrival' },
  { time: '09:30', intensity: 30, event: 'Brief Interaction' },
  { time: '10:45', intensity: 85, event: 'Anomaly Detected' },
  { time: '11:00', intensity: 60, event: 'Departure' },
  { time: '12:00', intensity: 10, event: 'End Log' },
];

const Timeline: React.FC = () => {
  return (
    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 h-64 w-full">
      <h3 className="text-slate-300 text-sm font-mono mb-4 uppercase tracking-widest flex items-center gap-2">
        <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
        Temporal Reconstruction
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickLine={false}
          />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ color: '#22d3ee' }}
          />
          <Line 
            type="monotone" 
            dataKey="intensity" 
            stroke="#22d3ee" 
            strokeWidth={2} 
            dot={{ r: 4, fill: '#0f172a', stroke: '#22d3ee', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#22d3ee' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Timeline;
