/* ==========================================================================
   Resume Builder Form Controller & Live Preview Sync
   ========================================================================== */

// Default student fresher starter data
const DEFAULT_RESUME_DATA = {
  id: '',
  title: 'My ATS Resume',
  template: 'classic-ats',
  isPaid: true,
  personal: {
    fullName: 'Aarav Sharma',
    jobTitle: 'Software Engineering Fresher',
    email: 'aarav.sharma@example.edu',
    phone: '+91 98765 43210',
    location: 'Bengaluru, Karnataka',
    linkedin: 'linkedin.com/in/aaravsharma-dev',
    github: 'github.com/aaravsharma'
  },
  objective: 'Motivated Computer Science graduate with strong fundamentals in data structures, algorithms, and full-stack web development. Eager to contribute scalable problem-solving skills to a forward-thinking engineering team.',
  education: [
    {
      school: 'National Institute of Technology, Karnataka',
      degree: 'B.Tech in Computer Science and Engineering',
      branch: 'CSE',
      year: '2021 - 2025',
      score: '8.8 CGPA'
    },
    {
      school: 'Delhi Public School, R.K. Puram',
      degree: 'Class XII (CBSE - Science Stream)',
      branch: 'PCM + CS',
      year: '2021',
      score: '94.6%'
    }
  ],
  skills: {
    technical: 'JavaScript (ES6+), Python, C++, Java, React.js, Node.js, Express, HTML5, CSS3, SQL',
    tools: 'Git, GitHub, VS Code, Postman, MongoDB, PostgreSQL, Linux, Docker Basics',
    soft: 'Analytical Thinking, Agile Collaboration, Technical Writing, Fast Learner'
  },
  projects: [
    {
      title: 'Smart Campus Placement Tracker',
      tech: 'Node.js, Express, MongoDB, Vanilla JS',
      link: 'github.com/aaravsharma/placement-tracker',
      bullets: 'Designed and deployed a full-stack portal used by 300+ students to track company applications and interview rounds.\nImplemented JWT-based authentication and role-based access control for students and placement coordinators.\nOptimized MongoDB query performance with compound indexing, decreasing API response latency by 35%.'
    },
    {
      title: 'Algorithmic Stock Trend Visualizer',
      tech: 'Python, Flask, Pandas, Chart.js',
      link: 'github.com/aaravsharma/stock-visualizer',
      bullets: 'Constructed an interactive financial metrics dashboard rendering 50-day and 200-day simple moving averages.\nFetched real-time financial market data via AlphaVantage REST APIs with client-side caching.'
    }
  ],
  internships: [
    {
      company: 'TechSphere Solutions',
      role: 'Full Stack Development Intern',
      duration: 'May 2024 - Jul 2024',
      location: 'Bengaluru (Hybrid)',
      bullets: 'Developed 4 core RESTful API endpoints for customer onboarding, supporting 10,000+ daily requests.\nIdentified and fixed 12 high-priority UI and state-management bugs in the React client dashboard.\nParticipated in daily standups and sprint planning under Agile methodology.'
    }
  ],
  certifications: [
    {
      name: 'Meta Front-End Developer Professional Certificate',
      issuer: 'Coursera / Meta',
      year: '2024',
      url: 'coursera.org/verify/meta-frontend'
    },
    {
      name: 'AWS Certified Cloud Practitioner (Foundational)',
      issuer: 'Amazon Web Services',
      year: '2023',
      url: 'aws.amazon.com/verification'
    }
  ],
  achievements: [
    {
      title: 'Top 5 Finalist - HackKarnataka State Hackathon',
      year: '2024',
      description: 'Competed against 120 teams to build an emergency relief SOS alert system in 36 hours.'
    },
    {
      title: 'Department Academic Excellence Award',
      year: '2023',
      description: 'Awarded for securing top 3 ranking in the 3rd semester engineering batch.'
    }
  ],
  languages: [
    { language: 'English', proficiency: 'Professional Working' },
    { language: 'Hindi', proficiency: 'Native' }
  ]
};

let currentResume = null;
let saveDebounceTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Check auth (optional for quick testing, but recommend signing in)
  const user = API.getUser();

  // Load existing resume or create new
  const urlParams = new URLSearchParams(window.location.search);
  const resumeId = urlParams.get('id');

  if (resumeId) {
    const fetched = await API.getResume(resumeId);
    if (fetched) {
      currentResume = fetched;
    }
  }

  if (!currentResume) {
    currentResume = JSON.parse(JSON.stringify(DEFAULT_RESUME_DATA));
    currentResume.id = resumeId || 'res_' + Date.now();
    if (user && user.name) {
      currentResume.personal.fullName = user.name;
      currentResume.personal.email = user.email;
    }
  }

  // Bind UI Elements
  bindHeaderControls();
  populateFormFields();
  renderDynamicSections();
  bindInputListeners();
  renderPreview();
  updatePaymentUI();
  setupMobileTabs();
  setupAccordions();
});

