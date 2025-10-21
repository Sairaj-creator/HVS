import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Clock, FileText, Loader2 } from 'lucide-react';
import { handoffAPI } from '../utils/api';

const HandoffHistory = () => {
  const [handoffs, setHandoffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHandoffs();
  }, []);

  const loadHandoffs = async () => {
    try {
      const data = await handoffAPI.getHistory();
      setHandoffs(data);
    } catch (err) {
      setError('Failed to load handoff history');
      console.error('Load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <Loader2 size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', animation: 'spin 1s linear infinite' }} />
        <p className="body-medium" style={{ color: 'var(--text-muted)' }}>Loading handoff history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <AlertCircle size={48} color="#dc2626" style={{ marginBottom: '1rem' }} />
        <p className="body-medium" style={{ color: '#dc2626' }}>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 className="heading-2" style={{ marginBottom: '0.5rem' }}>Recent Handoffs</h2>
        <p className="body-small" style={{ color: 'var(--text-muted)' }}>View your handoff history with AI validation results</p>
      </div>

      {handoffs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FileText size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p className="body-medium" style={{ color: 'var(--text-muted)' }}>No handoff history yet</p>
          <p className="body-small" style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Complete your first handoff to see it here</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {handoffs.map(handoff => (
            <div key={handoff.session_id} className="card hover-lift" style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <h3 className="heading-2" style={{ margin: 0 }}>{handoff.patient_name}</h3>
                    <span style={{ 
                      fontFamily: 'SF Mono, monospace', 
                      fontSize: '0.75rem', 
                      color: 'var(--text-muted)',
                      background: 'var(--bg-section)',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem'
                    }}>
                      {handoff.patient_id}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    {handoff.nurse_from} → {handoff.nurse_to}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={14} />
                    {formatDate(handoff.created_at)} • {formatDuration(handoff.duration_seconds || 0)}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '2rem',
                    background: handoff.validation_result.completeness === 100 ? 'var(--accent-green-200)' : 'var(--accent-orange-200)',
                    marginBottom: '0.5rem'
                  }}>
                    {handoff.validation_result.completeness === 100 ? (
                      <CheckCircle2 size={16} color="#16a34a" />
                    ) : (
                      <AlertCircle size={16} color="#ea580c" />
                    )}
                    <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '0.875rem', fontWeight: 600 }}>
                      {handoff.validation_result.completeness}%
                    </span>
                  </div>

                  {handoff.validation_result.missing_items && handoff.validation_result.missing_items.length > 0 && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {handoff.validation_result.missing_items.length} item(s) flagged
                    </div>
                  )}
                </div>
              </div>

              {handoff.validation_result.ai_analysis && (
                <div style={{ 
                  fontSize: '0.875rem', 
                  color: 'var(--text-secondary)', 
                  fontStyle: 'italic',
                  padding: '0.75rem',
                  background: 'var(--bg-section)',
                  borderRadius: '0.5rem',
                  marginTop: '1rem'
                }}>
                  <strong>AI Analysis:</strong> {handoff.validation_result.ai_analysis}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HandoffHistory;