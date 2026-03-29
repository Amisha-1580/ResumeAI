import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { UploadCloud, CheckCircle } from 'lucide-react';

const UploadResume = () => {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [targetJob, setTargetJob] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a resume file.");
    setLoading(true);
    setStep(2); // Parsing

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (targetJob) formData.append('target_job', targetJob);

      // Upload and Parse
      const uploadRes = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const resumeId = uploadRes.data.resume_id;
      setStep(3); // Analyzing against JD
      
      // Analyze JD
      const matchRes = await api.post(`/analysis/match/${resumeId}`, {
        job_description: jobDescription || "General Software Engineering"
      });
      
      setStep(4); // Done
      
      // Navigate to Dashboard with results
      navigate('/dashboard', { 
        state: { 
          parsedData: uploadRes.data.parsed_data,
          matchResults: matchRes.data,
          targetJob
        }
      });
      
    } catch (error) {
      alert("Error: " + (error.response?.data?.detail || error.message));
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ marginTop: '60px' }}>
      <h1 className="gradient-text" style={{ textAlign: 'center', marginBottom: '40px' }}>Upload Your Resume</h1>
      
      <div className="glass-panel" style={{ padding: '40px', maxWidth: '700px', margin: '0 auto' }}>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'inline-block', width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--surface-border)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite' }}></div>
            </div>
            <h3 style={{ marginBottom: '16px' }}>
              {step === 2 && "Extracting data from your resume..."}
              {step === 3 && "Analyzing skills and matching with requirements..."}
              {step === 4 && "Preparing your dashboard..."}
            </h3>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ border: '2px dashed var(--primary)', borderRadius: '12px', padding: '40px', textAlign: 'center', background: 'rgba(124, 58, 237, 0.05)', cursor: 'pointer', position: 'relative', transition: 'all 0.3s' }}>
              <input type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} style={{ opacity: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: 'pointer', zIndex: 10 }} />
              
              {file ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', pointerEvents: 'none' }}>
                  <CheckCircle size={48} color="var(--success)" />
                  <h3>{file.name}</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Click or drag to replace</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', pointerEvents: 'none' }}>
                  <UploadCloud size={48} color="var(--primary)" />
                  <h3>Drag & drop your resume here</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Supports PDF, DOCX, TXT</p>
                </div>
              )}
            </div>

            <div>
              <label className="input-label">Target Job Role <span style={{color: 'var(--text-secondary)'}}>(Optional)</span></label>
              <input type="text" className="input-field" placeholder="e.g. Senior Frontend Developer" value={targetJob} onChange={(e) => setTargetJob(e.target.value)} />
            </div>

            <div>
              <label className="input-label">Job Description <span style={{color: 'var(--text-secondary)'}}>(Paste the JD here for better matching)</span></label>
              <textarea 
                className="input-field" 
                rows="6" 
                placeholder="Paste the job requirements, responsibilities, and qualifications..."
                 value={jobDescription} 
                 onChange={(e) => setJobDescription(e.target.value)}
              ></textarea>
            </div>

            <button className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }} onClick={handleUpload} disabled={!file}>
              Analyze Resume 🚀
            </button>
            
          </div>
        )}
      </div>
    </div>
  );
};
export default UploadResume;
