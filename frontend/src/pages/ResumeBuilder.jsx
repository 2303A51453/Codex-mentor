import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Plus, Trash2, Save, FileText, BarChart3, Lightbulb, 
  CheckCircle, XCircle, Download, Share2, Eye, Edit3, Sparkles,
  RefreshCw, Target, FileDown, Search, Award,
  Briefcase, GraduationCap, Code, Globe, Link, User, Mail, Phone,
  ExternalLink, Zap, Loader2, ChevronDown,
  ChevronUp, Maximize2, Minimize2, BookOpen, Terminal,
  Info, Copy, Check, AlertCircle, Palette
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const emptyResume = {
  personalInfo: { 
    fullName: '', email: '', phone: '', linkedin: '', github: '', 
    portfolio: '', address: '', title: '', website: '' 
  },
  summary: '',
  education: [{ institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '' }],
  experience: [{ company: '', role: '', startDate: '', endDate: '', description: '', location: '' }],
  projects: [{ name: '', description: '', technologies: '', link: '', startDate: '', endDate: '' }],
  skills: [],
  certifications: [{ name: '', issuer: '', date: '', link: '' }],
  template: 'classic',
};

const templates = [
  { id: 'classic', name: 'Classic', icon: '📄', desc: 'Clean traditional format', color: 'from-gray-700 to-gray-900' },
  { id: 'modern', name: 'Modern', icon: '✨', desc: 'Contemporary with accents', color: 'from-blue-600 to-indigo-700' },
  { id: 'creative', name: 'Creative', icon: '🎨', desc: 'Bold creative layout', color: 'from-orange-500 to-red-600' },
  { id: 'ats', name: 'ATS-Friendly', icon: '🤖', desc: 'Optimized for ATS systems', color: 'from-green-600 to-emerald-700' },
];

const actionVerbs = [
  'Developed', 'Led', 'Created', 'Implemented', 'Managed', 'Designed', 'Built', 'Optimized',
  'Architected', 'Delivered', 'Engineered', 'Launched', 'Spearheaded', 'Streamlined', 'Transformed',
  'Accelerated', 'Revamped', 'Pioneered', 'Established', 'Generated', 'Orchestrated', 'Executed',
];

