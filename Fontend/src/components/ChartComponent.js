import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const ChartComponent = ({ data }) => {
  if (!data || data.length === 0) return null;

  // Détection dynamique des colonnes
  const keys = Object.keys(data[0]);
  const xKey = data[0].hasOwnProperty('mois_nom') ? 'mois_nom' : keys[0];
  const yKey = data[0].hasOwnProperty('chiffre_affaire') ? 'chiffre_affaire' : keys[1] || keys[0];

  return (
    <div className="card" style={{ height: '400px', marginTop: '32px', width: '100%' }}>
      <h3 style={{ marginBottom: '24px', fontSize: '18px', fontWeight: '600' }}>Analyse Graphique Dynamique</h3>
      <div style={{ height: '300px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis 
              dataKey={xKey} 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: 'var(--text-muted)', fontSize: 12}}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: 'var(--text-muted)', fontSize: 12}}
              tickFormatter={(value) => typeof value === 'number' ? (value > 1000 ? `${(value / 1000).toFixed(1)}k` : value) : value}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-sidebar)', 
                border: '1px solid var(--border)',
                borderRadius: '12px',
                color: 'var(--text-main)'
              }}
              itemStyle={{ color: 'var(--accent)' }}
            />
            <Area 
              type="monotone" 
              dataKey={yKey} 
              stroke="var(--accent)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorValue)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartComponent;