// Bind Header Controls
function bindHeaderControls() {
  const titleInput = document.getElementById('resumeTitleInput');
  if (titleInput) {
    titleInput.value = currentResume.title || 'My ATS Resume';
    titleInput.addEventListener('input', (e) => {
      currentResume.title = e.target.value.trim() || 'Untitled Resume';
      triggerAutoSave();
    });
  }

  const templateSelect = document.getElementById('templatePicker');
  if (templateSelect) {
    templateSelect.value = currentResume.template || 'classic-ats';
    templateSelect.addEventListener('change', (e) => {
      currentResume.template = e.target.value;
      renderPreview();
      triggerAutoSave();
      API.showToast(`Switched to ${e.target.options[e.target.selectedIndex].text} template!`, 'info');
    });
  }

  const payDownloadBtn = document.getElementById('payDownloadBtn');
  if (payDownloadBtn) {
    payDownloadBtn.addEventListener('click', handlePayOrDownload);
  }
}

// Populate Static Form Fields
function populateFormFields() {
  const p = currentResume.personal || {};
  setVal('fullName', p.fullName);
  setVal('jobTitle', p.jobTitle);
  setVal('email', p.email);
  setVal('phone', p.phone);
  setVal('location', p.location);
  setVal('linkedin', p.linkedin);
  setVal('github', p.github);

  setVal('objective', currentResume.objective);

  const s = currentResume.skills || {};
  setVal('technicalSkills', s.technical);
  setVal('toolsSkills', s.tools);
  setVal('softSkills', s.soft);
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

// Bind Input Event Listeners
function bindInputListeners() {
  const staticIds = [
    'fullName', 'jobTitle', 'email', 'phone', 'location', 'linkedin', 'github',
    'objective', 'technicalSkills', 'toolsSkills', 'softSkills'
  ];

  staticIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        syncStaticToModel();
        renderPreview();
        triggerAutoSave();
      });
    }
  });
}

function syncStaticToModel() {
  if (!currentResume.personal) currentResume.personal = {};
  currentResume.personal.fullName = getVal('fullName');
  currentResume.personal.jobTitle = getVal('jobTitle');
  currentResume.personal.email = getVal('email');
  currentResume.personal.phone = getVal('phone');
  currentResume.personal.location = getVal('location');
  currentResume.personal.linkedin = getVal('linkedin');
  currentResume.personal.github = getVal('github');

  currentResume.objective = getVal('objective');

  if (!currentResume.skills) currentResume.skills = {};
  currentResume.skills.technical = getVal('technicalSkills');
  currentResume.skills.tools = getVal('toolsSkills');
  currentResume.skills.soft = getVal('softSkills');
}

// Render Dynamic Sections (Education, Projects, etc.)
function renderDynamicSections() {
  renderEducationList();
  renderProjectsList();
  renderInternshipsList();
  renderCertificationsList();
  renderAchievementsList();
  renderLanguagesList();
}

// 1. Education List
function renderEducationList() {
  const container = document.getElementById('educationList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.education || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Education #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeEducation(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">School / College / University</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.school || '')}" oninput="updateEducation(${index}, 'school', this.value)" placeholder="e.g. National Institute of Technology">
        </div>
        <div class="form-group">
          <label class="form-label">Degree</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.degree || '')}" oninput="updateEducation(${index}, 'degree', this.value)" placeholder="e.g. B.Tech in Computer Science">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Year of Graduation</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.year || '')}" oninput="updateEducation(${index}, 'year', this.value)" placeholder="e.g. 2021 - 2025">
        </div>
        <div class="form-group">
          <label class="form-label">CGPA / Percentage</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.score || '')}" oninput="updateEducation(${index}, 'score', this.value)" placeholder="e.g. 8.8 CGPA or 85%">
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

window.addEducation = function() {
  if (!currentResume.education) currentResume.education = [];
  currentResume.education.push({ school: '', degree: '', year: '', score: '' });
  renderEducationList();
  renderPreview();
  triggerAutoSave();
};

window.removeEducation = function(index) {
  currentResume.education.splice(index, 1);
  renderEducationList();
  renderPreview();
  triggerAutoSave();
};

