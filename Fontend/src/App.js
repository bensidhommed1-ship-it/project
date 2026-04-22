import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './views/DashboardView';
import IAView from './views/IAView';
import ManualAnalysisView from './views/ManualAnalysisView';
import LoginView from './views/LoginView';
import SettingsView from './views/SettingsView';

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Si l'utilisateur n'est pas connecté, afficher l'écran de Login
  if (!user) {
    return <LoginView onLoginSuccess={(username) => setUser(username)} />;
  }

  // Rendu de la vue active
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'ia':
        return <IAView />;
      case 'sql':
        return <ManualAnalysisView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={() => setUser(null)} 
      />
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;