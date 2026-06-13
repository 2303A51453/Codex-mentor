const { callGemini, isGeminiConfigured } = require('../utils/gemini');

// In-memory portfolio storage
const userPortfolios = {};

// Template configurations
const templates = {
  minimal: { name: 'Minimal', desc: 'Clean, minimal design', colors: { primary: '#1a1a2e', accent: '#0f3460', text: '#eaeaea', bg: '#0a0a0a' } },
  modern: { name: 'Modern', desc: 'Contemporary with accents', colors: { primary: '#6c5ce7', accent: '#a29bfe', text: '#2d3436', bg: '#ffffff' } },
  creative: { name: 'Creative', desc: 'Bold colorful design', colors: { primary: '#fd79a8', accent: '#e84393', text: '#2d3436', bg: '#fff5f7' } },
  professional: { name: 'Professional', desc: 'Corporate-style design', colors: { primary: '#2c3e50', accent: '#3498db', text: '#2c3e50', bg: '#ffffff' } },
  dark: { name: 'Dark Mode', desc: 'Sleek dark theme', colors: { primary: '#0f0f0f', accent: '#00d2ff', text: '#e0e0e0', bg: '#0a0a0a' } },
  gradient: { name: 'Gradient', desc: 'Modern gradient design', colors: { primary: '#667eea', accent: '#764ba2', text: '#1a1a2e', bg: '#f8f9ff' } },
};

// Generate portfolio HTML
function generatePortfolioHTML(data, templateId) {
  const tmpl = templates[templateId] || templates.modern;
  const { personalInfo = {}, about = '', skills = [], projects = [], experience = [], contact = {} } = data;
  const c = tmpl.colors;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>${personalInfo.name || 'Portfolio'}</title>
  <meta name="description" content="${about || personalInfo.name + ' - Portfolio'}">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Inter',sans-serif;background:${c.bg};color:${c.text};line-height:1.6}
    .container{max-width:1100px;margin:0 auto;padding:0 24px}
    nav{position:fixed;top:0;left:0;right:0;z-index:100;background:${c.bg}ee;backdrop-filter:blur(20px);border-bottom:1px solid ${c.text}15;padding:16px 0}
    nav .container{display:flex;justify-content:space-between;align-items:center}
    nav .logo{font-weight:800;font-size:20px;color:${c.accent};text-decoration:none}
    nav .links a{color:${c.text};text-decoration:none;font-size:14px;font-weight:500;margin-left:20px;transition:color .3s}
    nav .links a:hover{color:${c.accent}}
    .hero{min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:120px 24px}
    .hero h1{font-size:clamp(2.5rem,6vw,4rem);font-weight:900;margin-bottom:12px}
    .hero h1 span{color:${c.accent}}
    .hero .sub{font-size:1.15rem;color:${c.text}99;margin-bottom:28px;max-width:500px;margin-left:auto;margin-right:auto}
    .hero .cta{display:inline-block;padding:14px 36px;background:linear-gradient(135deg,${c.primary},${c.accent});color:#fff;border:none;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;transition:transform .3s,box-shadow .3s}
    .hero .cta:hover{transform:translateY(-2px);box-shadow:0 10px 30px ${c.primary}40}
    section{padding:80px 0}
    .stitle{font-size:2rem;font-weight:800;margin-bottom:8px}
    .sdesc{color:${c.text}88;margin-bottom:40px}
    .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}
    .about-text{font-size:15px;line-height:1.8;color:${c.text}cc}
    .about-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
    .stat{text-align:center;padding:20px;background:${c.primary}08;border:1px solid ${c.text}15;border-radius:12px}
    .stat .num{font-size:2rem;font-weight:800;color:${c.accent}}
    .stat .lbl{font-size:12px;color:${c.text}88;margin-top:4px}
    .skills-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px}
    .skill-card{padding:18px;background:${c.primary}08;border:1px solid ${c.text}15;border-radius:12px;text-align:center;transition:all .3s}
    .skill-card:hover{transform:translateY(-4px);box-shadow:0 8px 20px ${c.primary}15;border-color:${c.accent}}
    .skill-card .sname{font-weight:600;font-size:14px}
    .projects-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:24px}
    .pcard{background:${c.primary}08;border:1px solid ${c.text}15;border-radius:16px;overflow:hidden;transition:all .3s}
    .pcard:hover{transform:translateY(-4px);box-shadow:0 12px 28px ${c.primary}15}
    .pcard .phead{height:160px;background:linear-gradient(135deg,${c.primary}20,${c.accent}20);display:flex;align-items:center;justify-content:center;font-size:42px}
    .pcard .pbody{padding:20px}
    .pcard .ptitle{font-size:17px;font-weight:700;margin-bottom:6px}
    .pcard .pdesc{font-size:13px;color:${c.text}88;margin-bottom:10px;line-height:1.6}
    .pcard .ptech{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
    .pcard .ptech span{padding:3px 10px;background:${c.accent}15;color:${c.accent};border-radius:6px;font-size:11px;font-weight:500}
    .pcard .plink{color:${c.accent};text-decoration:none;font-size:13px;font-weight:600}
    .timeline{position:relative;padding-left:32px}
    .timeline::before{content:'';position:absolute;left:12px;top:0;bottom:0;width:2px;background:linear-gradient(180deg,${c.primary},${c.accent})}
    .titem{position:relative;margin-bottom:28px}
    .titem::before{content:'';position:absolute;left:-26px;top:6px;width:12px;height:12px;border-radius:50%;background:${c.accent};border:3px solid ${c.bg}}
    .titem .tdate{font-size:12px;color:${c.accent};font-weight:600;margin-bottom:2px}
    .titem .ttitle{font-size:16px;font-weight:700}
    .titem .tcomp{font-size:14px;color:${c.text}88;margin-bottom:6px}
    .titem .tdesc{font-size:13px;color:${c.text}aa;line-height:1.6}
    .contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px}
    .cform{display:flex;flex-direction:column;gap:14px}
    .cform input,.cform textarea{padding:12px 16px;border:1px solid ${c.text}20;border-radius:10px;background:${c.primary}08;color:${c.text};font-size:14px;font-family:inherit;outline:none}
    .cform input:focus,.cform textarea:focus{border-color:${c.accent}}
    .cform button{padding:14px 32px;background:linear-gradient(135deg,${c.primary},${c.accent});color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer}
    .cinfo{display:flex;flex-direction:column;gap:18px;justify-content:center}
    .cinfo-item{display:flex;align-items:center;gap:12px}
    .cinfo-item .ciicon{width:44px;height:44px;border-radius:12px;background:${c.accent}15;display:flex;align-items:center;justify-content:center;font-size:18px}
    .cinfo-item .citext{font-size:14px}
    .cinfo-item .cilabel{font-size:12px;color:${c.text}88}
    footer{padding:40px 0;text-align:center;border-top:1px solid ${c.text}15}
    footer p{font-size:13px;color:${c.text}66}
    @media(max-width:768px){.about-grid,.contact-grid{grid-template-columns:1fr}.projects-grid{grid-template-columns:1fr}.skills-grid{grid-template-columns:repeat(2,1fr)}nav .links{display:none}}
  </style>
