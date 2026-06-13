import { useState, useEffect, useRef } from 'react';
import {
  Globe, Palette, Sparkles, Download, Share2, Eye, Edit3, Plus, Trash2,
  User, Mail, Phone, MapPin, Code, Briefcase,
  GraduationCap, Award, ChevronDown, Loader2, Check, Copy, ExternalLink,
  Zap, Target, BookOpen, Lightbulb, Save, FileDown, Maximize2, Minimize2,
  AlertCircle, Info, Search
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

// Custom SVG icons for social platforms
function GithubIcon(props) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
}

const emptyPortfolio = {
  personalInfo: { name: '', title: '', email: '', phone: '', location: '', github: '', linkedin: '', twitter: '', website: '' },
  about: '',
  skills: [],
  projects: [{ name: '', description: '', technologies: '', link: '', category: '' }],
  experience: [{ company: '', role: '', startDate: '', endDate: '', description: '', location: '' }],
  template: 'modern',
  theme: 'light',
};

const templates = [
  { id: 'minimal', name: 'Minimal', icon: '📄', desc: 'Clean minimal design', color: 'from-gray-800 to-gray-900' },
  { id: 'modern', name: 'Modern', icon: '✨', desc: 'Contemporary accents', color: 'from-purple-600 to-indigo-700' },
  { id: 'creative', name: 'Creative', icon: '🎨', desc: 'Bold colorful design', color: 'from-pink-500 to-rose-600' },
  { id: 'professional', name: 'Professional', icon: '💼', desc: 'Corporate style', color: 'from-blue-600 to-cyan-700' },
  { id: 'dark', name: 'Dark Mode', icon: '🌙', desc: 'Sleek dark theme', color: 'from-gray-900 to-black' },
  { id: 'gradient', name: 'Gradient', icon: '🌈', desc: 'Modern gradient', color: 'from-indigo-500 to-purple-600' },
];

