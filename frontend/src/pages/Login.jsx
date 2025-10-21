import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    // Mock login - will implement real OAuth later
    localStorage.setItem('hvs_user', JSON.stringify({
      id: 'user-001',
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@hospital.com',
      role: 'Registered Nurse'
    }));
    navigate('/dashboard');
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ maxWidth: '450px', width: '100%' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ 
            background: 'transparent', 
            border: 'none', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            marginBottom: '2rem',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            fontSize: '0.875rem',
            fontFamily: 'SF Mono, monospace'
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>

        <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Shield size={32} color="var(--text-primary)" />
            <span style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.5rem', fontWeight: 600 }}>HVS</span>
          </div>

          <h1 className="heading-1" style={{ marginBottom: '0.75rem' }}>Welcome Back</h1>
          <p className="body-medium" style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>
            Secure access for healthcare professionals
          </p>

          <button 
            className="btn-primary" 
            onClick={handleGoogleLogin}
            style={{ 
              width: '100%', 
              padding: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem'
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="currentColor"/>
              <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.96v2.332C2.44 15.983 5.485 18 9.003 18z" fill="currentColor"/>
              <path d="M3.964 10.712c-.18-.54-.282-1.117-.282-1.71 0-.593.102-1.17.282-1.71V4.96H.957C.347 6.175 0 7.55 0 9.002c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="currentColor"/>
              <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.426 0 9.002 0 5.485 0 2.44 2.017.96 4.958L3.967 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="currentColor"/>
            </svg>
            Continue with Google
          </button>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2rem', lineHeight: 1.5 }}>
            By continuing, you agree to our Terms of Service and Privacy Policy. All data is HIPAA compliant and encrypted.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;