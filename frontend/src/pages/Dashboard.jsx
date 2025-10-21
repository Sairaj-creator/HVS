import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Plus, LogOut, History, AlertCircle } from 'lucide-react';
import HandoffSession from '../components/HandoffSession';
import HandoffHistory from '../components/HandoffHistory';
import { authAPI } from '../utils/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('new');
  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await authAPI.getCurrentUser();
      setUser(userData);
    } catch (err) {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      navigate('/');
    }
  };

  const handleStartNewSession = () => {
    setCurrentSession({
      id: `session-${Date.now()}`,
      startTime: new Date(),
      patientId: '',
      nurseFrom: user?.name || '',
      nurseTo: ''
    });
    setActiveTab('new');
  };

  const handleSessionComplete = () => {
    setCurrentSession(null);
    setActiveTab('history');
  };

  if (loading) {
    return (
      <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      {/* Header */}
      <header className="header-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Shield size={28} color="var(--text-primary)" />
          <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.25rem', fontWeight: 600 }}>HVS</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right', marginRight: '0.5rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{user.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.role}</div>
          </div>
          <button 
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-light)',
              borderRadius: '50%',
              width: '2.5rem',
              height: '2.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--text-primary)';
              e.currentTarget.style.borderColor = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = 'var(--border-light)';
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ paddingTop: '100px', paddingBottom: '3rem' }}>
        <div className="container">
          {/* Info Banner */}
          <div style={{
            background: 'var(--accent-blue-200)',
            borderRadius: '0.75rem',
            padding: '1rem 1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <AlertCircle size={20} color="var(--accent-blue-400)" />
            <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0 }}>
              <strong>Live System:</strong> AI-powered validation using OpenAI GPT-5 is now active. All handoffs are securely stored and HIPAA compliant.
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            <button
              onClick={() => setActiveTab('new')}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                fontFamily: 'SF Mono, monospace',
                fontSize: '0.875rem',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.025em',
                color: activeTab === 'new' ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: activeTab === 'new' ? '2px solid var(--text-primary)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <Plus size={16} />
              New Handoff
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                fontFamily: 'SF Mono, monospace',
                fontSize: '0.875rem',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.025em',
                color: activeTab === 'history' ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: activeTab === 'history' ? '2px solid var(--text-primary)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <History size={16} />
              Handoff History
            </button>
          </div>

          {/* Content */}
          {activeTab === 'new' ? (
            currentSession ? (
              <HandoffSession session={currentSession} user={user} onComplete={handleSessionComplete} />
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <Shield size={64} color="var(--text-muted)" style={{ marginBottom: '1.5rem', opacity: 0.5 }} />
                <h2 className="heading-2" style={{ marginBottom: '1rem' }}>Start a New Handoff Session</h2>
                <p className="body-medium" style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
                  Begin a secure, validated patient handoff with real-time AI protocol checking
                </p>
                <button className="btn-primary" onClick={handleStartNewSession} style={{ fontSize: '1rem', padding: '1rem 2rem' }}>
                  <Plus size={20} style={{ marginRight: '0.5rem' }} />
                  Start New Handoff
                </button>
              </div>
            )
          ) : (
            <HandoffHistory />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;