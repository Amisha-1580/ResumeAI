import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api';

const Register = () => {
  const [formData, setFormData] = useState({ full_name: '', email: '', password: '', education: '', target_job_role: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await authApi.post('/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '60px' }}>
      <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Create Account</h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '4px' }}>{error}</div>}
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="input-label">Full Name</label>
            <input type="text" name="full_name" className="input-field" onChange={handleChange} required />
          </div>
          <div>
            <label className="input-label">Email</label>
            <input type="email" name="email" className="input-field" onChange={handleChange} required />
          </div>
          <div>
            <label className="input-label">Education</label>
            <input type="text" name="education" className="input-field" onChange={handleChange} placeholder="e.g. B.Tech Computer Science" />
          </div>
          <div>
            <label className="input-label">Target Job Role</label>
            <input type="text" name="target_job_role" className="input-field" onChange={handleChange} placeholder="e.g. Software Engineer" />
          </div>
          <div>
            <label className="input-label">Password</label>
            <input type="password" name="password" className="input-field" onChange={handleChange} minLength={6} required />
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '8px' }} disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <p style={{marginTop: '20px', textAlign: 'center', fontSize: '0.9em', color: 'var(--text-secondary)'}}>
          Already have an account? <Link to="/login" style={{color: 'var(--accent)'}}>Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