</head>
<body>
  <nav><div class="container"><a href="#" class="logo">${(personalInfo.name||'P').split(' ')[0]}</a><div class="links"><a href="#about">About</a><a href="#skills">Skills</a><a href="#projects">Projects</a>${experience.length?'<a href="#experience">Experience</a>':''}<a href="#contact">Contact</a></div></div></nav>
  <section class="hero"><div class="container"><h1>Hi, I'm <span>${personalInfo.name||'Your Name'}</span></h1><p class="sub">${personalInfo.title||'Developer'}${personalInfo.location?' based in '+personalInfo.location:''}</p><a href="#contact" class="cta">Get In Touch →</a></div></section>
  ${about?`<section id="about"><div class="container"><p class="sdesc">About Me</p><div class="about-grid"><div class="about-text">${about}</div><div class="about-stats">${skills.length?`<div class="stat"><div class="num">${skills.length}</div><div class="lbl">Skills</div></div>`:''}${projects.length?`<div class="stat"><div class="num">${projects.length}</div><div class="lbl">Projects</div></div>`:''}${experience.length?`<div class="stat"><div class="num">${experience.length}</div><div class="lbl">Experiences</div></div>`:''}</div></div></div></section>`:''}
  ${skills.length?`<section id="skills"><div class="container"><h2 class="stitle">Skills</h2><p class="sdesc">Technologies & tools I work with</p><div class="skills-grid">${skills.map(s=>`<div class="skill-card"><div class="sname">${typeof s==='string'?s:s.name||s}</div></div>`).join('')}</div></div></section>`:''}
  ${projects.length?`<section id="projects"><div class="container"><h2 class="stitle">Projects</h2><p class="sdesc">Some of my recent work</p><div class="projects-grid">${projects.map(p=>`<div class="pcard"><div class="phead">🚀</div><div class="pbody"><div class="ptitle">${p.name||p.title||'Project'}</div><div class="pdesc">${p.description||''}</div>${p.technologies?`<div class="ptech">${(Array.isArray(p.technologies)?p.technologies:p.technologies.split(',')).map(t=>`<span>${t.trim()}</span>`).join('')}</div>`:''}${p.link?`<a class="plink" href="${p.link}" target="_blank">View Project →</a>`:''}</div></div>`).join('')}</div></div></section>`:''}
  ${experience.length?`<section id="experience"><div class="container"><h2 class="stitle">Experience</h2><p class="sdesc">My professional journey</p><div class="timeline">${experience.map(e=>`<div class="titem"><div class="tdate">${e.startDate||''} - ${e.endDate||'Present'}</div><div class="ttitle">${e.role||e.title||''}</div><div class="tcomp">${e.company||''}${e.location?' • '+e.location:''}</div><div class="tdesc">${e.description||''}</div></div>`).join('')}</div></div></section>`:''}
  <section id="contact"><div class="container"><h2 class="stitle">Get In Touch</h2><p class="sdesc">Let's work together</p><div class="contact-grid"><form class="cform" onsubmit="alert('Thank you! Message sent.')"><input placeholder="Your Name"><input type="email" placeholder="Your Email"><textarea rows="4" placeholder="Your Message"></textarea><button type="submit">Send Message</button></form><div class="cinfo">${personalInfo.email?`<div class="cinfo-item"><div class="ciicon">✉</div><div><div class="cilabel">Email</div><div class="citext">${personalInfo.email}</div></div></div>`:''}${personalInfo.phone?`<div class="cinfo-item"><div class="ciicon">📞</div><div><div class="cilabel">Phone</div><div class="citext">${personalInfo.phone}</div></div></div>`:''}${personalInfo.location?`<div class="cinfo-item"><div class="ciicon">📍</div><div><div class="cilabel">Location</div><div class="citext">${personalInfo.location}</div></div></div>`:''}${personalInfo.github?`<div class="cinfo-item"><div class="ciicon">💻</div><div><div class="cilabel">GitHub</div><div class="citext"><a href="${personalInfo.github}" target="_blank" style="color:${c.accent}">${personalInfo.github}</a></div></div></div>`:''}</div></div></div></section>
  <footer><div class="container"><p>Built with ❤️ by ${personalInfo.name||'You'}</p></div></footer>
