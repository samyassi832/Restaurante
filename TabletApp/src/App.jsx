import React, { useState, useEffect } from 'react';
import { Smile, Meh, Frown, CheckCircle2 } from 'lucide-react';
import api from './api';
import './index.css';

const TabletApp = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFeedback = async (rating) => {
    if (loading) return;
    setLoading(true);
    try {
      await api.post('/feedback', { rating });
      setSubmitted(true);
      // Reset after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
        setLoading(false);
      }, 3000);
    } catch (err) {
      console.error("Error submitting feedback:", err);
      // Even on error, show "thank you" to student to avoid frustration, or show error?
      // For kids, just refresh might be better.
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="success-overlay">
        <CheckCircle2 size={120} color="#10b981" />
        <h1 style={{ marginTop: '2rem' }}>Obrigado pelo seu feedback!</h1>
        <p style={{ fontSize: '1.25rem', opacity: 0.7 }}>Sua opinião é muito importante para nós.</p>
      </div>
    );
  }

  return (
    <div className="feedback-container">
      <div className="brand">
        <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>Fundação Matias Machline</span>
      </div>
      
      <h1>O que você achou da refeição de hoje?</h1>
      
      <div className="options-grid">
        <button className="option-button" onClick={() => handleFeedback('Ótimo')}>
          <div className="icon-wrapper" style={{ color: 'var(--success)' }}>
            <Smile size={80} />
          </div>
          <span className="label">Ótimo</span>
        </button>

        <button className="option-button" onClick={() => handleFeedback('Bom')}>
          <div className="icon-wrapper" style={{ color: 'var(--primary)' }}>
            <Meh size={80} />
          </div>
          <span className="label">Bom</span>
        </button>

        <button className="option-button" onClick={() => handleFeedback('Regular')}>
          <div className="icon-wrapper" style={{ color: 'var(--warning)' }}>
            <Frown size={80} />
          </div>
          <span className="label">Regular</span>
        </button>
      </div>
      
      <p style={{ marginTop: '4rem', opacity: 0.4, fontSize: '0.875rem' }}>
        Toque em uma das opções acima para registrar sua resposta.
      </p>
    </div>
  );
};

export default TabletApp;
