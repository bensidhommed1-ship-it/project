import React, { useState, useEffect } from 'react';
import KPICard from '../components/KPICard';
import ChartComponent from '../components/ChartComponent';
import { MousePointer2, CreditCard, RefreshCcw, DollarSign } from 'lucide-react';

const DashboardView = () => {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:8000/api/dashboard/kpi')
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Erreur lors du chargement des données");
        return data;
      })
      .then(data => {
        setKpis(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement du dashboard...</div>;

  if (error) return (
    <div className="fade-in" style={{ padding: '40px', textAlign: 'center' }}>
      <div className="card glass" style={{ borderColor: '#ef4444', padding: '32px' }}>
        <h2 style={{ color: '#ef4444', marginBottom: '16px' }}>Oups ! Une erreur est survenue</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="btn-primary"
          style={{ backgroundColor: '#ef4444', borderColor: '#ef4444' }}
        >
          Réessayer
        </button>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800' }}> Dashboard des Ventes</h1>
        <p style={{ color: 'var(--text-muted)' }}>Analyse des performances de l'entreprise Alpha</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        <KPICard 
          title="CA du Mois" 
          value={kpis?.ca_mois || "N/A"} 
          evolution={kpis?.evolution} 
          icon={DollarSign} 
        />
        <KPICard 
          title="Panier Moyen" 
          value={kpis?.panier_moyen || "N/A"} 
          icon={CreditCard} 
        />
        <KPICard 
          title="Transactions" 
          value={kpis?.transactions?.toLocaleString() || "0"} 
          icon={MousePointer2} 
        />
        <KPICard 
          title="Statut" 
          value="En Ligne" 
          icon={RefreshCcw} 
        />
      </div>

      {kpis?.chart_data && <ChartComponent data={kpis.chart_data} />}
    </div>
  );
};

export default DashboardView;
