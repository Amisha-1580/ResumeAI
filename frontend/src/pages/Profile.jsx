import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { User, Mail, GraduationCap, Target } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/profile');
        console.log('Profile API Response:', res.data);
        setProfileData(res.data);
      } catch (err) {
        setError('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div style={{textAlign: 'center', marginTop: '100px'}}>Loading Profile...</div>;
  if (error) return <div style={{textAlign: 'center', marginTop: '100px', color: 'var(--danger)'}}>{error}</div>;

  return (
    <div className="container animate-fade-in" style={{ marginTop: '60px', display: 'flex', justifyContent: 'center' }}>
      <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '600px' }}>
        <h2 style={{ marginBottom: '30px', borderBottom: '1px solid var(--surface-border)', paddingBottom: '10px' }}>User Profile</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={24} color="white" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{profileData.full_name}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Status: Active</p>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Mail color="var(--accent)" />
            <div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Email Address</p>
              <p style={{ margin: 0, fontWeight: '500' }}>{profileData.email}</p>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <GraduationCap color="var(--success)" />
            <div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Education</p>
              <p style={{ margin: 0, fontWeight: '500' }}>{profileData.education || "Not specified"}</p>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Target color="var(--warning)" />
            <div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Target Job Role</p>
              <p style={{ margin: 0, fontWeight: '500' }}>{profileData.target_job_role || "Not specified"}</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <button onClick={logout} className="btn-secondary" style={{ color: '#fff', background: 'rgba(239, 68, 68, 0.2)' }}>
            Logout securely
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