window.updateEducation = function(index, field, value) {
  currentResume.education[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// 2. Projects List
function renderProjectsList() {
  const container = document.getElementById('projectsList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.projects || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Project #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeProject(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Project Title</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.title || '')}" oninput="updateProject(${index}, 'title', this.value)" placeholder="e.g. E-Commerce Dashboard">
        </div>
        <div class="form-group">
          <label class="form-label">Tech Stack</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.tech || '')}" oninput="updateProject(${index}, 'tech', this.value)" placeholder="e.g. React, Node.js, Express">
        </div>
      </div>
      <div class="form-group full-width">
        <label class="form-label">Project Link / GitHub URL</label>
        <input type="text" class="form-input" value="${ResumeTemplates.escape(item.link || '')}" oninput="updateProject(${index}, 'link', this.value)" placeholder="e.g. github.com/username/project">
      </div>
      <div class="form-group full-width">
        <label class="form-label">Bullet Points (1 bullet per line)</label>
        <textarea class="form-textarea" rows="3" oninput="updateProject(${index}, 'bullets', this.value)" placeholder="• Built full-stack app...&#10;• Integrated payments...">${ResumeTemplates.escape(item.bullets || '')}</textarea>
      </div>
    `;
    container.appendChild(card);
  });
}

window.addProject = function() {
  if (!currentResume.projects) currentResume.projects = [];
  currentResume.projects.push({ title: '', tech: '', link: '', bullets: '' });
  renderProjectsList();
  renderPreview();
  triggerAutoSave();
};

window.removeProject = function(index) {
  currentResume.projects.splice(index, 1);
  renderProjectsList();
  renderPreview();
  triggerAutoSave();
};

window.updateProject = function(index, field, value) {
  currentResume.projects[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// 3. Internships List
function renderInternshipsList() {
  const container = document.getElementById('internshipsList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.internships || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Internship #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeInternship(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Company Name</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.company || '')}" oninput="updateInternship(${index}, 'company', this.value)" placeholder="e.g. TechCorp Solutions">
        </div>
        <div class="form-group">
          <label class="form-label">Role / Designation</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.role || '')}" oninput="updateInternship(${index}, 'role', this.value)" placeholder="e.g. Software Developer Intern">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Duration</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.duration || '')}" oninput="updateInternship(${index}, 'duration', this.value)" placeholder="e.g. May 2024 - Jul 2024">
        </div>
        <div class="form-group">
          <label class="form-label">Location</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.location || '')}" oninput="updateInternship(${index}, 'location', this.value)" placeholder="e.g. Bengaluru / Remote">
        </div>
      </div>
      <div class="form-group full-width">
        <label class="form-label">Key Responsibilities &amp; Impact (1 per line)</label>
        <textarea class="form-textarea" rows="3" oninput="updateInternship(${index}, 'bullets', this.value)" placeholder="• Developed 4 REST APIs...&#10;• Collaborated with engineering team...">${ResumeTemplates.escape(item.bullets || '')}</textarea>
      </div>
    `;
    container.appendChild(card);
  });
}

window.addInternship = function() {
  if (!currentResume.internships) currentResume.internships = [];
  currentResume.internships.push({ company: '', role: '', duration: '', location: '', bullets: '' });
  renderInternshipsList();
  renderPreview();
  triggerAutoSave();
};

window.removeInternship = function(index) {
  currentResume.internships.splice(index, 1);
  renderInternshipsList();
  renderPreview();
  triggerAutoSave();
};

window.updateInternship = function(index, field, value) {
  currentResume.internships[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// 4. Certifications List
function renderCertificationsList() {
  const container = document.getElementById('certificationsList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.certifications || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Certification #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeCertification(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Certification Name</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.name || '')}" oninput="updateCertification(${index}, 'name', this.value)" placeholder="e.g. AWS Cloud Practitioner">
        </div>
        <div class="form-group">
          <label class="form-label">Issuer Organization</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.issuer || '')}" oninput="updateCertification(${index}, 'issuer', this.value)" placeholder="e.g. Amazon Web Services">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Year</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.year || '')}" oninput="updateCertification(${index}, 'year', this.value)" placeholder="e.g. 2024">
        </div>
        <div class="form-group">
          <label class="form-label">Verification URL (Optional)</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.url || '')}" oninput="updateCertification(${index}, 'url', this.value)" placeholder="e.g. aws.amazon.com/verify/123">
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

window.addCertification = function() {
  if (!currentResume.certifications) currentResume.certifications = [];
  currentResume.certifications.push({ name: '', issuer: '', year: '', url: '' });
  renderCertificationsList();
  renderPreview();
  triggerAutoSave();
};

window.removeCertification = function(index) {
  currentResume.certifications.splice(index, 1);
  renderCertificationsList();
  renderPreview();
  triggerAutoSave();
};

