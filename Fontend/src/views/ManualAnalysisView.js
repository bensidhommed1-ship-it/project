import React, { useState } from 'react';
import { Play, Table as TableIcon, AlertTriangle, LayoutDashboard, CheckCircle } from 'lucide-react'; 
const ManualAnalysisView = () => {
  const [query, setQuery] = useState('SELECT * FROM ventes_mensuelles ORDER BY id DESC LIMIT 5;');
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [pinSuccess, setPinSuccess] = useState(false);
  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:8000/api/sql/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();
      if (response.ok) {
        setResults(data);
      } else {
        setError(data.detail);
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handlePin = async () => {
    setPinning(true);
    setPinSuccess(false);
    try {
      const response = await fetch('http://localhost:8000/api/dashboard/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (response.ok) {
        setPinSuccess(true);
        setTimeout(() => setPinSuccess(false), 4000);
      } else {
        const data = await response.json();
        setError(data.detail);
      }
    } catch (err) {
      setError('Erreur lors de l\'épinglage');
    } finally {
      setPinning(false);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800' }}> Analyse Manuelle SQL</h1>
        <p style={{ color: 'var(--text-muted)' }}>Exécutez vos propres requêtes sur la base de données</p>
      </div>

      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Play size={18} style={{ color: 'var(--accent)' }} /> Éditeur SQL
        </h3>
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: '100%',
            height: '150px',
            backgroundColor: 'rgba(0,0,0,0.2)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px',
            color: '#34d399',
            fontFamily: 'monospace',
            fontSize: '14px',
            outline: 'none',
            marginBottom: '16px'
          }}
        />
        <button 
          onClick={handleExecute} 
          className="btn-primary" 
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          {loading ? 'Exécution...' : 'Exécuter la requête'}
        </button>
      </div>

      {error && (
        <div style={{ 
          backgroundColor: 'rgba(239, 68, 68, 0.1)', 
          color: '#ef4444', 
          padding: '16px', 
          borderRadius: '12px', 
          marginBottom: '32px',
          display: 'flex',
          gap: '12px'
        }}>
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
          <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <TableIcon size={18} style={{ color: 'var(--accent)' }} />
              <h3 style={{ fontSize: '18px' }}>Résultats ({results.length})</h3>
            </div>
            
            <button 
              onClick={handlePin}
              className={pinSuccess ? "btn-success" : "btn-secondary"}
              disabled={pinning}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                backgroundColor: pinSuccess ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                color: pinSuccess ? '#34d399' : 'white',
                border: `1px solid ${pinSuccess ? '#34d399' : 'var(--border)'}`,
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {pinSuccess ? (
                <> <CheckCircle size={16} /> Épinglé ! </>
              ) : (
                <> <LayoutDashboard size={16} /> {pinning ? 'Épinglage...' : 'Épingler au Dashboard'} </>
              )}
            </button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
              <tr>
                {Object.keys(results[0]).map(key => (
                  <th key={key} style={{ padding: '16px', textAlign: 'left', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px' }}>
                    {key.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  {Object.values(row).map((val, j) => (
                    <td key={j} style={{ padding: '16px', fontSize: '14px' }}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
export default ManualAnalysisView;
