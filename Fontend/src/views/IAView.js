import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

const IAView = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Bonjour ! Je suis l\'expert IA d\'Alpha. Comment puis-je vous aider aujourd\'hui avec vos données de vente ?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeModel, setActiveModel] = useState('Chargement...');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/settings/ia')
      .then(res => res.json())
      .then(data => {
        if (data.model) {
          const shortName = data.model.split('/').pop().replace(':free', '');
          setActiveModel(shortName.toUpperCase());
        }
      })
      .catch(() => setActiveModel('Erreur'));
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Erreur: ${data.detail || 'Erreur inconnue'}` }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Désolé, impossible de contacter le serveur. Vérifiez que le backend est lancé sur le port 8000.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800' }}> IA Stratégique Alpha</h1>
          <p style={{ color: 'var(--text-muted)' }}>Analysez vos données en langage naturel</p>
        </div>
        <div style={{ 
          backgroundColor: 'rgba(56, 189, 248, 0.1)', 
          color: 'var(--accent)', 
          padding: '8px 16px', 
          borderRadius: '20px', 
          fontSize: '12px', 
          fontWeight: '700',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Sparkles size={14} /> MODE: {activeModel}
        </div>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {messages.map((m, i) => (
            <div key={i} style={{ 
              display: 'flex', 
              gap: '16px', 
              marginBottom: '24px',
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start'
            }}>
              {m.role === 'assistant' && (
                <div style={{ backgroundColor: 'var(--accent)', color: '#000', padding: '8px', borderRadius: '10px', height: 'fit-content' }}>
                  <Bot size={20} />
                </div>
              )}
              <div style={{ 
                maxWidth: '70%',
                padding: '16px',
                borderRadius: '16px',
                backgroundColor: m.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                color: m.role === 'user' ? '#000' : '#fff',
                fontWeight: m.role === 'user' ? '600' : '400',
                lineHeight: '1.5'
              }}>
                {m.content}
              </div>
              {m.role === 'user' && (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '8px', borderRadius: '10px', height: 'fit-content' }}>
                  <User size={20} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '8px', color: 'var(--accent)', animation: 'pulse 1.5s infinite' }}>
              <Sparkles size={16} /> I'A réfléchit...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} style={{ padding: '24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Posez une question sur les ventes (ex: Quel est le CA du dernier mois ?)"
            style={{
              flex: 1,
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '14px 20px',
              color: '#fff',
              outline: 'none'
            }}
          />
          <button type="submit" className="btn-primary" style={{ padding: '14px' }}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default IAView;