function PortfolioPreview({ portfolio, template }) {
  const tmpl = templates.find(t => t.id === (portfolio.template || 'modern')) || templates[1];
  const { personalInfo, about, skills, projects, experience } = portfolio;

  const getColor = () => {
    switch (portfolio.template) {
      case 'minimal': return { p: '#1a1a2e', a: '#0f3460', t: '#eaeaea', b: '#0a0a0a' };
      case 'creative': return { p: '#fd79a8', a: '#e84393', t: '#2d3436', b: '#fff5f7' };
      case 'professional': return { p: '#2c3e50', a: '#3498db', t: '#2c3e50', b: '#ffffff' };
      case 'dark': return { p: '#0f0f0f', a: '#00d2ff', t: '#e0e0e0', b: '#0a0a0a' };
      case 'gradient': return { p: '#667eea', a: '#764ba2', t: '#1a1a2e', b: '#f8f9ff' };
      default: return { p: '#6c5ce7', a: '#a29bfe', t: '#2d3436', b: '#ffffff' };
    }
  };
  const c = getColor();

  return (
    <div style={{ background: c.b, color: c.t, fontFamily: 'Inter, sans-serif', minHeight: '600px', borderRadius: '12px', overflow: 'hidden' }}>
      {/* Nav */}
      <div style={{ padding: '14px 24px', borderBottom: `1px solid ${c.t}15`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 800, fontSize: 18, color: c.a }}>{(personalInfo.name || 'P').split(' ')[0]}</span>
        <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
          <span style={{ cursor: 'pointer' }}>About</span>
          <span style={{ cursor: 'pointer' }}>Skills</span>
          <span style={{ cursor: 'pointer' }}>Projects</span>
          <span style={{ cursor: 'pointer' }}>Contact</span>
        </div>
      </div>

      {/* Hero */}
      <div style={{ padding: '60px 24px', textAlign: 'center', background: `linear-gradient(135deg, ${c.p}10, ${c.a}10)` }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 8 }}>
          Hi, I'm <span style={{ color: c.a }}>{personalInfo.name || 'Your Name'}</span>
        </h1>
        <p style={{ color: `${c.t}99`, marginBottom: 20 }}>{personalInfo.title || 'Developer'}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {personalInfo.github && <span style={{ padding: '8px 16px', background: `${c.a}15`, borderRadius: 8, fontSize: 12, color: c.a }}>GitHub</span>}
          {personalInfo.linkedin && <span style={{ padding: '8px 16px', background: `${c.a}15`, borderRadius: 8, fontSize: 12, color: c.a }}>LinkedIn</span>}
          {personalInfo.email && <span style={{ padding: '8px 16px', background: `${c.a}15`, borderRadius: 8, fontSize: 12, color: c.a }}>Email</span>}
        </div>
      </div>

      {/* About */}
      {about && (
        <div style={{ padding: '40px 24px', maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>About Me</h2>
          <p style={{ fontSize: 14, lineHeight: 1.8, color: `${c.t}cc` }}>{about}</p>
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div style={{ padding: '40px 24px', maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Skills</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skills.map((s, i) => (
              <span key={i} style={{ padding: '8px 16px', background: `${c.a}15`, color: c.a, borderRadius: 8, fontSize: 13, fontWeight: 500 }}>
                {typeof s === 'string' ? s : s.name || s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.filter(p => p.name).length > 0 && (
        <div style={{ padding: '40px 24px', maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Projects</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {projects.filter(p => p.name).map((p, i) => (
              <div key={i} style={{ padding: 20, background: `${c.p}08`, border: `1px solid ${c.t}15`, borderRadius: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{p.name}</div>
                <p style={{ fontSize: 12, color: `${c.t}88`, marginBottom: 8, lineHeight: 1.6 }}>{p.description}</p>
                {p.technologies && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                    {(Array.isArray(p.technologies) ? p.technologies : p.technologies.split(',')).map((t, j) => (
                      <span key={j} style={{ padding: '2px 8px', background: `${c.a}12`, color: c.a, borderRadius: 4, fontSize: 10 }}>{t.trim()}</span>
                    ))}
                  </div>
                )}
                {p.link && <span style={{ color: c.a, fontSize: 12, fontWeight: 600 }}>View Project →</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.filter(e => e.company).length > 0 && (
        <div style={{ padding: '40px 24px', maxWidth: 800, margin: '0 auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Experience</h2>
          {experience.filter(e => e.company).map((e, i) => (
            <div key={i} style={{ marginBottom: 20, paddingLeft: 20, borderLeft: `2px solid ${c.a}` }}>
              <div style={{ fontSize: 11, color: c.a, fontWeight: 600 }}>{e.startDate} - {e.endDate || 'Present'}</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{e.role}</div>
              <div style={{ fontSize: 13, color: `${c.t}88`, marginBottom: 4 }}>{e.company}</div>
              <p style={{ fontSize: 12, color: `${c.t}aa`, lineHeight: 1.6 }}>{e.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={{ padding: '30px 24px', textAlign: 'center', borderTop: `1px solid ${c.t}15`, fontSize: 12, color: `${c.t}66` }}>
        Built with ❤️ by {personalInfo.name || 'You'}
      </div>
    </div>
  );
}

export default function PortfolioBuilder() {
  const [portfolio, setPortfolio] = useState(emptyPortfolio);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('edit');
  const [newSkill, setNewSkill] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await api.get('/portfolio');
        if (res.data.portfolio?.personalInfo?.name) {
          setPortfolio(prev => ({ ...prev, ...res.data.portfolio }));
        }
      } catch (error) { console.error(error); }
    };
    fetchPortfolio();
  }, []);

  const updatePersonalInfo = (field, value) => {
    setPortfolio(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value } }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !portfolio.skills.includes(newSkill.trim())) {
      setPortfolio(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setPortfolio(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  const addItem = (section, template) => {
    setPortfolio(prev => ({ ...prev, [section]: [...prev[section], { ...template }] }));
  };

  const removeItem = (section, idx) => {
    setPortfolio(prev => ({ ...prev, [section]: prev[section].filter((_, i) => i !== idx) }));
  };

  const updateItem = (section, idx, field, value) => {
    setPortfolio(prev => {
      const updated = { ...prev };
      updated[section] = [...updated[section]];
      updated[section][idx] = { ...updated[section][idx], [field]: value };
      return updated;
    });
  };

  const savePortfolio = async () => {
    setSaving(true);
    try {
      await api.post('/portfolio', { portfolioData: portfolio });
      setSaved(true);
      toast.success('Portfolio saved!');
      setTimeout(() => setSaved(false), 3000);
    } catch (error) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const enhanceContent = async (type, section, idx, field) => {
    const content = section ? portfolio[section]?.[idx]?.[field] : portfolio[type === 'about' ? 'about' : 'about'];
    if (!content || content.trim().length < 5) { toast.error('Write some content first'); return; }
    setEnhancing(true);
    try {
      const res = await api.post('/portfolio/enhance', { content, type });
      if (res.data?.enhanced) {
        if (section) {
          updateItem(section, idx, field, res.data.enhanced);
        } else {
          setPortfolio(prev => ({ ...prev, [type]: res.data.enhanced }));
        }
        toast.success(res.data.aiPowered ? 'Enhanced with AI! ✨' : 'Content enhanced!');
      }
    } catch (error) { toast.error('Enhancement failed'); }
    finally { setEnhancing(false); }
  };

  const exportAsHtml = async () => {
    setExporting(true);
    try {
      const res = await api.post('/portfolio/export', { portfolioData: portfolio, format: 'html' });
      if (res.data?.html) {
        const blob = new Blob([res.data.html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(portfolio.personalInfo?.name || 'portfolio').replace(/\s+/g, '_')}_portfolio.html`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Portfolio exported as HTML!');
      }
    } catch (error) { toast.error('Export failed'); }
    finally { setExporting(false); }
  };

  const sharePortfolio = async () => {
    try {
      const res = await api.post('/portfolio/share', { portfolioData: portfolio });
      if (res.data?.shareUrl) {
        setShareLink(res.data.shareUrl);
        await navigator.clipboard.writeText(res.data.shareUrl);
        toast.success('Share link copied!');
      }
    } catch (error) { toast.error('Share failed'); }
  };

  const hasContent = portfolio.personalInfo?.name || portfolio.about || portfolio.skills.length > 0;

  const tabs = [
    { id: 'edit', label: 'Edit', icon: Edit3 },
    { id: 'preview', label: 'Preview', icon: Eye },
  ];

  const SectionForm = ({ title, icon, section, fields, template }) => (
    <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>{icon} {title}</div>
        <button onClick={() => addItem(section, template)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 8, fontSize: 12, cursor: 'pointer' }}>
          <Plus size={14} /> Add
        </button>
      </div>
      {portfolio[section]?.map((item, idx) => (
        <div key={idx} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 16, marginBottom: 12, background: '#f9fafb' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {fields.map(f => (
              <div key={f.key} style={{ gridColumn: f.fullWidth ? '1 / -1' : 'auto' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 4 }}>{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea value={item[f.key] || ''} onChange={e => updateItem(section, idx, f.key, e.target.value)} rows={3}
                    style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13, fontFamily: 'inherit', resize: 'vertical' }} />
                ) : (
                  <input type="text" value={item[f.key] || ''} onChange={e => updateItem(section, idx, f.key, e.target.value)}
                    placeholder={f.placeholder || ''}
                    style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }} />
                )}
              </div>
            ))}
          </div>
          {portfolio[section].length > 1 && (
            <button onClick={() => removeItem(section, idx)} style={{ marginTop: 8, color: '#ef4444', background: 'none', border: 'none', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc, #eff6ff, #f0fdf4)' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: 'white', padding: '24px 0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Globe size={28} className="text-cyan-400" />
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800 }}>Portfolio Builder</h1>
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Build stunning portfolio websites with AI-powered content</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={savePortfolio} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {saved ? 'Saved!' : 'Save'}
            </button>
            <button onClick={exportAsHtml} disabled={exporting} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              <FileDown size={14} /> Export HTML
            </button>
            <button onClick={sharePortfolio} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#8b5cf6', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              <Share2 size={14} /> Share
            </button>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', gap: 4, marginTop: 16, borderTop: '1px solid #ffffff15', paddingTop: 12 }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: activeTab === tab.id ? '#ffffff15' : 'transparent', color: activeTab === tab.id ? 'white' : '#94a3b8', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer', borderBottom: activeTab === tab.id ? '2px solid white' : '2px solid transparent' }}>
              <tab.icon size={14} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
        {activeTab === 'edit' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
            <div>
              {/* Personal Info */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontWeight: 600 }}>
                  <User size={18} className="text-blue-500" /> Personal Information
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    { key: 'name', label: 'Full Name', placeholder: 'John Doe' },
                    { key: 'title', label: 'Professional Title', placeholder: 'Full Stack Developer' },
                    { key: 'email', label: 'Email', placeholder: 'john@example.com' },
                    { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
                    { key: 'location', label: 'Location', placeholder: 'San Francisco, CA' },
                    { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/johndoe' },
                    { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/johndoe' },
                    { key: 'twitter', label: 'Twitter URL', placeholder: 'https://twitter.com/johndoe' },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 4 }}>{f.label}</label>
                      <input type="text" value={portfolio.personalInfo[f.key] || ''} onChange={e => updatePersonalInfo(f.key, e.target.value)} placeholder={f.placeholder}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13 }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* About */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <BookOpen size={18} className="text-purple-500" /> About Me
                  </div>
                  <button onClick={() => enhanceContent('about')} disabled={enhancing} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', background: '#faf5ff', color: '#9333ea', border: '1px solid #e9d5ff', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer' }}>
                    <Sparkles size={12} /> {enhancing ? 'Enhancing...' : 'AI Enhance'}
                  </button>
                </div>
                <textarea value={portfolio.about} onChange={e => setPortfolio(prev => ({ ...prev, about: e.target.value }))} rows={4}
                  placeholder="Tell visitors about yourself, your passion, and what you do..."
                  style={{ width: '100%', padding: 12, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', resize: 'vertical' }} />
              </div>

              {/* Skills */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600 }}>
                  <Code size={18} className="text-cyan-500" /> Skills
                  <span style={{ fontSize: 11, background: '#ecfdf5', color: '#059669', padding: '2px 8px', borderRadius: 10 }}>{portfolio.skills.length}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <input type="text" value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill()}
                    placeholder="Add a skill and press Enter..."
                    style={{ flex: 1, padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13 }} />
                  <button onClick={addSkill} style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>Add</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {portfolio.skills.map((skill, i) => (
                    <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#eff6ff', color: '#2563eb', borderRadius: 8, fontSize: 12, border: '1px solid #bfdbfe' }}>
                      {skill}
                      <button onClick={() => removeSkill(skill)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}><Trash2 size={12} /></button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Projects */}
              <SectionForm title="Projects" icon={<Briefcase size={18} className="text-orange-500" />} section="projects"
                fields={[
                  { key: 'name', label: 'Project Name', placeholder: 'E-commerce Platform' },
                  { key: 'link', label: 'Project Link', placeholder: 'https://github.com/you/project' },
                  { key: 'technologies', label: 'Technologies', placeholder: 'React, Node.js, MongoDB' },
                  { key: 'category', label: 'Category', placeholder: 'Web App' },
                  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true, placeholder: 'Describe your project...' },
                ]}
                template={{ name: '', description: '', technologies: '', link: '', category: '' }} />

              {/* Experience */}
              <SectionForm title="Experience" icon={<Briefcase size={18} className="text-emerald-500" />} section="experience"
                fields={[
                  { key: 'company', label: 'Company', placeholder: 'Google' },
                  { key: 'role', label: 'Role', placeholder: 'Software Engineer' },
                  { key: 'location', label: 'Location', placeholder: 'Mountain View, CA' },
                  { key: 'startDate', label: 'Start Date', placeholder: 'Jan 2022' },
                  { key: 'endDate', label: 'End Date', placeholder: 'Present' },
                  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true, placeholder: 'Describe your role...' },
                ]}
                template={{ company: '', role: '', startDate: '', endDate: '', description: '', location: '' }} />
            </div>

            {/* Sidebar */}
            <div>
              {/* Templates */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontWeight: 600 }}>
                  <Palette size={18} className="text-pink-500" /> Templates
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {templates.map(t => (
                    <button key={t.id} onClick={() => setPortfolio(prev => ({ ...prev, template: t.id }))}
                      style={{ padding: 12, border: (portfolio.template || 'modern') === t.id ? '2px solid #3b82f6' : '2px solid #e5e7eb', borderRadius: 10, background: (portfolio.template || 'modern') === t.id ? '#eff6ff' : 'white', cursor: 'pointer', textAlign: 'left' }}>
                      <div style={{ width: '100%', height: 36, borderRadius: 6, background: `linear-gradient(135deg, ${t.color.includes('gray') ? '#374151' : t.color.includes('purple') ? '#7c3aed' : t.color.includes('pink') ? '#ec4899' : t.color.includes('blue') ? '#2563eb' : t.color.includes('black') ? '#111827' : '#6366f1'}, ${t.color.includes('gray') ? '#111827' : t.color.includes('purple') ? '#4f46e5' : t.color.includes('pink') ? '#be185d' : t.color.includes('blue') ? '#0891b2' : t.color.includes('black') ? '#000000' : '#7c3aed'})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16, marginBottom: 8 }}>{t.icon}</div>
                      <div style={{ fontSize: 11, fontWeight: 600 }}>{t.name}</div>
                      <div style={{ fontSize: 10, color: '#6b7280' }}>{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Tips */}
              <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fef3c7)', borderRadius: 12, border: '1px solid #fde68a', padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#92400e' }}>
                  <Lightbulb size={18} /> Pro Tips
                </div>
                <ul style={{ fontSize: 11, color: '#a16207', lineHeight: 2, listStyle: 'none', padding: 0 }}>
                  <li>• Keep your bio concise and impactful</li>
                  <li>• Use AI Enhance for better content</li>
                  <li>• Add 5-10 relevant skills</li>
                  <li>• Include project links for credibility</li>
                  <li>• Export and deploy anywhere!</li>
                </ul>
              </div>

              {/* Share Link */}
              {shareLink && (
                <div style={{ marginTop: 12, background: '#f0fdf4', borderRadius: 12, border: '1px solid #bbf7d0', padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 12, color: '#16a34a', fontWeight: 600 }}>
                    <Check size={14} /> Share link ready!
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input type="text" value={shareLink} readOnly style={{ flex: 1, padding: '6px 8px', border: '1px solid #86efac', borderRadius: 6, fontSize: 11, background: 'white' }} />
                    <button onClick={() => { navigator.clipboard.writeText(shareLink); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                      style={{ padding: '6px 10px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 11 }}>
                      {copied ? '✓' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Eye size={20} className="text-blue-500" /> Live Preview
                <span style={{ fontSize: 11, background: '#dbeafe', color: '#2563eb', padding: '2px 10px', borderRadius: 10 }}>
                  {templates.find(t => t.id === (portfolio.template || 'modern'))?.name || 'Modern'}
                </span>
              </h2>
              <button onClick={() => setShowFullPreview(!showFullPreview)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12, cursor: 'pointer' }}>
                {showFullPreview ? <Minimize2 size={14} /> : <Maximize2 size={14} />} {showFullPreview ? 'Minimize' : 'Full View'}
              </button>
            </div>
            {!hasContent ? (
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb', padding: 60, textAlign: 'center' }}>
                <Globe size={48} className="mx-auto text-gray-300 mb-4" style={{ margin: '0 auto' }} />
                <h3 style={{ fontSize: 16, color: '#6b7280' }}>No content yet</h3>
                <p style={{ fontSize: 13, color: '#9ca3af' }}>Start filling in your details to see a live preview</p>
              </div>
            ) : (
              <div ref={previewRef}>
                <PortfolioPreview portfolio={portfolio} template={portfolio.template} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}