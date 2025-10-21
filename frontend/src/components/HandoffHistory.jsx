import React from 'react';
import { CheckCircle2, AlertCircle, Clock, FileText } from 'lucide-react';
import { mockHandoffHistory } from '../mock';

const HandoffHistory = () => {
  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 className="heading-2" style={{ marginBottom: '0.5rem' }}>Recent Handoffs</h2>
        <p className="body-small" style={{ color: 'var(--text-muted)' }}>View and search past handoff sessions</p>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {mockHandoffHistory.map(handoff => (
          <div key={handoff.id} className="card hover-lift" style={{ cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <h3 className="heading-2" style={{ margin: 0 }}>{handoff.patientName}</h3>
                  <span style={{ 
                    fontFamily: 'SF Mono, monospace', 
                    fontSize: '0.75rem', 
                    color: 'var(--text-muted)',
                    background: 'var(--bg-section)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem'
                  }}>
                    {handoff.patientId}
                  </span>
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  {handoff.nurseFrom} → {handoff.nurseTo}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={14} />
                  {formatDate(handoff.date)} • {handoff.duration}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '2rem',
                  background: handoff.completeness === 100 ? 'var(--accent-green-200)' : 'var(--accent-orange-200)',
                  marginBottom: '0.5rem'
                }}>
                  {handoff.completeness === 100 ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : (
                    <AlertCircle size={16} color="#ea580c" />
                  )}
                  <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '0.875rem', fontWeight: 600 }}>
                    {handoff.completeness}%
                  </span>
                </div>

                {handoff.flaggedItems.length > 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {handoff.flaggedItems.length} item(s) flagged
                  </div>
                )}
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '0.5rem', 
              paddingTop: '1rem', 
              borderTop: '1px solid var(--border-light)'
            }}>
              <button className="btn-secondary" style={{ flex: 1, fontSize: '0.75rem', padding: '0.5rem 1rem' }}>
                <FileText size={14} style={{ marginRight: '0.5rem' }} />
                View Transcript
              </button>
            </div>
          </div>
        ))}
      </div>

      {mockHandoffHistory.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FileText size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p className="body-medium" style={{ color: 'var(--text-muted)' }}>No handoff history yet</p>
        </div>
      )}
    </div>
  );
};

export default HandoffHistory;