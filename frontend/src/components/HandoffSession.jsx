import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Clock, Save } from 'lucide-react';
import { sbarChecklist, sampleHandoffText } from '../mock';
import { handoffAPI } from '../utils/api';
import { toast } from 'sonner';

const HandoffSession = ({ session, user, onComplete }) => {
  const [handoffText, setHandoffText] = useState('');
  const [validation, setValidation] = useState({
    checked_items: [],
    missing_items: [],
    completeness: 0,
    is_complete: false,
    ai_analysis: ''
  });
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Debounced validation
  const validateWithAPI = useCallback(
    debounce(async (text) => {
      if (!text.trim()) {
        setValidation({
          checked_items: [],
          missing_items: [],
          completeness: 0,
          is_complete: false,
          ai_analysis: ''
        });
        return;
      }

      setIsValidating(true);
      try {
        const result = await handoffAPI.validate(text);
        setValidation(result);
      } catch (err) {
        console.error('Validation error:', err);
        toast.error('Validation failed. Please try again.');
      } finally {
        setIsValidating(false);
      }
    }, 1500),
    []
  );

  useEffect(() => {
    validateWithAPI(handoffText);
  }, [handoffText, validateWithAPI]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLoadSample = () => {
    setHandoffText(sampleHandoffText);
    toast.success('Sample handoff text loaded');
  };

  const handleCompleteHandoff = async () => {
    if (!handoffText.trim()) {
      toast.error('Please enter handoff information');
      return;
    }

    if (!validation.is_complete) {
      toast.error(
        `Handoff incomplete: ${validation.missing_items.length} required items missing`,
        {
          description: 'Please address all missing items before completing'
        }
      );
      return;
    }

    setIsSaving(true);
    try {
      await handoffAPI.create({
        patient_id: 'PT-' + Math.floor(Math.random() * 10000),
        patient_name: 'Patient Name',
        nurse_from: user.name,
        nurse_to: 'Next Shift Nurse',
        handoff_text: handoffText,
        duration_seconds: elapsedTime,
        start_time: session.startTime.toISOString()
      });

      toast.success('Handoff completed successfully', {
        description: 'All required items validated and saved'
      });

      setTimeout(() => {
        onComplete();
      }, 1500);
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save handoff. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
      {/* Left: Input Area */}
      <div>
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 className="heading-2">Handoff Documentation</h3>
              <p className="body-small" style={{ marginTop: '0.25rem' }}>Type or paste the handoff conversation</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'SF Mono, monospace', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <Clock size={16} />
              {formatTime(elapsedTime)}
            </div>
          </div>

          <textarea
            value={handoffText}
            onChange={(e) => setHandoffText(e.target.value)}
            placeholder="Start typing the handoff information here...\n\nExample:\nPatient John Doe in Bed 12A, 68-year-old male.\nDiagnosed with acute MI...\nVitals: BP 128/82, HR 76...\nAllergies: NKDA\nMedications: Aspirin 81mg...\nPain score: 2/10...\nCode status: Full code..."
            style={{
              width: '100%',
              minHeight: '400px',
              padding: '1rem',
              border: '1px solid var(--border-input)',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              lineHeight: 1.6,
              fontFamily: 'inherit',
              resize: 'vertical',
              background: 'var(--bg-page)',
              color: 'var(--text-primary)'
            }}
          />

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="btn-secondary" onClick={handleLoadSample}>
              Load Sample Text
            </button>
            {isValidating && (
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Validating with AI...
              </span>
            )}
          </div>
        </div>

        {/* Completeness Bar */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span className="body-small" style={{ fontWeight: 500 }}>Handoff Completeness</span>
            <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.25rem', fontWeight: 600, color: validation.completeness === 100 ? '#4ade80' : 'var(--text-primary)' }}>
              {validation.completeness}%
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-section)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              width: `${validation.completeness}%`,
              height: '100%',
              background: validation.completeness === 100 ? '#4ade80' : validation.completeness > 50 ? 'var(--accent-blue-400)' : 'var(--accent-orange-400)',
              transition: 'width 0.3s ease'
            }} />
          </div>
          {validation.ai_analysis && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.75rem', fontStyle: 'italic' }}>
              {validation.ai_analysis}
            </p>
          )}
        </div>
      </div>

      {/* Right: Validation Checklist */}
      <div>
        <div className="card" style={{ position: 'sticky', top: '100px' }}>
          <h3 className="heading-2" style={{ marginBottom: '1rem' }}>SBAR Protocol Checklist</h3>
          
          <div style={{ maxHeight: '500px', overflowY: 'auto', marginBottom: '1.5rem' }}>
            {['Situation', 'Background', 'Assessment', 'Recommendation'].map(category => (
              <div key={category} style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontFamily: 'SF Mono, monospace', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  {category}
                </div>
                {sbarChecklist.filter(item => item.category === category).map(item => {
                  const isChecked = validation.checked_items?.includes(item.id);
                  const isMissing = validation.missing_items?.find(mi => mi.id === item.id);
                  
                  return (
                    <div key={item.id} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      marginBottom: '0.5rem',
                      background: isChecked ? 'var(--accent-green-200)' : isMissing ? 'var(--accent-pink-200)' : 'var(--bg-section)',
                      transition: 'all 0.2s ease'
                    }}>
                      {isChecked ? (
                        <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: '2px', flexShrink: 0 }} />
                      ) : isMissing ? (
                        <AlertCircle size={18} color="#dc2626" style={{ marginTop: '2px', flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: '18px', height: '18px', border: '2px solid var(--border-primary)', borderRadius: '50%', marginTop: '2px', flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                          {item.label}
                          {item.required && <span style={{ color: '#dc2626', marginLeft: '0.25rem' }}>*</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Missing Items Alert */}
          {validation.missing_items && validation.missing_items.length > 0 && handoffText.trim() && (
            <div style={{
              background: 'var(--accent-pink-200)',
              borderRadius: '0.5rem',
              padding: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <AlertCircle size={18} color="#dc2626" />
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Missing Required Items</span>
              </div>
              <ul style={{ margin: '0.5rem 0 0 1.5rem', fontSize: '0.875rem', lineHeight: 1.6 }}>
                {validation.missing_items.map(item => (
                  <li key={item.id}>{item.label}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Button */}
          <button 
            className="btn-primary" 
            onClick={handleCompleteHandoff}
            disabled={!handoffText.trim() || isSaving}
            style={{ 
              width: '100%',
              opacity: (!handoffText.trim() || isSaving) ? 0.5 : 1,
              cursor: (!handoffText.trim() || isSaving) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <Save size={18} />
            {isSaving ? 'Saving...' : validation.is_complete ? 'Complete Handoff' : 'Review & Complete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export default HandoffSession;