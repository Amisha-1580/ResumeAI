import React, { useEffect, useState, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Briefcase, BookOpen, UserCheck, AlertCircle, Send, FolderGit2, GraduationCap, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [data, setData] = useState(location.state || null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loadingHistory, setLoadingHistory] = useState(!location.state);
  
  // API Data States
  const [jobs, setJobs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  
  // Chat State
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Hi! I am your AI Career Assistant. How can I help you improve your resume or career path today?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/analysis/history');
        if (res.data && res.data.length > 0) {
          const latest = res.data[0];
          setData({
            parsedData: { skills: [] }, // We only have the gap analysis from history, not raw parsed for now, but gap_analysis has required vs missing
            matchResults: {
              overall_match_percentage: latest.overall_match_percentage,
              ats_score: latest.ats_score,
              readiness_score: latest.readiness_score,
              gap_analysis: latest.gap_analysis,
              analysis_id: latest.id
            },
            targetJob: latest.target_job
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingHistory(false);
      }
    };
    if (!data) fetchHistory();
  }, [data]);

  useEffect(() => {
    if (data && data.matchResults) {
      const fetchRecommendations = async () => {
        setLoadingRecs(true);
        try {
          // Skills to send: we use missing skills for courses, and (required - missing) for jobs/projects
          const gap = data.matchResults.gap_analysis;
          const userSkills = gap.jd_required_skills.filter(s => !gap.missing_skills.includes(s)).join(",");
          const missingSkills = gap.missing_skills;

          const [jobRes, projRes, courseRes] = await Promise.all([
            api.get(`/recommendations/jobs?skills=${userSkills || "software"}`),
            api.get(`/recommendations/projects?skills=${userSkills || "python"}`),
            api.post(`/recommendations/courses`, { skills: missingSkills.length ? missingSkills : ["Software Architecture"] })
          ]);
          setJobs(jobRes.data.jobs || []);
          setProjects(projRes.data.projects || []);
          setCourses(courseRes.data.courses || []);
        } catch (err) {
          console.error("Error fetching recs", err);
        } finally {
          setLoadingRecs(false);
        }
      };
      fetchRecommendations();
    }
  }, [data]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const renderMessage = (text) => {
    return text.split('\n').map((line, i) => (
      <span key={i} style={{display: 'block', minHeight: line ? 'auto' : '10px'}}>
        {line.split(/(\*\*.*?\*\*)/).map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j}>{part.slice(2, -2)}</strong>;
          }
          return part;
        })}
      </span>
    ));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    
    let context = {};
    if (data && data.matchResults) {
      const gap = data.matchResults.gap_analysis;
      const userSkills = gap.jd_required_skills.filter(s => !gap.missing_skills.includes(s));
      context = {
        missing_skills: gap.missing_skills,
        user_skills: userSkills,
        target_job: data.targetJob || "Software Engineer"
      };
    }

    const newMsg = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, newMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await api.post('/chat/', { message: newMsg.content, context });
      setChatMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error connecting to my brain.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loadingHistory) {
    return <div style={{textAlign: 'center', marginTop: '100px'}}>Loading your analysis profile...</div>;
  }

  if (!data) {
    return (
      <div className="container animate-fade-in" style={{ marginTop: '100px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '60px', maxWidth: '600px', margin: '0 auto' }}>
          <h2>No Analysis History Found</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '20px 0' }}>It looks like you haven't uploaded a resume to analyze against a job yet.</p>
          <Link to="/upload" className="btn-primary" style={{textDecoration: 'none'}}>Upload Resume 🚀</Link>
        </div>
      </div>
    );
  }

  const { matchResults, targetJob } = data;
  const { overall_match_percentage, ats_score, readiness_score, gap_analysis } = matchResults;

  const radarData = [
    { subject: 'Match %', A: overall_match_percentage, fullMark: 100 },
    { subject: 'ATS Score', A: ats_score, fullMark: 100 },
    { subject: 'Readiness', A: readiness_score, fullMark: 100 },
  ];

  const matchedSkillsLen = gap_analysis.jd_required_skills.length - gap_analysis.missing_skills.length;
  const gapData = [
    { name: 'Matched', count: Math.max(0, matchedSkillsLen), fill: 'var(--success)' },
    { name: 'Missing', count: gap_analysis.missing_skills.length, fill: 'var(--danger)' }
  ];

  const tabs = [
    { id: 'overview', label: 'Score Overview', icon: <UserCheck size={18} /> },
    { id: 'jobs', label: 'Job Matches', icon: <Briefcase size={18} /> },
    { id: 'courses', label: 'Course Suggestions', icon: <GraduationCap size={18} /> },
    { id: 'projects', label: 'GitHub Projects', icon: <FolderGit2 size={18} /> },
    { id: 'chat', label: 'AI Career Assistant', icon: <Sparkles size={18} /> },
  ];

  return (
    <div className="container animate-fade-in" style={{ marginTop: '20px', paddingBottom: '60px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Dashboard for <span className="gradient-text">{user?.full_name}</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Target Role: {targetJob || "Software Engineer"}</p>
        </div>
        <Link to="/upload" className="btn-secondary" style={{textDecoration: 'none'}}>New Analysis</Link>
      </header>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '30px', borderBottom: '1px solid var(--surface-border)', paddingBottom: '10px' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px', background: activeTab === tab.id ? 'var(--primary-glow)' : 'transparent',
              border: '1px solid', borderColor: activeTab === tab.id ? 'var(--primary)' : 'transparent',
              borderRadius: '8px', color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.3s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="animate-fade-in">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', borderTop: '4px solid var(--primary)' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Match Percentage</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: overall_match_percentage > 70 ? 'var(--success)' : 'var(--warning)' }}>{overall_match_percentage}%</div>
            </div>
            <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', borderTop: '4px solid var(--accent)' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>ATS Score</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: ats_score > 70 ? 'var(--success)' : 'var(--warning)' }}>{ats_score}%</div>
            </div>
            <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', borderTop: '4px solid var(--success)' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Readiness Score</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: readiness_score > 70 ? 'var(--success)' : 'var(--warning)' }}>{readiness_score}%</div>
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '20px' }}>Score Analytics</h3>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'transparent' }} />
                    <Radar name="Score" dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.6} />
                    <Tooltip contentStyle={{background: 'var(--surface)', borderColor: 'var(--surface-border)'}} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '20px' }}>Skill Gap Distribution</h3>
              <div style={{ height: '250px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gapData}>
                    <XAxis dataKey="name" stroke="var(--text-secondary)" />
                    <YAxis stroke="var(--text-secondary)" />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{background: 'var(--surface)', borderColor: 'var(--surface-border)'}} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ marginTop: '20px' }}>
                <h4 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertCircle size={18} color="var(--danger)" /> Missing Skills Priority
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {gap_analysis.missing_skills.length > 0 ? gap_analysis.missing_skills.map((skill, i) => (
                    <span key={i} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>{skill}</span>
                  )) : <span style={{color: 'var(--success)'}}>No critical missing skills!</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* JOBS TAB */}
      {activeTab === 'jobs' && (
        <div className="animate-fade-in glass-panel" style={{ padding: '30px' }}>
          <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Briefcase color="var(--primary)"/> Remote Job Roles</h2>
          {loadingRecs ? <p>Loading job recommendations...</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {jobs.length > 0 ? jobs.map((job, idx) => (
                <div key={idx} className="glass-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ color: 'var(--accent)' }}>{job.title}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>{job.company}</p>
                  </div>
                  <a href={job.url} target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none' }}>View Job</a>
                </div>
              )) : <p>No specific jobs found based on your exact skills. Try adding more general skills to your resume.</p>}
            </div>
          )}
        </div>
      )}

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <div className="animate-fade-in glass-panel" style={{ padding: '30px' }}>
          <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><GraduationCap color="var(--success)"/> Target Course Recommendations</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>These courses will help you cover the missing skills detected in your latest gap analysis.</p>
          {loadingRecs ? <p>Loading courses...</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {courses.length > 0 ? courses.map((course, idx) => (
                <div key={idx} className="glass-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ color: 'var(--accent)' }}>{course.title}</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>{course.platform} • {course.description}</p>
                  </div>
                  <a href={course.url} target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none' }}>Find Course</a>
                </div>
              )) : <p>Great job! You don't have pressing missing skills that require course alignments.</p>}
            </div>
          )}
        </div>
      )}

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div className="animate-fade-in glass-panel" style={{ padding: '30px' }}>
          <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><FolderGit2 color="var(--warning)"/> Open Source Projects</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Contributing to these popular GitHub repositories can significantly boost your ATS keyword matches and experience.</p>
          {loadingRecs ? <p>Loading projects...</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {projects.length > 0 ? projects.map((proj, idx) => (
                <div key={idx} className="glass-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{width: '70%'}}>
                    <h3 style={{ color: 'var(--accent)' }}>{proj.name} <span style={{fontSize:'0.8rem', color:'var(--warning)'}}>⭐ {proj.stars}</span></h3>
                    <p style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{proj.description}</p>
                  </div>
                  <a href={proj.url} target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none' }}>View Repo</a>
                </div>
              )) : <p>No major projects found.</p>}
            </div>
          )}
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="animate-fade-in glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '600px', overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '20px', borderBottom: '1px solid var(--surface-border)', background: 'rgba(0,0,0,0.2)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Sparkles color="var(--primary)"/> AI Career Assistant</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Powered by OpenRouter Free AI API</p>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: '16px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{ 
                  width: '36px', height: '36px', borderRadius: '50%', background: msg.role === 'user' ? 'var(--primary)' : 'var(--accent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  {msg.role === 'user' ? <UserCheck size={20} color="white" /> : <Sparkles size={20} color="white" />}
                </div>
                <div style={{ 
                  maxWidth: '75%', padding: '16px', borderRadius: '12px',
                  background: msg.role === 'user' ? 'rgba(79, 70, 229, 0.1)' : 'var(--surface)',
                  border: '1px solid var(--surface-border)', color: 'var(--text)',
                  lineHeight: '1.6'
                }}>
                  {renderMessage(msg.content)}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div style={{ display: 'flex', gap: '16px', flexDirection: 'row' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={20} color="white" />
                </div>
                <div style={{ padding: '16px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--surface-border)', display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <div className="typing-dot" style={{animationDelay:'0s'}}></div>
                  <div className="typing-dot" style={{animationDelay:'0.2s'}}></div>
                  <div className="typing-dot" style={{animationDelay:'0.4s'}}></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} style={{ padding: '20px', borderTop: '1px solid var(--surface-border)', display: 'flex', gap: '10px', background: 'rgba(0,0,0,0.3)' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ask anything (e.g., 'Suggest projects', 'Identify missing skills')..." 
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              style={{ flex: 1, background: 'var(--bg-color)', border: '1px solid var(--surface-border)', borderRadius: '24px', padding: '12px 20px' }}
            />
            <button type="submit" className="btn-primary" disabled={chatLoading || !chatInput.trim()} style={{ borderRadius: '24px', padding: '0 24px' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
