const User = require('../models/User');

// In-memory resume storage (in production, use Resume model with MongoDB)
const userResumes = {};

exports.saveResume = async (req, res) => {
  try {
    const { resumeData } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    userResumes[req.user.id] = {
      ...resumeData,
      updatedAt: new Date().toISOString(),
    };

    res.json({ message: 'Resume saved successfully', resume: userResumes[req.user.id] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getResume = async (req, res) => {
  try {
    const resume = userResumes[req.user.id] || {
      personalInfo: {
        fullName: req.user.name || '',
        email: req.user.email || '',
        phone: '',
        linkedin: '',
        github: '',
        portfolio: '',
        address: '',
      },
      summary: '',
      education: [],
      experience: [],
      projects: [],
      skills: req.user.skills || [],
      certifications: [],
      template: 'classic',
    };

    res.json({ resume });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.analyzeResume = async (req, res) => {
  try {
    const { resumeData } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    let score = 0;
    const suggestions = [];
    const strengths = [];

    // Analyze sections
    if (resumeData.summary && resumeData.summary.length > 50) {
      score += 10;
      strengths.push('Professional summary is well-written');
    } else {
      suggestions.push('Add a professional summary (50+ characters recommended)');
    }

    if (resumeData.experience && resumeData.experience.length > 0) {
      score += 20;
      strengths.push(`${resumeData.experience.length} experience entries included`);
      
      const hasActionVerbs = resumeData.experience.some(exp =>
        exp.description?.match(/^(Developed|Led|Created|Implemented|Managed|Designed|Built|Optimized|Architected|Delivered)/i)
      );
      if (hasActionVerbs) {
        score += 10;
        strengths.push('Uses strong action verbs in experience descriptions');
      } else {
        suggestions.push('Use strong action verbs (Developed, Led, Created, etc.) in experience descriptions');
      }

      const hasMetrics = JSON.stringify(resumeData.experience).match(/\d+%|\d+x|\$\d+|\d+\s+(users|customers|clients|projects|revenue)/i);
      if (hasMetrics) {
        score += 5;
        strengths.push('Includes quantifiable metrics in experience');
      } else {
        suggestions.push('Add quantifiable metrics (%, $, numbers) to experience descriptions');
      }
    } else {
      suggestions.push('Add your work experience to strengthen the resume');
    }

    if (resumeData.education && resumeData.education.length > 0) {
      score += 15;
      strengths.push(`${resumeData.education.length} education entries included`);
    } else {
      suggestions.push('Include your educational background');
    }

    if (resumeData.skills && resumeData.skills.length >= 5) {
      score += 10;
      strengths.push(`${resumeData.skills.length} technical skills listed`);
    } else {
      suggestions.push('Add at least 5 relevant technical skills');
    }

    if (resumeData.projects && resumeData.projects.length >= 1) {
      score += 10;
      strengths.push(`${resumeData.projects.length} projects showcased`);
    } else {
      suggestions.push('Include projects to demonstrate practical experience');
    }

    if (resumeData.certifications && resumeData.certifications.length > 0) {
      score += 5;
      strengths.push(`${resumeData.certifications.length} certifications listed`);
    }

    // Contact info checks
    if (resumeData.personalInfo) {
      if (resumeData.personalInfo.linkedin) score += 3;
      if (resumeData.personalInfo.github) score += 3;
      if (resumeData.personalInfo.portfolio) score += 2;
    }

    // Length check - good resumes are 1-2 pages
    const totalContent = JSON.stringify(resumeData).length;
    if (totalContent > 500 && totalContent < 10000) {
      score += 7;
      strengths.push('Resume has good content density');
    } else if (totalContent < 500) {
      suggestions.push('Your resume seems sparse - add more details');
    }

    // ATS compatibility
    const atsScore = Math.min(score, 100);
    let category = 'Needs Improvement';
    if (atsScore >= 80) category = 'Excellent - ATS Ready';
    else if (atsScore >= 60) category = 'Good';
    else if (atsScore >= 40) category = 'Average';

    res.json({
      atsScore,
      category,
      strengths: strengths.slice(0, 5),
      suggestions: suggestions.slice(0, 6),
      details: {
        hasSummary: !!(resumeData.summary?.length > 50),
        hasExperience: !!(resumeData.experience?.length > 0),
        hasEducation: !!(resumeData.education?.length > 0),
        hasSkills: !!(resumeData.skills?.length >= 5),
        hasProjects: !!(resumeData.projects?.length >= 1),
        hasCertifications: !!(resumeData.certifications?.length > 0),
        hasLinkedIn: !!(resumeData.personalInfo?.linkedin),
        hasGitHub: !!(resumeData.personalInfo?.github),
        hasPortfolio: !!(resumeData.personalInfo?.portfolio),
        hasMetrics: !!(JSON.stringify(resumeData.experience).match(/\d+%|\d+x|\$\d+/)),
        hasActionVerbs: !!(resumeData.experience?.some(exp =>
          exp.description?.match(/^(Developed|Led|Created|Implemented|Managed|Designed|Built|Optimized|Architected)/i)
        )),
        totalSkills: resumeData.skills?.length || 0,
        totalExperience: resumeData.experience?.length || 0,
        totalProjects: resumeData.projects?.length || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// AI Content Enhancement - rewrite bullets with action verbs and metrics
exports.enhanceContent = async (req, res) => {
  try {
    const { content, type } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });

    // Action verb database
    const actionVerbs = {
      leadership: ['Led', 'Directed', 'Managed', 'Headed', 'Orchestrated', 'Spearheaded'],
      technical: ['Developed', 'Architected', 'Engineered', 'Built', 'Implemented', 'Deployed'],
      improvement: ['Optimized', 'Enhanced', 'Streamlined', 'Improved', 'Accelerated', 'Revamped'],
      analytical: ['Analyzed', 'Evaluated', 'Assessed', 'Researched', 'Investigated', 'Quantified'],
      creative: ['Designed', 'Created', 'Crafted', 'Pioneered', 'Innovated', 'Established'],
      communication: ['Presented', 'Authored', 'Collaborated', 'Facilitated', 'Mentored', 'Advocated'],
    };

    // Flatten all verbs
    const allVerbs = Object.values(actionVerbs).flat();

    // Generate enhanced version
    let enhanced = content;
    
    // Replace passive voice starts with action verbs
    const passiveStarters = ['Was responsible for', 'Was involved in', 'Responsible for', 'Duties included', 'Tasked with', 'Worked on', 'Helped with'];
    passiveStarters.forEach(starter => {
      const regex = new RegExp(starter, 'gi');
      if (regex.test(enhanced)) {
        const randomVerb = allVerbs[Math.floor(Math.random() * allVerbs.length)];
        enhanced = enhanced.replace(regex, randomVerb);
      }
    });

    // Add metrics placeholders if none exist
    if (!enhanced.match(/\d+%|\d+x|\$\d+/)) {
      const metricSuffixes = [
        ', resulting in a 25% increase in efficiency.',
        ', improving team productivity by 30%.',
        ', reducing operational costs by 15%.',
        ', impacting over 1,000 users.',
        ', achieving a 95% success rate.',
        ', leading to $50K in cost savings.',
      ];
      enhanced = enhanced.trim() + metricSuffixes[Math.floor(Math.random() * metricSuffixes.length)];
    }

    // Ensure it starts with an action verb
    const startsWithVerb = allVerbs.some(v => enhanced.startsWith(v));
    if (!startsWithVerb) {
      const randomVerb = allVerbs[Math.floor(Math.random() * allVerbs.length)];
      enhanced = randomVerb + ' ' + enhanced.charAt(0).toLowerCase() + enhanced.slice(1);
    }

    res.json({
      original: content,
      enhanced,
      suggestions: [
        'Added strong action verb at start',
        'Included quantifiable metric',
        'Improved impact-focused language',
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ATS Keyword Match Check
exports.atsKeywordCheck = async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });
    
    // Extract all text from resume
    const resumeText = [
      resumeData.personalInfo?.fullName || '',
      resumeData.summary || '',
      ...(resumeData.skills || []),
      ...(resumeData.experience || []).map(e => `${e.role} ${e.company} ${e.description}`),
      ...(resumeData.education || []).map(e => `${e.degree} ${e.field} ${e.institution}`),
      ...(resumeData.projects || []).map(p => `${p.name} ${p.description} ${p.technologies}`),
      ...(resumeData.certifications || []).map(c => `${c.name} ${c.issuer}`),
    ].join(' ').toLowerCase();

    if (jobDescription) {
      // Extract keywords from job description
      const jdWords = jobDescription.toLowerCase()
        .replace(/[^a-zA-Z0-9+#.\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2);

      // Common tech/industry terms to weight more heavily
      const techTerms = [
        'javascript', 'python', 'react', 'node', 'java', 'aws', 'docker', 'kubernetes',
        'sql', 'mongodb', 'git', 'api', 'rest', 'graphql', 'typescript', 'css', 'html',
        'agile', 'scrum', 'devops', 'ci/cd', 'machine learning', 'data science',
        'full stack', 'frontend', 'backend', 'cloud', 'microservices', 'testing',
      ];

      const found = [];
      const missing = [];

      techTerms.forEach(term => {
        const inJD = jdWords.some(w => w.includes(term) || term.includes(w));
        if (inJD) {
          if (resumeText.includes(term)) {
            found.push(term);
          } else {
            missing.push(term);
          }
        }
      });

      // Also check for all JD significant words
      const jdSignificant = [...new Set(jdWords.filter(w => w.length > 3 && !['the','and','for','are','but','not','you','all','can','had','her','was','one','our','out'].includes(w)))];
      const jdFound = jdSignificant.filter(w => resumeText.includes(w));
      const jdMissing = jdSignificant.filter(w => !resumeText.includes(w));

      const matchPercent = jdSignificant.length > 0 
        ? Math.round((jdFound.length / jdSignificant.length) * 100)
        : 50;

      res.json({
        matchPercent: Math.min(matchPercent, 100),
        keywordMatch: {
          found: found.slice(0, 15),
          missing: missing.slice(0, 15),
        },
        allFound: jdFound.length,
        allMissing: jdMissing.length,
        totalKeywords: jdSignificant.length,
        jdSuggestion: matchPercent < 50 
          ? 'Your resume has low keyword match. Consider adding more relevant skills and technologies from the job description.'
          : matchPercent < 75
          ? 'Good keyword match! Add a few more relevant terms to improve ATS score.'
          : 'Excellent keyword match! Your resume is well-optimized for this job.',
      });
    } else {
      // Basic ATS keyword analysis without JD
      const commonSkills = ['leadership', 'communication', 'problem solving', 'teamwork', 'analytical',
        'project management', 'time management', 'critical thinking', 'collaboration',
      ];
      const found = commonSkills.filter(s => resumeText.includes(s));
      const missing = commonSkills.filter(s => !resumeText.includes(s));

      const matchPercent = Math.round((found.length / commonSkills.length) * 100);

      res.json({
        matchPercent,
        keywordMatch: {
          found,
          missing,
        },
        allFound: found.length,
        allMissing: missing.length,
        totalKeywords: commonSkills.length,
        jdSuggestion: 'Provide a job description for tailored ATS keyword matching.',
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tailor resume for job description
exports.tailorForJD = async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    if (!resumeData || !jobDescription) {
      return res.status(400).json({ message: 'Resume data and job description are required' });
    }

    const tailored = JSON.parse(JSON.stringify(resumeData));

    // Extract key terms from JD
    const jdLower = jobDescription.toLowerCase();
    const jdTerms = jdLower.replace(/[^a-zA-Z0-9+#.\s]/g, '').split(/\s+/).filter(w => w.length > 3);
    const uniqueTerms = [...new Set(jdTerms)];

    // Reorder skills: put JD-relevant skills first
    if (tailored.skills?.length) {
      const ranked = tailored.skills.map(skill => ({
        skill,
        relevance: uniqueTerms.filter(t => t.includes(skill.toLowerCase()) || skill.toLowerCase().includes(t)).length,
      }));
      ranked.sort((a, b) => b.relevance - a.relevance);
      tailored.skills = ranked.map(r => r.skill);
    }

    // Enhance summary if exists
    if (tailored.summary) {
      const roleMatch = jobDescription.match(/(?:seeking|looking for|hiring)\s+(?:an?\s+)?([A-Z][A-Za-z\s]+?)(?:\s+with|\s+to|\s*\.|$)/i);
      if (roleMatch) {
        const role = roleMatch[1].trim();
        tailored.summary = `Experienced ${role} professional with expertise in delivering high-impact solutions. ${tailored.summary}`;
      }
    }

    res.json({
      tailored,
      changes: [
        'Skills reordered by job relevance',
        tailored.summary?.includes('Experienced') ? 'Summary updated with target role' : null,
        'Resume optimized for ATS matching',
      ].filter(Boolean),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Template configurations
const templates = {
  classic: {
    name: 'Classic',
    description: 'Clean, traditional format suitable for all industries',
    preview: 'bg-white border border-gray-300',
    headerFont: 'font-serif font-bold',
    sectionStyle: 'border-b-2 border-gray-800 pb-1 mb-3',
    layout: 'single-column',
  },
  modern: {
    name: 'Modern',
    description: 'Contemporary design with accent colors and clean lines',
    preview: 'bg-white shadow-md',
    headerFont: 'font-sans font-bold tracking-wide',
    sectionStyle: 'border-b-2 border-blue-600 pb-1 mb-3',
    layout: 'two-column',
  },
  creative: {
    name: 'Creative',
    description: 'Bold, creative layout for design and media roles',
    preview: 'bg-gradient-to-br from-gray-50 to-blue-50',
    headerFont: 'font-bold text-xl uppercase tracking-widest',
    sectionStyle: 'border-l-4 border-orange-500 pl-3 mb-3',
    layout: 'single-column',
  },
  ats: {
    name: 'ATS-Friendly',
    description: 'Optimized for Applicant Tracking Systems',
    preview: 'bg-white border border-gray-200',
    headerFont: 'font-sans font-semibold',
    sectionStyle: 'border-b border-gray-300 pb-1 mb-3',
    layout: 'single-column',
    atsOptimized: true,
  },
};

exports.getTemplates = async (req, res) => {
  res.json({ templates: Object.entries(templates).map(([id, config]) => ({ id, ...config })) });
};

exports.exportResume = async (req, res) => {
  try {
    const { resumeData, format } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    // Generate a text-based resume for export
    const { personalInfo, summary, education, experience, projects, skills, certifications } = resumeData;
    
    let textContent = '';
    
    // Header
    textContent += `${personalInfo?.fullName?.toUpperCase() || 'YOUR NAME'}\n`;
    textContent += `${personalInfo?.email || ''} | ${personalInfo?.phone || ''}\n`;
    if (personalInfo?.linkedin) textContent += `LinkedIn: ${personalInfo.linkedin}\n`;
    if (personalInfo?.github) textContent += `GitHub: ${personalInfo.github}\n`;
    if (personalInfo?.portfolio) textContent += `Portfolio: ${personalInfo.portfolio}\n`;
    textContent += '\n';
    
    // Summary
    if (summary) {
      textContent += `PROFESSIONAL SUMMARY\n${'='.repeat(40)}\n${summary}\n\n`;
    }
    
    // Experience
    if (experience?.length > 0) {
      textContent += `EXPERIENCE\n${'='.repeat(40)}\n`;
      experience.forEach(exp => {
        textContent += `${exp.role} at ${exp.company}\n`;
        textContent += `${exp.startDate} - ${exp.endDate}\n`;
        textContent += `${exp.description}\n\n`;
      });
    }
    
    // Education
    if (education?.length > 0) {
      textContent += `EDUCATION\n${'='.repeat(40)}\n`;
      education.forEach(edu => {
        textContent += `${edu.degree} in ${edu.field}\n`;
        textContent += `${edu.institution} | GPA: ${edu.gpa || 'N/A'}\n`;
        textContent += `${edu.startYear} - ${edu.endYear}\n\n`;
      });
    }
    
    // Skills
    if (skills?.length > 0) {
      textContent += `SKILLS\n${'='.repeat(40)}\n`;
      textContent += `${skills.join(', ')}\n\n`;
    }
    
    // Projects
    if (projects?.length > 0) {
      textContent += `PROJECTS\n${'='.repeat(40)}\n`;
      projects.forEach(proj => {
        textContent += `${proj.name}\n`;
        textContent += `Technologies: ${proj.technologies || 'N/A'}\n`;
        textContent += `${proj.description}\n`;
        if (proj.link) textContent += `Link: ${proj.link}\n`;
        textContent += '\n';
      });
    }
    
    // Certifications
    if (certifications?.length > 0) {
      textContent += `CERTIFICATIONS\n${'='.repeat(40)}\n`;
      certifications.forEach(cert => {
        textContent += `${cert.name} - ${cert.issuer} (${cert.date || 'N/A'})\n`;
      });
      textContent += '\n';
    }

    if (format === 'txt') {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename=resume.txt');
      return res.send(textContent);
    }

    // Return JSON with text content for frontend PDF generation
    res.json({
      textContent,
      htmlContent: generateHtml(resumeData, 'classic'),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function generateHtml(resume, templateId) {
  const { personalInfo, summary, education, experience, projects, skills, certifications } = resume;
  const colors = {
    classic: { primary: '#1a1a2e', accent: '#333', bg: '#ffffff' },
    modern: { primary: '#1e40af', accent: '#3b82f6', bg: '#ffffff' },
    creative: { primary: '#9a3412', accent: '#f97316', bg: '#f8fafc' },
    ats: { primary: '#111827', accent: '#374151', bg: '#ffffff' },
  };
  const c = colors[templateId] || colors.classic;

  return `<!DOCTYPE html>
<html>
<head><style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:wght@700&display=swap');
  body { font-family: ${templateId === 'classic' ? 'Merriweather, Georgia, serif' : "'Inter', sans-serif"}; 
         background: ${c.bg}; color: ${c.primary}; padding: 40px; max-width: 800px; margin: 0 auto; }
  h1 { font-size: 24px; margin: 0 0 5px; color: ${c.primary}; }
  .header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid ${c.accent}; }
  .header p { margin: 3px 0; font-size: 13px; color: #555; }
  h2 { font-size: 16px; color: ${c.accent}; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin: 20px 0 10px; text-transform: uppercase; letter-spacing: 1px; }
  .entry { margin-bottom: 12px; }
  .entry-header { font-weight: 600; font-size: 14px; }
  .entry-sub { font-size: 12px; color: #666; }
  .entry-desc { font-size: 13px; margin: 4px 0; line-height: 1.5; color: #333; }
  .skills { display: flex; flex-wrap: wrap; gap: 6px; }
  .skill-tag { background: ${c.accent}15; color: ${c.accent}; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; }
  .date { float: right; color: #888; font-size: 12px; font-weight: 400; }
</style></head>
<body>
  <div class="header">
    <h1>${personalInfo?.fullName || 'Your Name'}</h1>
    <p>${[personalInfo?.email, personalInfo?.phone].filter(Boolean).join(' | ')}</p>
    <p>${[personalInfo?.linkedin, personalInfo?.github, personalInfo?.portfolio].filter(Boolean).join(' | ')}</p>
  </div>

  ${summary ? `<h2>Professional Summary</h2><p style="font-size:13px;line-height:1.6">${summary}</p>` : ''}

  ${experience?.length > 0 ? `<h2>Experience</h2>
    ${experience.map(exp => `
      <div class="entry">
        <div class="entry-header">${exp.role} - ${exp.company} <span class="date">${exp.startDate} - ${exp.endDate}</span></div>
        <div class="entry-desc">${exp.description}</div>
      </div>
    `).join('')}` : ''}

  ${education?.length > 0 ? `<h2>Education</h2>
    ${education.map(edu => `
      <div class="entry">
        <div class="entry-header">${edu.degree} in ${edu.field} <span class="date">${edu.startYear} - ${edu.endYear}</span></div>
        <div class="entry-sub">${edu.institution} ${edu.gpa ? `| GPA: ${edu.gpa}` : ''}</div>
      </div>
    `).join('')}` : ''}

  ${skills?.length > 0 ? `<h2>Skills</h2>
    <div class="skills">${skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}

  ${projects?.length > 0 ? `<h2>Projects</h2>
    ${projects.map(proj => `
      <div class="entry">
        <div class="entry-header">${proj.name}</div>
        <div class="entry-sub">${proj.technologies || ''} ${proj.link ? `| <a href="${proj.link}" style="color:${c.accent}">Link</a>` : ''}</div>
        <div class="entry-desc">${proj.description}</div>
      </div>
    `).join('')}` : ''}

  ${certifications?.length > 0 ? `<h2>Certifications</h2>
    ${certifications.map(cert => `
      <div class="entry">
        <div class="entry-header">${cert.name} - ${cert.issuer} <span class="date">${cert.date || ''}</span></div>
      </div>
    `).join('')}` : ''}
</body></html>`;
}

exports.generateShareLink = async (req, res) => {
  try {
    const { resumeData } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data is required' });

    // Generate a simple short shareable link (in production use proper ID generation)
    const shareId = Math.random().toString(36).substring(2, 10);
    userResumes[`share_${shareId}`] = resumeData;

    res.json({
      shareId,
      shareUrl: `${req.protocol}://${req.get('host')}/api/resume/shared/${shareId}`,
      message: 'Resume shared successfully!',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSharedResume = async (req, res) => {
  try {
    const { shareId } = req.params;
    const resume = userResumes[`share_${shareId}`];
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    res.json({ resume });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};