import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Database, 
  Layout, 
  Plus, 
  Save, 
  ChevronRight,
  LineChart,
  Settings as SettingsIcon,
  ShieldCheck,
  CheckCircle,
  Loader2
} from 'lucide-react';

const FREE_MODELS = [
  { id: 'google/gemma-4-26b-a4b-it:free', name: 'Gemma 4 26b a4b it' },
  { id: 'inclusionai/ling-2.6-flash:free', name: 'Ling 2.6 Flash' },
  { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B (Gratuit)' },
  { id: 'microsoft/phi-3-mini-128k-instruct:free', name: 'Phi-3 Mini (Gratuit)' },
  { id: 'qwen/qwen-2-7b-instruct:free', name: 'Qwen 2 7B (Gratuit)' },
];

const SettingsView = () => {
  const [activeTab, setActiveTab] = useState('ia');
  const [selectedModel, setSelectedModel] = useState('meta-llama/llama-3-8b-instruct:free');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  
  // --- Query Builder State ---
  const [showQueryForm, setShowQueryForm] = useState(false);
  const [tables, setTables] = useState([]);
  const [columns, setColumns] = useState([]);
  const [queryData, setQueryData] = useState({
    table: '',
    variable: '',
    order: 'ASC',
    logic: 'GROUP BY',
    operation: 'SUM'
  });
  const [pinning, setPinning] = useState(false);

  // Charger les paramètres actuels
  useEffect(() => {
    fetch('http://localhost:8000/api/settings/ia')
      .then(res => res.json())
      .then(data => {
        if (data.model) setSelectedModel(data.model);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });

    // Charger les tables pour le Query Builder
    fetch('http://localhost:8000/api/db/tables')
      .then(res => res.json())
      .then(data => setTables(data))
      .catch(err => console.error("Erreur tables:", err));
  }, []);

  // Charger les colonnes quand la table change
  useEffect(() => {
    if (queryData.table) {
      fetch(`http://localhost:8000/api/db/columns/${queryData.table}`)
        .then(res => res.json())
        .then(data => {
          setColumns(data);
          if (data.length > 0) setQueryData(prev => ({ ...prev, variable: data[0] }));
        })
        .catch(err => console.error("Erreur colonnes:", err));
    }
  }, [queryData.table]);

  const handlePinQuery = async () => {
    setPinning(true);
    // Construction de la requête SQL simple
    // Exemple: SELECT variable, SUM(variable) FROM table GROUP BY variable ORDER BY variable ASC
    // Note: C'est une simplification pour l'exemple, à adapter selon le besoin exact
    let sql = "";
    if (queryData.logic === 'GROUP BY') {
      sql = `SELECT ${queryData.variable}, ${queryData.operation}(${queryData.variable}) as result FROM ${queryData.table} GROUP BY ${queryData.variable} ORDER BY ${queryData.variable} ${queryData.order}`;
    } else {
      sql = `SELECT * FROM ${queryData.table} ORDER BY ${queryData.variable} ${queryData.order}`;
    }

    try {
      const response = await fetch('http://localhost:8000/api/dashboard/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sql }),
      });
      if (response.ok) {
        alert("Vue ajoutée au Dashboard avec succès !");
        setShowQueryForm(false);
      } else {
        const error = await response.json();
        alert(`Erreur : ${error.detail}`);
      }
    } catch (err) {
      alert("Erreur de connexion au serveur.");
    } finally {
      setPinning(false);
    }
  };

  const handleSaveIA = async () => {
    setSaving(true);
    setSaveStatus(null);
    try {
      const response = await fetch('http://localhost:8000/api/settings/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: selectedModel }),
      });
      if (response.ok) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch (err) {
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'ia':
        return (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot className="text-blue-400" style={{ color: 'var(--accent)' }}/> Configuration de l'Intelligence Artificielle
            </h3>
            <div className="card glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Choisir le Modèle Gratuit (via OpenRouter)
                </label>
                {loading ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Chargement des modèles...</div>
                ) : (
                  <select 
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(30, 41, 59, 0.5)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '12px',
                      color: 'white',
                      outline: 'none'
                    }}
                  >
                    {FREE_MODELS.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Statut de l'API OpenRouter
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontSize: '0.875rem' }}>
                  <CheckCircle size={16} /> Clé API détectée dans le Backend
                </div>
                <p style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={14} /> Vos clés sont sécurisées côté serveur.
                </p>
              </div>
              
              <div style={{ marginTop: '12px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                <button 
                  onClick={handleSaveIA}
                  className="btn-primary" 
                  disabled={saving}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px', 
                    padding: '12px 24px',
                    backgroundColor: saveStatus === 'success' ? '#34d399' : 'var(--accent)',
                    borderColor: saveStatus === 'success' ? '#34d399' : 'var(--accent)'
                  }}
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : saveStatus === 'success' ? <CheckCircle size={18} /> : <Save size={18} />}
                  {saving ? 'Sauvegarde...' : saveStatus === 'success' ? 'Modèle Activé !' : 'Sauvegarder la configuration IA'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'db':
        return (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database style={{ color: '#10b981' }} /> Configuration des Bases de Données
            </h3>
            <div className="card glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Base de Données Cible (Destination des données traitées)
                </label>
                <div style={{ position: 'relative' }}>
                  <select style={{
                    width: '100%',
                    backgroundColor: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    padding: '12px',
                    color: 'white',
                    appearance: 'none'
                  }}>
                    <option>PostgreSQL (Production_Warehouse)</option>
                    <option>BigQuery (Analytics_Project)</option>
                  </select>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  Bases de Données Sources (Bases de l'App)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{
                    backgroundColor: 'rgba(30, 41, 59, 0.3)',
                    padding: '16px',
                    borderRadius: '12px',
                    display: 'flex',
                    justifyContent: 'between',
                    alignItems: 'center',
                    border: '1px solid var(--border)'
                  }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '500' }}>PostgreSQL (pfe_ventes)</p>
                      <p style={{ fontSize: '0.75rem', color: '#10b981' }}>● Connecté</p>
                    </div>
                    <SettingsIcon size={16} style={{ color: 'var(--text-muted)', cursor: 'pointer' }} />
                  </div>
                  <button style={{
                    width: '100%',
                    border: '2px dashed var(--border)',
                    backgroundColor: 'transparent',
                    padding: '16px',
                    borderRadius: '12px',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'var(--transition)'
                  }}>
                    <Plus size={18} /> Ajouter une base source
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layout style={{ color: '#a855f7' }} /> Gestion Dashboard & Views
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div className="card glass" style={{ padding: '24px' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                  Gestion des Vues SQL
                </h4>
                <button 
                  onClick={() => setShowQueryForm(!showQueryForm)}
                  className="btn-primary" 
                  style={{ width: '100%', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Plus size={18} /> {showQueryForm ? 'Fermer le formulaire' : 'Nouvelle Vue'}
                </button>

                {showQueryForm && (
                  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '16px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>1. Table</label>
                      <select 
                        value={queryData.table} 
                        onChange={(e) => setQueryData({...queryData, table: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: '#1e293b', color: 'white', border: '1px solid var(--border)' }}
                      >
                        <option value="">Sélectionner une table</option>
                        {tables.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>2. Variable (Colonne)</label>
                      <select 
                        value={queryData.variable} 
                        onChange={(e) => setQueryData({...queryData, variable: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: '#1e293b', color: 'white', border: '1px solid var(--border)' }}
                      >
                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>3. Tri</label>
                        <select 
                          value={queryData.order} 
                          onChange={(e) => setQueryData({...queryData, order: e.target.value})}
                          style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: '#1e293b', color: 'white', border: '1px solid var(--border)' }}
                        >
                          <option value="ASC">ASC</option>
                          <option value="DESC">DESC</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>4. Logique</label>
                        <select 
                          value={queryData.logic} 
                          onChange={(e) => setQueryData({...queryData, logic: e.target.value})}
                          style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: '#1e293b', color: 'white', border: '1px solid var(--border)' }}
                        >
                          <option value="GROUP BY">Group by</option>
                          <option value="ORDER BY">Order by</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>5. Opération</label>
                      <select 
                        value={queryData.operation} 
                        onChange={(e) => setQueryData({...queryData, operation: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: '#1e293b', color: 'white', border: '1px solid var(--border)' }}
                      >
                        <option value="SUM">SUM</option>
                        <option value="COUNT">COUNT</option>
                        <option value="AVG">MEAN (AVG)</option>
                      </select>
                    </div>

                    <button 
                      onClick={handlePinQuery}
                      disabled={!queryData.table || pinning}
                      className="btn-primary" 
                      style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      {pinning ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                      Confirmer la Vue
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {['Ventes par région', 'Stock temps réel'].map((view, i) => (
                    <div key={i} style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.05)', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {view}
                      <ChevronRight size={14} style={{ opacity: 0.5 }} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="card glass" style={{ padding: '24px' }}>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                  Implémentation Dashboard
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: 'rgba(56, 189, 248, 0.1)', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                    <LineChart size={20} style={{ color: 'var(--accent)' }} />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>Évolution CA</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Type: Courbe</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>Paramètres</h1>
          <p style={{ color: 'var(--text-muted)' }}>Configurez l'intelligence artificielle, connectez vos bases et personnalisez vos tableaux de bord.</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', borderBottom: '1px solid var(--border)' }}>
        {[
          { id: 'ia', label: 'IA Configuration', icon: Bot },
          { id: 'db', label: 'Bases de Données', icon: Database },
          { id: 'dashboard', label: 'Dashboard Config', icon: Layout }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '16px 24px',
                border: 'none',
                backgroundColor: 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: isActive ? '600' : '400',
                cursor: 'pointer',
                transition: 'var(--transition)',
                position: 'relative'
              }}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
              {isActive && (
                <div style={{
                  position: 'absolute',
                  bottom: '-1px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 0 10px var(--accent-glow)'
                }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div style={{ marginTop: '24px' }}>
        {renderTabContent()}
      </div>
    </div>
  );
};

export default SettingsView;
