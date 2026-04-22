import React from 'react';
import { 
  LayoutDashboard, 
  Bot, 
  Terminal, 
  Settings, 
  LogOut,
  TrendingUp
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ia', label: 'Analyse par IA', icon: Bot },
    { id: 'sql', label: 'Analyse Manuelle', icon: Terminal },
    { id: 'settings', label: 'Paramètres', icon: Settings },
  ];

  return (
    <div className="sidebar" style={{
      width: '280px',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
      height: '100vh',
      padding: '32px 20px',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0
    }}>
      <div className="logo" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        paddingLeft: '12px',
        marginBottom: '48px'
      }}>
        <div style={{
          backgroundColor: 'var(--accent)',
          padding: '8px',
          borderRadius: '10px',
          color: '#000'
        }}>
          <TrendingUp size={24} />
        </div>
        <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px' }}>
          ALPHA <span style={{ color: 'var(--accent)' }}>SALES</span>
        </span>
      </div>

      <nav style={{ flex: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                marginBottom: '8px',
                border: 'none',
                borderRadius: '12px',
                backgroundColor: isActive ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'var(--transition)',
                fontWeight: isActive ? '600' : '400',
                textAlign: 'left'
              }}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <button
        onClick={onLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 16px',
          border: 'none',
          borderRadius: '12px',
          backgroundColor: 'transparent',
          color: '#ef4444',
          cursor: 'pointer',
          transition: 'var(--transition)',
          fontWeight: '500',
          marginTop: 'auto'
        }}
      >
        <LogOut size={20} />
        <span>Déconnexion</span>
      </button>
    </div>
  );
};

export default Sidebar;