</body></html>`;
}

exports.savePortfolio = async (req, res) => {
  try {
    const { portfolioData } = req.body;
    if (!portfolioData) return res.status(400).json({ message: 'Portfolio data is required' });
    userPortfolios[req.user.id] = { ...portfolioData, updatedAt: new Date().toISOString() };
    res.json({ message: 'Portfolio saved', portfolio: userPortfolios[req.user.id] });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getPortfolio = async (req, res) => {
  try {
    const portfolio = userPortfolios[req.user.id] || {
      personalInfo: { name: '', title: '', email: '', phone: '', location: '', github: '', linkedin: '', twitter: '', website: '' },
      about: '', skills: [], projects: [], experience: [], contact: {}, template: 'modern', theme: 'light',
    };
    res.json({ portfolio });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getTemplates = async (req, res) => {
  res.json({ templates: Object.entries(templates).map(([id, t]) => ({ id, name: t.name, desc: t.desc, colors: t.colors })) });
};

exports.generatePreview = async (req, res) => {
  try {
    const { portfolioData, templateId } = req.body;
    if (!portfolioData) return res.status(400).json({ message: 'Portfolio data is required' });
    const html = generatePortfolioHTML(portfolioData, templateId || portfolioData.template || 'modern');
    res.json({ html });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.enhanceContent = async (req, res) => {
  try {
    const { content, type } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });

    if (isGeminiConfigured()) {
      try {
        const prompts = {
          bio: `Rewrite this professional bio to be more engaging and impactful. Keep it concise (2-3 sentences). Focus on achievements and passion:\n\n"${content}"`,
          project: `Enhance this project description to be more impressive and detailed. Use strong action verbs and quantify impact where possible:\n\n"${content}"`,
          about: `Rewrite this About Me section to be more compelling and professional. Make it personal yet professional:\n\n"${content}"`,
        };
        const response = await callGemini(prompts[type] || prompts.bio, [], { temperature: 0.7, maxOutputTokens: 500 });
        return res.json({ original: content, enhanced: response.trim(), aiPowered: true });
      } catch (err) {
        console.error('Gemini enhance failed:', err.message);
      }
    }

    // Fallback enhancement
    let enhanced = content;
    const powerVerbs = ['Developed', 'Built', 'Created', 'Designed', 'Implemented', 'Optimized', 'Led', 'Architected', 'Launched', 'Delivered'];
    if (!content.match(/^[A-Z]/)) {
      enhanced = powerVerbs[Math.floor(Math.random() * powerVerbs.length)] + ' ' + enhanced.charAt(0).toLowerCase() + enhanced.slice(1);
    }
    res.json({ original: content, enhanced, aiPowered: false });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.exportPortfolio = async (req, res) => {
  try {
    const { portfolioData, format } = req.body;
    if (!portfolioData) return res.status(400).json({ message: 'Portfolio data is required' });
    const html = generatePortfolioHTML(portfolioData, portfolioData.template || 'modern');
    
    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename=${(portfolioData.personalInfo?.name || 'portfolio').replace(/\s+/g, '_')}_portfolio.html`);
      return res.send(html);
    }
    res.json({ html, message: 'Portfolio HTML generated' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.sharePortfolio = async (req, res) => {
  try {
    const { portfolioData } = req.body;
    if (!portfolioData) return res.status(400).json({ message: 'Portfolio data is required' });
    const shareId = Math.random().toString(36).substring(2, 10);
    userPortfolios[`share_${shareId}`] = portfolioData;
    const shareUrl = `${req.protocol}://${req.get('host')}/api/portfolio/shared/${shareId}`;
    res.json({ shareId, shareUrl, message: 'Portfolio shared!' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getSharedPortfolio = async (req, res) => {
  try {
    const { shareId } = req.params;
    const portfolio = userPortfolios[`share_${shareId}`];
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });
    const html = generatePortfolioHTML(portfolio, portfolio.template || 'modern');
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (error) { res.status(500).json({ message: error.message }); }
};