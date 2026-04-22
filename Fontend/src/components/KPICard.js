import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const KPICard = ({ title, value, evolution, icon: Icon }) => {
  const isPositive = evolution && !evolution.startsWith('-');

  return (
    <div className="card" style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
        <div style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.05)', 
          padding: '10px', 
          borderRadius: '12px',
          color: 'var(--accent)'
        }}>
          <Icon size={24} />
        </div>
        {evolution && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px',
            color: isPositive ? '#10b981' : '#ef4444',
            fontSize: '14px',
            fontWeight: '600',
            backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            padding: '4px 8px',
            borderRadius: '20px'
          }}>
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {evolution}
          </div>
        )}
      </div>
      
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>{title}</p>
        <h3 style={{ fontSize: '24px', fontWeight: '700' }}>{value}</h3>
      </div>
    </div>
  );
};

export default KPICard;
