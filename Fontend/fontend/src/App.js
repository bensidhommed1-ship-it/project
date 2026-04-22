import React, { useState, useEffect } from 'react';

function Dashboard() {
  const [kpi, setKpi] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/dashboard/kpi')
      .then(res => res.json())
      .then(data => setKpi(data));
  }, []);

  if (!kpi) return <div className="p-8 text-white">Chargement...</div>;

  return (
    <div className="p-8 bg-slate-900 text-white min-h-screen">  
      <h1 className="text-3xl font-bold text-blue-400 mb-2"> Dashboard des Ventes</h1>
      <p className="text-slate-400 mb-8">Entreprise Alpha - Analyse en temps réel</p>

      {/* Remplacement des st.columns(3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        {/* Metric 1: CA du Mois */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <p className="text-slate-400 text-sm font-medium">CA du Mois</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-bold">{kpi.ca_mois}</h2>
            <span className="text-emerald-400 text-sm font-bold">↑ {kpi.evolution}</span>
          </div>
        </div>

        {/* Metric 2: Panier Moyen */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <p className="text-slate-400 text-sm font-medium">Panier Moyen</p>
          <h2 className="text-3xl font-bold">{kpi.panier_moyen}</h2>
        </div>

        {/* Metric 3: Transactions */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <p className="text-slate-400 text-sm font-medium">Transactions</p>
          <h2 className="text-3xl font-bold">{kpi.transactions}</h2>
        </div>

      </div>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-semibold mb-4">📈 Courbe de croissance annuelle</h3>
        <div className="h-64 flex items-center justify-center border-t border-slate-700">
             {/* Ici on intégrera un graphique (ex: Recharts) plus tard */}
             <p className="text-slate-500 italic">Espace réservé pour le graphique des ventes</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;