function ResumePreview({ resume, template }) {
  const selectedTemplate = templates.find(t => t.id === (resume.template || 'classic')) || templates[0];
  
  const getTemplateStyles = () => {
    switch (resume.template) {
      case 'modern':
        return {
          container: 'bg-white rounded-lg shadow-lg overflow-hidden',
          header: 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 pb-4',
          name: 'text-2xl font-bold tracking-wide',
          title: 'text-blue-100 text-sm mt-1',
          contact: 'text-blue-200 text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1',
          section: 'px-6 py-4 border-b border-gray-100 last:border-b-0',
          sectionTitle: 'text-xs font-bold text-blue-700 uppercase tracking-wider mb-3 flex items-center gap-2',
          entryTitle: 'text-sm font-semibold text-gray-900',
          entrySub: 'text-xs text-blue-600 font-medium',
          entryDesc: 'text-xs text-gray-600 mt-1 leading-relaxed',
          skills: 'flex flex-wrap gap-1.5',
          skillTag: 'px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium',
          date: 'text-xs text-gray-400',
        };
      case 'creative':
        return {
          container: 'bg-white rounded-lg shadow-lg overflow-hidden',
          header: 'bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 text-white p-6 pb-4',
          name: 'text-2xl font-black uppercase tracking-wider',
          title: 'text-orange-100 text-sm mt-1 font-medium',
          contact: 'text-orange-200 text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1',
          section: 'px-6 py-4 border-l-4 border-orange-400 ml-4 my-2',
          sectionTitle: 'text-xs font-black text-orange-600 uppercase tracking-widest mb-3',
          entryTitle: 'text-sm font-bold text-gray-900',
          entrySub: 'text-xs text-orange-600 font-semibold',
          entryDesc: 'text-xs text-gray-600 mt-1 leading-relaxed',
          skills: 'flex flex-wrap gap-1.5',
          skillTag: 'px-2.5 py-1 bg-orange-50 text-orange-700 rounded-full text-xs font-medium',
          date: 'text-xs text-gray-400',
        };
      case 'ats':
        return {
          container: 'bg-white rounded-lg border-2 border-gray-200 shadow-sm overflow-hidden',
          header: 'bg-gray-900 text-white p-6 pb-4',
          name: 'text-xl font-bold font-sans',
          title: 'text-gray-300 text-sm mt-1',
          contact: 'text-gray-400 text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1',
          section: 'px-6 py-4',
          sectionTitle: 'text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 border-b border-gray-300 pb-1',
          entryTitle: 'text-sm font-semibold text-gray-900',
          entrySub: 'text-xs text-gray-600',
          entryDesc: 'text-xs text-gray-700 mt-1 leading-relaxed',
          skills: 'flex flex-wrap gap-1',
          skillTag: 'px-2 py-0.5 bg-gray-100 text-gray-800 border border-gray-300 text-xs',
          date: 'text-xs text-gray-500',
        };
      default: // classic
        return {
          container: 'bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden',
          header: 'p-6 pb-4 border-b-2 border-gray-800',
          name: 'text-2xl font-bold text-gray-900 font-serif',
          title: 'text-gray-600 text-sm mt-1',
          contact: 'text-gray-500 text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1',
          section: 'px-6 py-4',
          sectionTitle: 'text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 border-b border-gray-300 pb-1',
          entryTitle: 'text-sm font-bold text-gray-900',
          entrySub: 'text-xs text-gray-700 font-medium',
          entryDesc: 'text-xs text-gray-700 mt-1 leading-relaxed',
          skills: 'flex flex-wrap gap-1.5',
          skillTag: 'px-2.5 py-1 bg-gray-100 text-gray-700 rounded-sm text-xs',
          date: 'text-xs text-gray-500 italic',
        };
    }
  };

  const styles = getTemplateStyles();
  const { personalInfo, summary, education, experience, projects, skills, certifications } = resume;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.name}>{personalInfo?.fullName || 'Your Name'}</div>
        {personalInfo?.title && <div className={styles.title}>{personalInfo.title}</div>}
        <div className={styles.contact}>
          {personalInfo?.email && <span>✉ {personalInfo.email}</span>}
          {personalInfo?.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo?.linkedin && <span>🔗 {personalInfo.linkedin.replace('https://','').replace('http://','')}</span>}
          {personalInfo?.github && <span>💻 {personalInfo.github.replace('https://','').replace('http://','')}</span>}
          {personalInfo?.website && <span>🌐 {personalInfo.website.replace('https://','').replace('http://','')}</span>}
          {personalInfo?.address && <span>📍 {personalInfo.address}</span>}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Professional Summary</div>
          <p className="text-xs text-gray-700 leading-relaxed">{summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience?.length > 0 && experience[0]?.company && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Experience</div>
          {experience.filter(e => e.company).map((exp, i) => (
            <div key={i} className="mb-3 last:mb-0">
              <div className="flex justify-between items-start">
                <div>
                  <div className={styles.entryTitle}>{exp.role}</div>
                  <div className={styles.entrySub}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</div>
                </div>
                <div className={styles.date}>{exp.startDate} - {exp.endDate}</div>
              </div>
              {exp.description && <div className={styles.entryDesc}>{exp.description}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education?.length > 0 && education[0]?.institution && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Education</div>
          {education.filter(e => e.institution).map((edu, i) => (
            <div key={i} className="mb-2 last:mb-0">
              <div className="flex justify-between items-start">
                <div>
                  <div className={styles.entryTitle}>{edu.degree} in {edu.field}</div>
                  <div className={styles.entrySub}>{edu.institution}</div>
                </div>
                <div className="text-right">
                  <div className={styles.date}>{edu.startYear} - {edu.endYear}</div>
                  {edu.gpa && <div className={styles.date}>GPA: {edu.gpa}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills?.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Skills</div>
          <div className={styles.skills}>
            {skills.map((skill, i) => (
              <span key={i} className={styles.skillTag}>{skill}</span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects?.length > 0 && projects[0]?.name && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Projects</div>
          {projects.filter(p => p.name).map((proj, i) => (
            <div key={i} className="mb-3 last:mb-0">
              <div className="flex justify-between items-start">
                <div className={styles.entryTitle}>{proj.name}</div>
                <div className={styles.date}>{proj.startDate} - {proj.endDate}</div>
              </div>
              {proj.technologies && <div className={styles.entrySub}>{proj.technologies}</div>}
              {proj.description && <div className={styles.entryDesc}>{proj.description}</div>}
              {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-block">{proj.link}</a>}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {certifications?.length > 0 && certifications[0]?.name && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Certifications</div>
          {certifications.filter(c => c.name).map((cert, i) => (
            <div key={i} className="flex justify-between items-center mb-1.5 last:mb-0">
              <div>
                <span className="text-xs font-medium text-gray-800">{cert.name}</span>
                {cert.issuer && <span className="text-xs text-gray-500"> — {cert.issuer}</span>}
              </div>
              {cert.date && <span className={styles.date}>{cert.date}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SectionForm({ title, icon, section, fields, template, resume, setResume }) {
  const addItem = () => {
    setResume(prev => ({
      ...prev,
      [section]: [...prev[section], { ...template }],
    }));
  };

  const removeItem = (idx) => {
    setResume(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== idx),
    }));
  };

  const updateItem = (idx, field, value) => {
    setResume(prev => {
      const updated = { ...prev };
      updated[section] = [...updated[section]];
      updated[section][idx] = { ...updated[section][idx], [field]: value };
      return updated;
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
        </div>
        <button
          onClick={addItem}
          className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-xs font-medium hover:shadow-md transition-all"
        >
          <Plus size={14} />
          Add
        </button>
      </div>

      {resume[section]?.map((item, idx) => (
        <div key={idx} className="relative border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-3 bg-gray-50 dark:bg-gray-750">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fields.map(f => (
              <div key={f.key} className={f.fullWidth ? 'md:col-span-2' : ''}>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  {f.label}
                </label>
                {f.type === 'textarea' ? (
                  <div className="relative">
                    <textarea
                      value={item[f.key] || ''}
                      onChange={e => updateItem(idx, f.key, e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={async () => {
                        const text = item[f.key];
                        if (!text || text.trim().length === 0) {
                          toast.error('Write some content first');
                          return;
                        }
                        try {
                          const res = await api.post('/resume/enhance', { content: text, type: section });
                          if (res.data?.enhanced) {
                            updateItem(idx, f.key, res.data.enhanced);
                            toast.success('Content enhanced with AI!');
                          }
                        } catch {
                          toast.error('AI enhancement failed');
                        }
                      }}
                      className="absolute bottom-2 right-2 p-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 transition"
                      title="Enhance with AI"
                    >
                      <Sparkles size={14} />
                    </button>
                  </div>
                ) : (
                  <input
                    type={f.type || 'text'}
                    value={item[f.key] || ''}
                    onChange={e => updateItem(idx, f.key, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={f.placeholder || ''}
                  />
                )}
              </div>
            ))}
          </div>
          {resume[section].length > 1 && (
            <button
              onClick={() => removeItem(idx)}
              className="mt-2 text-xs text-red-500 hover:text-red-700 transition flex items-center gap-1"
            >
              <Trash2 size={14} />
              Remove
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ResumeBuilder() {
  const [resume, setResume] = useState(emptyResume);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('edit'); // edit | preview | analyze | ats | tailor
  const [newSkill, setNewSkill] = useState('');
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [enhanceTarget, setEnhanceTarget] = useState(null);
  const [enhancedContent, setEnhancedContent] = useState('');
  const [atsResult, setAtsResult] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [atsLoading, setAtsLoading] = useState(false);
  const [tailorLoading, setTailorLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await api.get('/resume');
        if (res.data.resume?.personalInfo?.fullName) {
          setResume(prev => ({ ...prev, ...res.data.resume }));
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchResume();
  }, []);

  const updatePersonalInfo = (field, value) => {
    setResume(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !resume.skills.includes(newSkill.trim())) {
      setResume(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setResume(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  const setTemplate = (templateId) => {
    setResume(prev => ({ ...prev, template: templateId }));
    toast.success(`Template changed to ${templates.find(t => t.id === templateId)?.name}`);
  };

  const saveResume = async () => {
    setSaving(true);
    try {
      await api.post('/resume', { resumeData: resume });
      setSaved(true);
      toast.success('Resume saved successfully!');
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      toast.error('Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const analyzeResume = async () => {
    setLoading(true);
    try {
      const res = await api.post('/resume/analyze', { resumeData: resume });
      setAnalysis(res.data);
      setActiveTab('analyze');
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const handleEnhanceDescription = async (section, idx, field) => {
    const content = resume[section]?.[idx]?.[field];
    if (!content) {
      toast.error('Please write some content first');
      return;
    }
    
    try {
      const res = await api.post('/resume/enhance', { content, type: section });
      if (res.data?.enhanced) {
        const updated = { ...resume };
        updated[section] = [...updated[section]];
        updated[section][idx] = { ...updated[section][idx], [field]: res.data.enhanced };
        setResume(updated);
        toast.success('Content enhanced!');
      }
    } catch (error) {
      toast.error('AI enhancement failed');
    }
  };

  const checkATS = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please paste a job description');
      return;
    }
    setAtsLoading(true);
    try {
      const res = await api.post('/resume/ats-check', { resumeData: resume, jobDescription });
      setAtsResult(res.data);
      toast.success('ATS check complete!');
    } catch (error) {
      toast.error('ATS check failed');
    } finally {
      setAtsLoading(false);
    }
  };

  const tailorResume = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please paste a job description');
      return;
    }
    setTailorLoading(true);
    try {
      const res = await api.post('/resume/tailor', { resumeData: resume, jobDescription });
      if (res.data?.tailored) {
        setResume(res.data.tailored);
        toast.success('Resume tailored to job description!');
      }
    } catch (error) {
      toast.error('Failed to tailor resume');
    } finally {
      setTailorLoading(false);
    }
  };

  const exportResume = async (format) => {
    setExporting(true);
    try {
      if (format === 'pdf' && previewRef.current) {
        const html2canvas = (await import('html2canvas')).default;
        const { jsPDF } = await import('jspdf');
        
        const canvas = await html2canvas(previewRef.current, {
          scale: 2,
          useCORS: true,
          logging: false,
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        let heightLeft = pdfHeight;
        let position = 0;
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }
        
        pdf.save(`${resume.personalInfo?.fullName || 'resume'}.pdf`);
        toast.success('PDF exported!');
      } else if (format === 'share') {
        const res = await api.post('/resume/share', { resumeData: resume });
        if (res.data?.shareUrl) {
          setShareLink(res.data.shareUrl);
          await navigator.clipboard.writeText(res.data.shareUrl);
          toast.success('Share link copied to clipboard!');
        }
      } else {
        const res = await api.post('/resume/export', { resumeData: resume, format: 'txt' });
        if (res.data?.textContent) {
          const blob = new Blob([res.data.textContent], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${resume.personalInfo?.fullName || 'resume'}.txt`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success('Resume exported!');
        }
      }
    } catch (error) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  const hasContent = resume.personalInfo?.fullName || resume.summary || resume.experience?.some(e => e.company);

  const tabs = [
    { id: 'edit', label: 'Edit', icon: Edit3 },
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'analyze', label: 'ATS Score', icon: BarChart3 },
    { id: 'ats', label: 'Keyword Match', icon: Search },
    { id: 'tailor', label: 'Tailor for JD', icon: Target },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm">
                <FileText size={28} className="text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Resume Builder</h1>
                <p className="text-gray-400 text-sm mt-0.5">Create stunning resumes with AI-powered enhancements</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={analyzeResume}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition shadow-lg"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <BarChart3 size={16} />}
                Analyze
              </button>
              <button
                onClick={saveResume}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition shadow-lg"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saved ? 'Saved!' : 'Save'}
              </button>
              <div className="relative group">
                <button className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition shadow-lg">
                  <FileDown size={16} />
                  Export
                  <ChevronDown size={14} />
                </button>
                <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-600 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <button onClick={() => exportResume('pdf')} disabled={exporting} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-xl">
                    <FileDown size={16} /> Export as PDF
                  </button>
                  <button onClick={() => exportResume('txt')} disabled={exporting} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FileText size={16} /> Export as TXT
                  </button>
                  <button onClick={() => exportResume('share')} disabled={exporting} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 last:rounded-b-xl">
                    <Share2 size={16} /> Share Link
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 mt-6 border-b border-white/10">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition border-b-2 -mb-[1px] ${
                  activeTab === tab.id
                    ? 'text-white border-white'
                    : 'text-gray-400 border-transparent hover:text-gray-200'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab Content */}
        {activeTab === 'edit' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Personal Info */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
                <div className="flex items-center gap-2 mb-4">
                  <User size={18} className="text-blue-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: 'fullName', label: 'Full Name', icon: User, placeholder: 'John Doe' },
                    { key: 'title', label: 'Professional Title', icon: Briefcase, placeholder: 'Full Stack Developer' },
                    { key: 'email', label: 'Email', icon: Mail, placeholder: 'john@example.com' },
                    { key: 'phone', label: 'Phone', icon: Phone, placeholder: '+1 (555) 123-4567' },
                    { key: 'linkedin', label: 'LinkedIn URL', icon: Linkedin, placeholder: 'https://linkedin.com/in/johndoe' },
                    { key: 'github', label: 'GitHub URL', icon: Github, placeholder: 'https://github.com/johndoe' },
                    { key: 'portfolio', label: 'Portfolio URL', icon: Globe, placeholder: 'https://johndoe.dev' },
                    { key: 'website', label: 'Website', icon: Link, placeholder: 'https://johndoe.com' },
                    { key: 'address', label: 'Location', icon: MapPin, placeholder: 'San Francisco, CA', fullWidth: true },
                  ].map(f => (
                    <div key={f.key} className={f.fullWidth ? 'md:col-span-2' : ''}>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                        {f.icon && <f.icon size={12} />} {f.label}
                      </label>
                      <input
                        type="text"
                        value={resume.personalInfo[f.key] || ''}
                        onChange={e => updatePersonalInfo(f.key, e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BookOpen size={18} className="text-purple-500" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Professional Summary</h3>
                  </div>
                  {resume.summary && (
                    <button
                      onClick={() => handleEnhanceDescription('summary', null, null)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg text-xs font-medium hover:bg-purple-100 transition"
                    >
                      <Sparkles size={14} />
                      Enhance
                    </button>
                  )}
                </div>
                <textarea
                  value={resume.summary}
                  onChange={e => setResume(prev => ({ ...prev, summary: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Brief summary about your career objective, key strengths, and what you bring to a role..."
                />
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-gray-400">{resume.summary.length} characters</span>
                  {resume.summary.length < 50 && resume.summary.length > 0 && (
                    <span className="text-xs text-yellow-500">Add more detail (min 50 chars recommended)</span>
                  )}
                </div>
              </div>

              {/* Experience */}
              <SectionForm
                title="Experience"
                icon={<Briefcase size={18} className="text-emerald-500" />}
                section="experience"
                fields={[
                  { key: 'company', label: 'Company', placeholder: 'Google' },
                  { key: 'role', label: 'Role / Position', placeholder: 'Software Engineer' },
                  { key: 'location', label: 'Location', placeholder: 'Mountain View, CA' },
                  { key: 'startDate', label: 'Start Date', placeholder: 'Jan 2022' },
                  { key: 'endDate', label: 'End Date', placeholder: 'Present' },
                  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true, placeholder: 'Describe your responsibilities and achievements...' },
                ]}
                template={{ company: '', role: '', startDate: '', endDate: '', description: '', location: '' }}
                resume={resume}
                setResume={setResume}
              />

              {/* Education */}
              <SectionForm
                title="Education"
                icon={<GraduationCap size={18} className="text-blue-500" />}
                section="education"
                fields={[
                  { key: 'institution', label: 'Institution', placeholder: 'Stanford University' },
                  { key: 'degree', label: 'Degree', placeholder: 'Bachelor of Science' },
                  { key: 'field', label: 'Field of Study', placeholder: 'Computer Science' },
                  { key: 'gpa', label: 'GPA', placeholder: '3.8 / 4.0' },
                  { key: 'startYear', label: 'Start Year', placeholder: '2018' },
                  { key: 'endYear', label: 'End Year', placeholder: '2022' },
                ]}
                template={{ institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '' }}
                resume={resume}
                setResume={setResume}
              />

              {/* Projects */}
              <SectionForm
                title="Projects"
                icon={<Code size={18} className="text-orange-500" />}
                section="projects"
                fields={[
                  { key: 'name', label: 'Project Name', placeholder: 'E-commerce Platform' },
                  { key: 'technologies', label: 'Technologies Used', placeholder: 'React, Node.js, MongoDB' },
                  { key: 'link', label: 'Project Link', placeholder: 'https://github.com/your/project' },
                  { key: 'startDate', label: 'Start Date', placeholder: 'Jan 2023' },
                  { key: 'endDate', label: 'End Date', placeholder: 'Mar 2023' },
                  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true, placeholder: 'Describe the project, your role, and key outcomes...' },
                ]}
                template={{ name: '', description: '', technologies: '', link: '', startDate: '', endDate: '' }}
                resume={resume}
                setResume={setResume}
              />

              {/* Skills */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
                <div className="flex items-center gap-2 mb-4">
                  <Code size={18} className="text-cyan-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Skills</h3>
                  <span className="text-xs bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-full font-medium">
                    {resume.skills.length}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addSkill()}
                    placeholder="Type a skill and press Enter..."
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={addSkill}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-200 dark:border-blue-800"
                    >
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition ml-1">
                        <XCircle size={14} />
                      </button>
                    </span>
                  ))}
                  {resume.skills.length === 0 && (
                    <p className="text-sm text-gray-400 italic">Add your technical and soft skills</p>
                  )}
                </div>
              </div>

              {/* Certifications */}
              <SectionForm
                title="Certifications"
                icon={<Award size={18} className="text-yellow-500" />}
                section="certifications"
                fields={[
                  { key: 'name', label: 'Certification Name', placeholder: 'AWS Solutions Architect' },
                  { key: 'issuer', label: 'Issuer', placeholder: 'Amazon Web Services' },
                  { key: 'date', label: 'Date', placeholder: '2023' },
                  { key: 'link', label: 'Credential URL', placeholder: 'https://credential.example.com' },
                ]}
                template={{ name: '', issuer: '', date: '', link: '' }}
                resume={resume}
                setResume={setResume}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Templates */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Palette size={18} className="text-pink-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Templates</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {templates.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setTemplate(t.id)}
                      className={`p-3 rounded-xl border-2 text-left transition ${
                        (resume.template || 'classic') === t.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                          : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-750'
                      }`}
                    >
                      <div className={`w-full h-12 rounded-lg bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-lg mb-2`}>
                        {t.icon}
                      </div>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white">{t.name}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={analyzeResume}
                    disabled={loading}
                    className="w-full flex items-center gap-2 px-4 py-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium hover:bg-purple-100 transition"
                  >
                    <BarChart3 size={16} />
                    Analyze & Get ATS Score
                  </button>
                  <button
                    onClick={() => setActiveTab('ats')}
                    className="w-full flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-100 transition"
                  >
                    <Search size={16} />
                    Keyword Match Check
                  </button>
                  <button
                    onClick={() => setActiveTab('tailor')}
                    className="w-full flex items-center gap-2 px-4 py-2.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium hover:bg-green-100 transition"
                  >
                    <Target size={16} />
                    Tailor for Job Description
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="w-full flex items-center gap-2 px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 rounded-lg text-sm font-medium hover:bg-indigo-100 transition"
                  >
                    <Eye size={16} />
                    Live Preview
                  </button>
                </div>
              </div>

              {/* Share Link */}
              {shareLink && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle size={16} className="text-green-600" />
                    <span className="text-sm font-medium text-green-700 dark:text-green-300">Share link ready!</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={shareLink}
                      readOnly
                      className="flex-1 px-2 py-1 text-xs border border-green-300 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(shareLink);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="p-1.5 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Tips */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-xl p-5 border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb size={18} className="text-yellow-600" />
                  <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Pro Tips</h3>
                </div>
                <ul className="space-y-2 text-xs text-yellow-700 dark:text-yellow-300">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    Use action verbs like "Developed", "Led", "Optimized"
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    Include quantifiable metrics (%, $, numbers)
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    Keep resume to 1-2 pages max
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    Tailor skills for each job application
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    Use the ATS check before applying
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Eye size={20} className="text-blue-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Live Resume Preview</h2>
                <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
                  {templates.find(t => t.id === (resume.template || 'classic'))?.name || 'Classic'}
                </span>
              </div>
              <button
                onClick={() => setShowFullPreview(!showFullPreview)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 transition"
              >
                {showFullPreview ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {showFullPreview ? 'Minimize' : 'Full View'}
              </button>
            </div>
            
            {!hasContent ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                <FileText size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No content yet</h3>
                <p className="text-sm text-gray-500">Start filling in your details in the Edit tab to see a live preview</p>
              </div>
            ) : (
              <div className={`transition-all ${showFullPreview ? 'max-w-5xl mx-auto' : ''}`}>
                <div className="bg-gray-200 dark:bg-gray-700 rounded-xl p-4 shadow-inner">
                  <div className="max-w-[210mm] mx-auto" ref={previewRef}>
                    <ResumePreview resume={resume} template={resume.template} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analyze Tab */}
        {activeTab === 'analyze' && (
          <div className="max-w-4xl mx-auto">
            {!analysis ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                <BarChart3 size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No Analysis Yet</h3>
                <p className="text-sm text-gray-500 mb-4">Click "Analyze" in the header to get your ATS score and suggestions</p>
                <button
                  onClick={analyzeResume}
                  disabled={loading}
                  className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition"
                >
                  {loading ? 'Analyzing...' : 'Analyze Resume'}
                </button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-5 gap-6">
                {/* Score Card */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">ATS Score</h3>
                    <div className="relative w-32 h-32 mx-auto mb-4">
                      <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                        <circle
                          cx="18" cy="18" r="15.5" fill="none"
                          stroke={analysis.atsScore >= 80 ? '#22c55e' : analysis.atsScore >= 60 ? '#eab308' : '#ef4444'}
                          strokeWidth="2"
                          strokeDasharray={`${analysis.atsScore} ${100 - analysis.atsScore}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-3xl font-bold ${
                          analysis.atsScore >= 80 ? 'text-green-600' : analysis.atsScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>{analysis.atsScore}</span>
                      </div>
                    </div>
                    <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium ${
                      analysis.atsScore >= 80 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      analysis.atsScore >= 60 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>{analysis.category}</span>
                  </div>

                  {/* Details */}
                  {analysis.details && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Checklist</h4>
                      <div className="space-y-2">
                        {[
                          { label: 'Professional Summary', key: 'hasSummary' },
                          { label: 'Work Experience', key: 'hasExperience' },
                          { label: 'Education', key: 'hasEducation' },
                          { label: '5+ Skills', key: 'hasSkills' },
                          { label: 'Projects', key: 'hasProjects' },
                          { label: 'Certifications', key: 'hasCertifications' },
                          { label: 'LinkedIn Profile', key: 'hasLinkedIn' },
                          { label: 'GitHub Profile', key: 'hasGitHub' },
                          { label: 'Portfolio', key: 'hasPortfolio' },
                          { label: 'Action Verbs', key: 'hasActionVerbs' },
                          { label: 'Quantifiable Metrics', key: 'hasMetrics' },
                        ].map(item => (
                          <div key={item.key} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
                            {analysis.details[item.key] ? (
                              <CheckCircle size={18} className="text-green-500" />
                            ) : (
                              <XCircle size={18} className="text-red-400" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Strengths & Suggestions */}
                <div className="lg:col-span-3 space-y-4">
                  {analysis.strengths?.length > 0 && (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 p-5">
                      <h4 className="font-medium text-green-700 dark:text-green-300 flex items-center gap-2 mb-3">
                        <CheckCircle size={18} />
                        Strengths
                      </h4>
                      <ul className="space-y-2">
                        {analysis.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-green-600 dark:text-green-400">
                            <span className="mt-0.5">✓</span>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.suggestions?.length > 0 && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800 p-5">
                      <h4 className="font-medium text-yellow-700 dark:text-yellow-300 flex items-center gap-2 mb-3">
                        <Lightbulb size={18} />
                        Suggestions
                      </h4>
                      <ul className="space-y-2">
                        {analysis.suggestions.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                            <span className="mt-0.5">💡</span>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 p-5">
                    <h4 className="font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2 mb-3">
                      <Target size={18} />
                      Next Steps
                    </h4>
                    <ul className="space-y-2 text-sm text-blue-600 dark:text-blue-400">
                      <li className="flex items-start gap-2">
                        <span>1.</span>
                        Address the suggestions above to improve your score
                      </li>
                      <li className="flex items-start gap-2">
                        <span>2.</span>
                        Use the "Keyword Match" tab to check against job descriptions
                      </li>
                      <li className="flex items-start gap-2">
                        <span>3.</span>
                        Try the "Tailor for JD" feature to optimize for specific roles
                      </li>
                      <li className="flex items-start gap-2">
                        <span>4.</span>
                        Export your optimized resume as PDF when ready
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ATS Keyword Match Tab */}
        {activeTab === 'ats' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Search size={20} className="text-blue-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">ATS Keyword Match</h2>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Paste a job description to check how well your resume matches. The ATS scanner analyzes keyword overlap.
              </p>
              <textarea
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                placeholder="Paste the full job description here..."
              />
              <div className="flex gap-3">
                <button
                  onClick={checkATS}
                  disabled={atsLoading || !jobDescription.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg transition disabled:opacity-50"
                >
                  {atsLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                  Check Match
                </button>
                <button
                  onClick={tailorResume}
                  disabled={tailorLoading || !jobDescription.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:shadow-lg transition disabled:opacity-50"
                >
                  {tailorLoading ? <Loader2 size={16} className="animate-spin" /> : <Target size={16} />}
                  Tailor Resume
                </button>
              </div>
            </div>

            {atsResult && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Keyword Match</h3>
                    <div className="relative w-28 h-28 mx-auto mb-3">
                      <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                        <circle
                          cx="18" cy="18" r="15.5" fill="none"
                          stroke={atsResult.matchPercent >= 75 ? '#22c55e' : atsResult.matchPercent >= 50 ? '#eab308' : '#ef4444'}
                          strokeWidth="2"
                          strokeDasharray={`${atsResult.matchPercent} ${100 - atsResult.matchPercent}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-2xl font-bold ${
                          atsResult.matchPercent >= 75 ? 'text-green-600' : atsResult.matchPercent >= 50 ? 'text-yellow-600' : 'text-red-600'
                        }`}>{atsResult.matchPercent}%</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">{atsResult.allFound} of {atsResult.totalKeywords} keywords matched</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                      {atsResult.jdSuggestion}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {atsResult.keywordMatch?.found?.length > 0 && (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 p-5">
                      <h4 className="font-medium text-green-700 dark:text-green-300 flex items-center gap-2 mb-3">
                        <CheckCircle size={18} />
                        Matched Keywords ({atsResult.keywordMatch.found.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {atsResult.keywordMatch.found.map((kw, i) => (
                          <span key={i} className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-xs font-medium">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {atsResult.keywordMatch?.missing?.length > 0 && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 p-5">
                      <h4 className="font-medium text-red-700 dark:text-red-300 flex items-center gap-2 mb-3">
                        <AlertCircle size={18} />
                        Missing Keywords ({atsResult.keywordMatch.missing.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {atsResult.keywordMatch.missing.map((kw, i) => (
                          <span key={i} className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-medium">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
                    <h4 className="font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2 mb-2">
                      <Info size={18} />
                      How to Improve
                    </h4>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Add missing keywords naturally to your skills section and experience descriptions. 
                      Use the "Tailor Resume" button above to automatically reorder skills by job relevance.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tailor for JD Tab */}
        {activeTab === 'tailor' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target size={20} className="text-green-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tailor Resume for Job Description</h2>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Paste a job description to automatically optimize your resume. We'll reorder skills, enhance your summary, 
                and improve keyword matching.
              </p>
              <textarea
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
                rows={8}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent mb-4"
                placeholder="Paste the full job description here to tailor your resume..."
              />
              <button
                onClick={tailorResume}
                disabled={tailorLoading || !jobDescription.trim()}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:shadow-lg transition disabled:opacity-50"
              >
                {tailorLoading ? (
                  <><Loader2 size={16} className="animate-spin" /> Tailoring...</>
                ) : (
                  <><Target size={16} /> Tailor My Resume</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MapPin(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function Linkedin(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function Github(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}
