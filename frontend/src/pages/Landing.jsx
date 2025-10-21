import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2, Clock, FileText, AlertTriangle, Users } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      {/* Header */}
      <header className="header-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={28} color="var(--text-primary)" />
          <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>HVS</span>
        </div>
        <button className="btn-primary" onClick={() => navigate('/login')}>
          Get Started
        </button>
      </header>

      {/* Hero Section */}
      <section style={{ 
        background: 'var(--gradient-hero-warm)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8rem 1.5rem 4rem'
      }}>
        <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
          <div className="fade-in-up" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(255, 255, 255, 0.4)',
            borderRadius: '2rem',
            padding: '0.25rem 0.75rem',
            marginBottom: '1.5rem',
            fontFamily: 'SF Mono, monospace',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.025em',
            backdropFilter: 'blur(4px)'
          }}>
            <Shield size={14} />
            <span>HIPAA Compliant • Real-Time Validation</span>
          </div>
          
          <h1 className="heading-hero" style={{ marginBottom: '1.5rem' }}>
            Prevent Medical Errors During Clinical Handoffs
          </h1>
          
          <p className="body-large" style={{ 
            marginBottom: '2.5rem',
            maxWidth: '700px',
            marginLeft: 'auto',
            marginRight: 'auto',
            color: 'var(--text-secondary)'
          }}>
            The Hand-Off Validation System (HVS) ensures complete, accurate patient handoffs with real-time protocol validation. Protect patients, reduce liability, save time.
          </p>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => navigate('/login')} style={{ fontSize: '1rem', padding: '1rem 2rem' }}>
              Start Free Trial
            </button>
            <button className="btn-secondary" style={{ fontSize: '1rem', padding: '1rem 2rem' }}>
              Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg-page)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="heading-1" style={{ marginBottom: '1rem' }}>
              The Critical Problem in Healthcare
            </h2>
            <p className="body-large" style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
              Communication failures during shift changes are a leading cause of preventable medical errors
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="card hover-lift">
              <AlertTriangle size={32} color="var(--accent-orange-400)" style={{ marginBottom: '1rem' }} />
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>80% of Serious Errors</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                Involve miscommunication during patient handoffs between healthcare providers
              </p>
            </div>

            <div className="card hover-lift">
              <Clock size={32} color="var(--accent-blue-400)" style={{ marginBottom: '1rem' }} />
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>15+ Minutes Lost</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                Spent clarifying missed information or searching through unstructured notes
              </p>
            </div>

            <div className="card hover-lift">
              <FileText size={32} color="var(--accent-purple-400)" style={{ marginBottom: '1rem' }} />
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>No Verification</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                Current methods lack intelligent validation to ensure all critical information is transferred
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg-section)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="heading-1" style={{ marginBottom: '1rem' }}>
              How HVS Protects Your Patients
            </h2>
            <p className="body-large" style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
              Real-time AI validation ensures every handoff is complete, accurate, and protocol-compliant
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ background: 'var(--accent-blue-200)' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <CheckCircle2 size={24} color="var(--accent-blue-400)" />
              </div>
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>Real-Time Validation</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                AI checks handoff against SBAR/I-PASS protocols and flags missing critical information before you finish
              </p>
            </div>

            <div className="card" style={{ background: 'var(--accent-purple-200)' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Shield size={24} color="var(--accent-purple-400)" />
              </div>
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>HIPAA Compliant</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                End-to-end encryption, secure cloud storage, and full audit trails for regulatory compliance
              </p>
            </div>

            <div className="card" style={{ background: 'var(--accent-orange-200)' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <FileText size={24} color="var(--accent-orange-400)" />
              </div>
              <h3 className="heading-2" style={{ marginBottom: '0.75rem' }}>Searchable Records</h3>
              <p className="body-medium" style={{ color: 'var(--text-secondary)' }}>
                Every handoff becomes a timestamped, searchable record linked to patient charts
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg-page)', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '700px' }}>
          <Users size={48} color="var(--text-primary)" style={{ marginBottom: '1.5rem' }} />
          <h2 className="heading-1" style={{ marginBottom: '1rem' }}>
            Ready to Enhance Patient Safety?
          </h2>
          <p className="body-large" style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Join leading healthcare institutions using HVS to prevent errors and protect patients
          </p>
          <button className="btn-primary" onClick={() => navigate('/login')} style={{ fontSize: '1rem', padding: '1rem 2.5rem' }}>
            Get Started Today
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '2rem 1.5rem', background: 'var(--text-primary)', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Shield size={20} />
            <span style={{ fontFamily: 'SF Mono, monospace', fontWeight: 600 }}>HVS</span>
          </div>
          <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>© 2025 Hand-Off Validation System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;