window.updateCertification = function(index, field, value) {
  currentResume.certifications[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// 5. Achievements List
function renderAchievementsList() {
  const container = document.getElementById('achievementsList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.achievements || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Achievement #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeAchievement(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Award / Competition Title</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.title || '')}" oninput="updateAchievement(${index}, 'title', this.value)" placeholder="e.g. 1st Place - National Hackathon">
        </div>
        <div class="form-group">
          <label class="form-label">Year</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.year || '')}" oninput="updateAchievement(${index}, 'year', this.value)" placeholder="e.g. 2024">
        </div>
      </div>
      <div class="form-group full-width">
        <label class="form-label">Brief Description</label>
        <input type="text" class="form-input" value="${ResumeTemplates.escape(item.description || '')}" oninput="updateAchievement(${index}, 'description', this.value)" placeholder="e.g. Built an IoT healthcare device in 24 hours.">
      </div>
    `;
    container.appendChild(card);
  });
}

window.addAchievement = function() {
  if (!currentResume.achievements) currentResume.achievements = [];
  currentResume.achievements.push({ title: '', year: '', description: '' });
  renderAchievementsList();
  renderPreview();
  triggerAutoSave();
};

window.removeAchievement = function(index) {
  currentResume.achievements.splice(index, 1);
  renderAchievementsList();
  renderPreview();
  triggerAutoSave();
};

window.updateAchievement = function(index, field, value) {
  currentResume.achievements[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// 6. Languages List
function renderLanguagesList() {
  const container = document.getElementById('languagesList');
  if (!container) return;
  container.innerHTML = '';

  (currentResume.languages || []).forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'dynamic-item-card';
    card.innerHTML = `
      <div class="dynamic-item-card-header">
        <span>Language #${index + 1}</span>
        <button type="button" class="btn-remove-item" onclick="removeLanguage(${index})">✕ Remove</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Language</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.language || '')}" oninput="updateLanguage(${index}, 'language', this.value)" placeholder="e.g. English">
        </div>
        <div class="form-group">
          <label class="form-label">Proficiency</label>
          <input type="text" class="form-input" value="${ResumeTemplates.escape(item.proficiency || '')}" oninput="updateLanguage(${index}, 'proficiency', this.value)" placeholder="e.g. Fluent / Native">
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

window.addLanguage = function() {
  if (!currentResume.languages) currentResume.languages = [];
  currentResume.languages.push({ language: '', proficiency: '' });
  renderLanguagesList();
  renderPreview();
  triggerAutoSave();
};

window.removeLanguage = function(index) {
  currentResume.languages.splice(index, 1);
  renderLanguagesList();
  renderPreview();
  triggerAutoSave();
};

window.updateLanguage = function(index, field, value) {
  currentResume.languages[index][field] = value;
  renderPreview();
  triggerAutoSave();
};

// Render Live Preview
function renderPreview() {
  const previewContainer = document.getElementById('resumePreviewContent');
  if (!previewContainer) return;

  const templateId = currentResume.template || 'classic-ats';
  previewContainer.innerHTML = ResumeTemplates.render(templateId, currentResume);
}

// Download Button & Status Logic (100% Free - No Payment Required)
function updatePaymentUI() {
  const watermark = document.getElementById('watermarkOverlay');
  const payBtn = document.getElementById('payDownloadBtn');
  const previewBadge = document.getElementById('previewBadge');

  if (watermark) watermark.classList.add('hidden');
  if (previewBadge) {
    previewBadge.className = 'badge badge-success';
    previewBadge.textContent = '✓ 100% Free & ATS-Ready';
  }
  if (payBtn) {
    payBtn.className = 'btn btn-primary';
    payBtn.innerHTML = '📥 Download Clean PDF (Free)';
  }
}

async function handlePayOrDownload() {
  // 100% Free instant PDF export
  await PDFExporter.downloadResumePDF('resumePaperContainer', currentResume.personal.fullName || 'Resume');
}

// Auto Save with debouncing
function triggerAutoSave() {
  const statusEl = document.getElementById('saveStatusIndicator');
  if (statusEl) {
    statusEl.textContent = 'Saving...';
    statusEl.className = 'save-indicator';
  }

  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(async () => {
    await API.saveResume(currentResume);
    if (statusEl) {
      statusEl.textContent = '✓ Saved';
      statusEl.className = 'save-indicator saved';
    }
  }, 600);
}

// Setup Accordions
function setupAccordions() {
  const headers = document.querySelectorAll('.section-accordion-header');
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const parent = header.closest('.editor-section');
      if (parent) {
        parent.classList.toggle('collapsed');
      }
    });
  });
}

// Setup Mobile Tabs (Edit Form vs Live Preview)
function setupMobileTabs() {
  const tabEdit = document.getElementById('tabEditForm');
  const tabPreview = document.getElementById('tabLivePreview');
  const layout = document.querySelector('.builder-layout');

  if (tabEdit && tabPreview && layout) {
    tabEdit.addEventListener('click', () => {
      tabEdit.classList.add('active');
      tabPreview.classList.remove('active');
      layout.classList.remove('show-preview');
    });

    tabPreview.addEventListener('click', () => {
      tabPreview.classList.add('active');
      tabEdit.classList.remove('active');
      layout.classList.add('show-preview');
    });
  }
}

