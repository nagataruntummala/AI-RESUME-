/* ==========================================================================
   5 ATS-Friendly Resume Templates Rendering Engine
   College Students & Freshers Specialized
   ========================================================================== */

const ResumeTemplates = {
  // Helper to safely format multiline bullet points
  renderBullets(text) {
    if (!text) return '';
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (!lines.length) return '';
    return `<ul>${lines.map(line => `<li>${this.escape(line.replace(/^[•\-\*]\s*/, ''))}</li>`).join('')}</ul>`;
  },

  escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  formatLink(url) {
    if (!url) return '';
    const cleanUrl = url.trim().replace(/^https?:\/\//i, '');
    return `<a href="https://${cleanUrl}" target="_blank" rel="noopener noreferrer">${this.escape(cleanUrl)}</a>`;
  },

  // 1. Classic ATS Template
  renderClassicATS(data) {
    const p = data.personal || {};
    const contactItems = [
      p.email ? `<span>✉️ ${this.escape(p.email)}</span>` : '',
      p.phone ? `<span>📞 ${this.escape(p.phone)}</span>` : '',
      p.location ? `<span>📍 ${this.escape(p.location)}</span>` : '',
      p.linkedin ? `<span>🔗 ${this.formatLink(p.linkedin)}</span>` : '',
      p.github ? `<span>💻 ${this.formatLink(p.github)}</span>` : ''
    ].filter(Boolean);

    return `
      <div class="template-classic-ats">
        <header class="r-header">
          <h1 class="r-name">${this.escape(p.fullName || 'Your Full Name')}</h1>
          ${p.jobTitle ? `<div class="r-headline">${this.escape(p.jobTitle)}</div>` : ''}
          ${contactItems.length ? `<div class="r-contact">${contactItems.join('')}</div>` : ''}
        </header>

        ${data.objective ? `
          <section class="r-section">
            <h2 class="r-section-title">Career Objective</h2>
            <p>${this.escape(data.objective)}</p>
          </section>
        ` : ''}

        ${data.education && data.education.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Education</h2>
            ${data.education.map(edu => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(edu.school)}</div>
                  <div class="r-entry-date">${this.escape(edu.year)}</div>
                </div>
                <div class="r-entry-head">
                  <div class="r-entry-sub">${this.escape(edu.degree)}${edu.branch ? ` - ${this.escape(edu.branch)}` : ''}</div>
                  ${edu.score ? `<div class="r-entry-date"><strong>CGPA/%:</strong> ${this.escape(edu.score)}</div>` : ''}
                </div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${(data.skills && (data.skills.technical || data.skills.tools || data.skills.soft)) ? `
          <section class="r-section">
            <h2 class="r-section-title">Skills &amp; Competencies</h2>
            ${data.skills.technical ? `<div class="r-skills-group"><span class="r-skills-label">Technical Skills:</span> ${this.escape(data.skills.technical)}</div>` : ''}
            ${data.skills.tools ? `<div class="r-skills-group"><span class="r-skills-label">Tools &amp; Platforms:</span> ${this.escape(data.skills.tools)}</div>` : ''}
            ${data.skills.soft ? `<div class="r-skills-group"><span class="r-skills-label">Soft Skills:</span> ${this.escape(data.skills.soft)}</div>` : ''}
          </section>
        ` : ''}

        ${data.projects && data.projects.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Academic &amp; Personal Projects</h2>
            ${data.projects.map(proj => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(proj.title)} ${proj.tech ? `| <em>${this.escape(proj.tech)}</em>` : ''}</div>
                  ${proj.link ? `<div class="r-entry-date">${this.formatLink(proj.link)}</div>` : ''}
                </div>
                ${this.renderBullets(proj.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.internships && data.internships.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Internships &amp; Practical Training</h2>
            ${data.internships.map(intern => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(intern.role)} — ${this.escape(intern.company)}</div>
                  <div class="r-entry-date">${this.escape(intern.duration || '')} ${intern.location ? `| ${this.escape(intern.location)}` : ''}</div>
                </div>
                ${this.renderBullets(intern.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.certifications && data.certifications.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Certifications</h2>
            ${data.certifications.map(cert => `
              <div class="r-entry-head" style="margin-bottom: 4px;">
                <div><strong>${this.escape(cert.name)}</strong> — ${this.escape(cert.issuer || '')}</div>
                <div class="r-entry-date">${this.escape(cert.year || '')} ${cert.url ? `| ${this.formatLink(cert.url)}` : ''}</div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.achievements && data.achievements.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Achievements &amp; Extracurriculars</h2>
            ${data.achievements.map(ach => `
              <div class="r-entry" style="margin-bottom: 4px;">
                <strong>${this.escape(ach.title)}</strong> ${ach.year ? `(${this.escape(ach.year)})` : ''} ${ach.description ? `: ${this.escape(ach.description)}` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.languages && data.languages.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Languages</h2>
            <p>${data.languages.map(l => `${this.escape(l.language)}${l.proficiency ? ` (${this.escape(l.proficiency)})` : ''}`).join(', ')}</p>
          </section>
        ` : ''}
      </div>
    `;
  },

  // 2. Modern Navy Template
  renderModernNavy(data) {
    const p = data.personal || {};
    return `
      <div class="template-modern-navy">
        <header class="r-header">
          <h1 class="r-name">${this.escape(p.fullName || 'Your Full Name')}</h1>
          ${p.jobTitle ? `<div class="r-headline">${this.escape(p.jobTitle)}</div>` : ''}
          <div class="r-contact">
            ${p.email ? `<span>✉️ ${this.escape(p.email)}</span>` : ''}
            ${p.phone ? `<span>📞 ${this.escape(p.phone)}</span>` : ''}
            ${p.location ? `<span>📍 ${this.escape(p.location)}</span>` : ''}
            ${p.linkedin ? `<span>🔗 ${this.formatLink(p.linkedin)}</span>` : ''}
            ${p.github ? `<span>💻 ${this.formatLink(p.github)}</span>` : ''}
          </div>
        </header>

        ${data.objective ? `
          <section class="r-section">
            <h2 class="r-section-title">Profile Summary</h2>
            <p>${this.escape(data.objective)}</p>
          </section>
        ` : ''}

        ${(data.skills && (data.skills.technical || data.skills.tools || data.skills.soft)) ? `
          <section class="r-section">
            <h2 class="r-section-title">Skills &amp; Expertise</h2>
            <div style="display: flex; flex-direction: column; gap: 4px; font-size: 9.5pt;">
              ${data.skills.technical ? `<div><strong>Technical:</strong> ${this.escape(data.skills.technical)}</div>` : ''}
              ${data.skills.tools ? `<div><strong>Tools:</strong> ${this.escape(data.skills.tools)}</div>` : ''}
              ${data.skills.soft ? `<div><strong>Soft Skills:</strong> ${this.escape(data.skills.soft)}</div>` : ''}
            </div>
          </section>
        ` : ''}

        ${data.education && data.education.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Education</h2>
            ${data.education.map(edu => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(edu.school)}</div>
                  <div class="r-entry-date">${this.escape(edu.year)}</div>
                </div>
                <div class="r-entry-head">
                  <div class="r-entry-sub">${this.escape(edu.degree)}${edu.branch ? ` in ${this.escape(edu.branch)}` : ''}</div>
                  ${edu.score ? `<div class="r-entry-date">Score: <strong>${this.escape(edu.score)}</strong></div>` : ''}
                </div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.projects && data.projects.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Key Projects</h2>
            ${data.projects.map(proj => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(proj.title)}</div>
                  ${proj.link ? `<div class="r-entry-date">${this.formatLink(proj.link)}</div>` : ''}
                </div>
                ${proj.tech ? `<div class="r-entry-sub" style="margin-bottom: 2px;">Tech Stack: ${this.escape(proj.tech)}</div>` : ''}
                ${this.renderBullets(proj.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.internships && data.internships.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Experience &amp; Internships</h2>
            ${data.internships.map(intern => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(intern.role)} — ${this.escape(intern.company)}</div>
                  <div class="r-entry-date">${this.escape(intern.duration || '')} ${intern.location ? `| ${this.escape(intern.location)}` : ''}</div>
                </div>
                ${this.renderBullets(intern.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.certifications && data.certifications.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Certifications</h2>
            ${data.certifications.map(cert => `
              <div class="r-entry-head" style="margin-bottom: 4px;">
                <div><strong>${this.escape(cert.name)}</strong> — ${this.escape(cert.issuer || '')}</div>
                <div class="r-entry-date">${this.escape(cert.year || '')} ${cert.url ? `| ${this.formatLink(cert.url)}` : ''}</div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.achievements && data.achievements.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Achievements</h2>
            <ul>
              ${data.achievements.map(ach => `
                <li><strong>${this.escape(ach.title)}</strong> ${ach.year ? `(${this.escape(ach.year)})` : ''} ${ach.description ? `- ${this.escape(ach.description)}` : ''}</li>
              `).join('')}
            </ul>
          </section>
        ` : ''}

        ${data.languages && data.languages.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Languages</h2>
            <p>${data.languages.map(l => `${this.escape(l.language)}${l.proficiency ? ` (${this.escape(l.proficiency)})` : ''}`).join(' • ')}</p>
          </section>
        ` : ''}
      </div>
    `;
  },

  // 3. Compact Tech Template
  renderCompactTech(data) {
    const p = data.personal || {};
    return `
      <div class="template-compact-tech">
        <header class="r-header">
          <div>
            <h1 class="r-name">${this.escape(p.fullName || 'Your Full Name')}</h1>
            ${p.jobTitle ? `<div class="r-headline">${this.escape(p.jobTitle)}</div>` : ''}
          </div>
          <div class="r-contact">
            ${p.email ? `<div>✉️ ${this.escape(p.email)}</div>` : ''}
            ${p.phone ? `<div>📞 ${this.escape(p.phone)}</div>` : ''}
            ${p.location ? `<div>📍 ${this.escape(p.location)}</div>` : ''}
            ${p.linkedin ? `<div>🔗 ${this.formatLink(p.linkedin)}</div>` : ''}
            ${p.github ? `<div>💻 ${this.formatLink(p.github)}</div>` : ''}
          </div>
        </header>

        ${(data.skills && (data.skills.technical || data.skills.tools || data.skills.soft)) ? `
          <section class="r-section">
            <h2 class="r-section-title">Technical Capabilities</h2>
            <div style="font-size: 9pt; display: flex; flex-direction: column; gap: 3px;">
              ${data.skills.technical ? `<div><strong>Languages &amp; Frameworks:</strong> ${this.escape(data.skills.technical)}</div>` : ''}
              ${data.skills.tools ? `<div><strong>Developer Tools &amp; Cloud:</strong> ${this.escape(data.skills.tools)}</div>` : ''}
              ${data.skills.soft ? `<div><strong>Core Strengths:</strong> ${this.escape(data.skills.soft)}</div>` : ''}
            </div>
          </section>
        ` : ''}

        ${data.projects && data.projects.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Technical Projects</h2>
            ${data.projects.map(proj => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">
                    ${this.escape(proj.title)}
                    ${proj.tech ? `<span class="r-tech-badge">${this.escape(proj.tech)}</span>` : ''}
                  </div>
                  ${proj.link ? `<div class="r-entry-date">${this.formatLink(proj.link)}</div>` : ''}
                </div>
                ${this.renderBullets(proj.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.education && data.education.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Education</h2>
            ${data.education.map(edu => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(edu.school)}</div>
                  <div class="r-entry-date">${this.escape(edu.year)}</div>
                </div>
                <div class="r-entry-head">
                  <div class="r-entry-sub">${this.escape(edu.degree)}${edu.branch ? ` in ${this.escape(edu.branch)}` : ''}</div>
                  ${edu.score ? `<div class="r-entry-date">CGPA: <strong>${this.escape(edu.score)}</strong></div>` : ''}
                </div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.internships && data.internships.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Internships &amp; Experience</h2>
            ${data.internships.map(intern => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(intern.role)} — ${this.escape(intern.company)}</div>
                  <div class="r-entry-date">${this.escape(intern.duration || '')} ${intern.location ? `(${this.escape(intern.location)})` : ''}</div>
                </div>
                ${this.renderBullets(intern.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.certifications && data.certifications.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Certifications</h2>
            ${data.certifications.map(cert => `
              <div class="r-entry-head" style="font-size: 9pt;">
                <div><strong>${this.escape(cert.name)}</strong> — ${this.escape(cert.issuer || '')}</div>
                <div class="r-entry-date">${this.escape(cert.year || '')} ${cert.url ? `| ${this.formatLink(cert.url)}` : ''}</div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.achievements && data.achievements.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Achievements</h2>
            <div style="font-size: 9pt;">
              ${data.achievements.map(ach => `
                <div>• <strong>${this.escape(ach.title)}</strong> ${ach.year ? `(${this.escape(ach.year)})` : ''} ${ach.description ? `: ${this.escape(ach.description)}` : ''}</div>
              `).join('')}
            </div>
          </section>
        ` : ''}
      </div>
    `;
  },

  // 4. Two-Column Corporate Template
  renderTwoColumn(data) {
    const p = data.personal || {};
    return `
      <div class="template-two-column">
        <!-- Sidebar Column -->
        <aside class="r-sidebar">
          <div>
            <h1 class="r-name">${this.escape(p.fullName || 'Your Full Name')}</h1>
            ${p.jobTitle ? `<div class="r-headline">${this.escape(p.jobTitle)}</div>` : ''}
          </div>

          <div class="r-contact">
            <h2 class="r-section-title">Contact</h2>
            ${p.email ? `<div>✉️ ${this.escape(p.email)}</div>` : ''}
            ${p.phone ? `<div>📞 ${this.escape(p.phone)}</div>` : ''}
            ${p.location ? `<div>📍 ${this.escape(p.location)}</div>` : ''}
            ${p.linkedin ? `<div>🔗 ${this.formatLink(p.linkedin)}</div>` : ''}
            ${p.github ? `<div>💻 ${this.formatLink(p.github)}</div>` : ''}
          </div>

          ${(data.skills && (data.skills.technical || data.skills.tools || data.skills.soft)) ? `
            <div>
              <h2 class="r-section-title">Skills</h2>
              ${data.skills.technical ? `<div style="margin-bottom: 6px; font-size: 8.5pt;"><strong>Technical:</strong><br>${this.escape(data.skills.technical)}</div>` : ''}
              ${data.skills.tools ? `<div style="margin-bottom: 6px; font-size: 8.5pt;"><strong>Tools:</strong><br>${this.escape(data.skills.tools)}</div>` : ''}
              ${data.skills.soft ? `<div style="font-size: 8.5pt;"><strong>Strengths:</strong><br>${this.escape(data.skills.soft)}</div>` : ''}
            </div>
          ` : ''}

          ${data.education && data.education.length ? `
            <div>
              <h2 class="r-section-title">Education</h2>
              ${data.education.map(edu => `
                <div class="r-entry">
                  <div class="r-entry-title">${this.escape(edu.school)}</div>
                  <div class="r-entry-sub">${this.escape(edu.degree)}</div>
                  ${edu.score ? `<div class="r-entry-date">CGPA: ${this.escape(edu.score)}</div>` : ''}
                  <div class="r-entry-date">${this.escape(edu.year)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${data.languages && data.languages.length ? `
            <div>
              <h2 class="r-section-title">Languages</h2>
              <div style="font-size: 8.5pt;">
                ${data.languages.map(l => `<div>• ${this.escape(l.language)}${l.proficiency ? ` (${this.escape(l.proficiency)})` : ''}</div>`).join('')}
              </div>
            </div>
          ` : ''}
        </aside>

        <!-- Main Column -->
        <main class="r-main">
          ${data.objective ? `
            <div>
              <h2 class="r-section-title">About Me</h2>
              <p style="font-size: 9.5pt;">${this.escape(data.objective)}</p>
            </div>
          ` : ''}

          ${data.projects && data.projects.length ? `
            <div>
              <h2 class="r-section-title">Projects</h2>
              ${data.projects.map(proj => `
                <div class="r-entry">
                  <div style="display: flex; justify-content: space-between; align-items: baseline;">
                    <div class="r-entry-title">${this.escape(proj.title)}</div>
                    ${proj.link ? `<div class="r-entry-date">${this.formatLink(proj.link)}</div>` : ''}
                  </div>
                  ${proj.tech ? `<div class="r-entry-sub">${this.escape(proj.tech)}</div>` : ''}
                  ${this.renderBullets(proj.bullets)}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${data.internships && data.internships.length ? `
            <div>
              <h2 class="r-section-title">Internships</h2>
              ${data.internships.map(intern => `
                <div class="r-entry">
                  <div style="display: flex; justify-content: space-between; align-items: baseline;">
                    <div class="r-entry-title">${this.escape(intern.role)} — ${this.escape(intern.company)}</div>
                    <div class="r-entry-date">${this.escape(intern.duration || '')}</div>
                  </div>
                  ${this.renderBullets(intern.bullets)}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${data.certifications && data.certifications.length ? `
            <div>
              <h2 class="r-section-title">Certifications</h2>
              ${data.certifications.map(cert => `
                <div style="font-size: 9pt; margin-bottom: 4px;">
                  <strong>${this.escape(cert.name)}</strong> — ${this.escape(cert.issuer || '')} (${this.escape(cert.year || '')})
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${data.achievements && data.achievements.length ? `
            <div>
              <h2 class="r-section-title">Achievements</h2>
              <div style="font-size: 9pt;">
                ${data.achievements.map(ach => `
                  <div style="margin-bottom: 3px;">🏆 <strong>${this.escape(ach.title)}</strong> ${ach.description ? `: ${this.escape(ach.description)}` : ''}</div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </main>
      </div>
    `;
  },

  // 5. Executive Elegant Template
  renderExecutive(data) {
    const p = data.personal || {};
    return `
      <div class="template-executive">
        <header class="r-header">
          <div>
            <h1 class="r-name">${this.escape(p.fullName || 'Your Full Name')}</h1>
            ${p.jobTitle ? `<div class="r-headline">${this.escape(p.jobTitle)}</div>` : ''}
          </div>
          <div class="r-contact">
            ${p.email ? `<div>${this.escape(p.email)}</div>` : ''}
            ${p.phone ? `<div>${this.escape(p.phone)}</div>` : ''}
            ${p.location ? `<div>${this.escape(p.location)}</div>` : ''}
            ${p.linkedin ? `<div>${this.formatLink(p.linkedin)}</div>` : ''}
          </div>
        </header>

        ${data.objective ? `
          <section class="r-section">
            <h2 class="r-section-title">Executive Summary</h2>
            <p>${this.escape(data.objective)}</p>
          </section>
        ` : ''}

        ${data.education && data.education.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Academic Background</h2>
            ${data.education.map(edu => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(edu.school)}</div>
                  <div class="r-entry-date">${this.escape(edu.year)}</div>
                </div>
                <div class="r-entry-head">
                  <div class="r-entry-sub">${this.escape(edu.degree)}${edu.branch ? ` • ${this.escape(edu.branch)}` : ''}</div>
                  ${edu.score ? `<div class="r-entry-date">CGPA / %: <strong>${this.escape(edu.score)}</strong></div>` : ''}
                </div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${(data.skills && (data.skills.technical || data.skills.tools || data.skills.soft)) ? `
          <section class="r-section">
            <h2 class="r-section-title">Core Competencies</h2>
            <div style="font-size: 9.5pt; display: flex; flex-direction: column; gap: 4px;">
              ${data.skills.technical ? `<div><strong>Technical Proficiencies:</strong> ${this.escape(data.skills.technical)}</div>` : ''}
              ${data.skills.tools ? `<div><strong>Software &amp; Tools:</strong> ${this.escape(data.skills.tools)}</div>` : ''}
              ${data.skills.soft ? `<div><strong>Professional Skills:</strong> ${this.escape(data.skills.soft)}</div>` : ''}
            </div>
          </section>
        ` : ''}

        ${data.projects && data.projects.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Project Engagements</h2>
            ${data.projects.map(proj => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(proj.title)}</div>
                  ${proj.link ? `<div class="r-entry-date">${this.formatLink(proj.link)}</div>` : ''}
                </div>
                ${proj.tech ? `<div class="r-entry-sub">${this.escape(proj.tech)}</div>` : ''}
                ${this.renderBullets(proj.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.internships && data.internships.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Internship Experience</h2>
            ${data.internships.map(intern => `
              <div class="r-entry">
                <div class="r-entry-head">
                  <div class="r-entry-title">${this.escape(intern.role)} — ${this.escape(intern.company)}</div>
                  <div class="r-entry-date">${this.escape(intern.duration || '')} ${intern.location ? `| ${this.escape(intern.location)}` : ''}</div>
                </div>
                ${this.renderBullets(intern.bullets)}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.certifications && data.certifications.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Certifications &amp; Credentials</h2>
            ${data.certifications.map(cert => `
              <div class="r-entry-head" style="margin-bottom: 4px; font-size: 9.5pt;">
                <div><strong>${this.escape(cert.name)}</strong> — ${this.escape(cert.issuer || '')}</div>
                <div class="r-entry-date">${this.escape(cert.year || '')} ${cert.url ? `| ${this.formatLink(cert.url)}` : ''}</div>
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.achievements && data.achievements.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Honors &amp; Extracurriculars</h2>
            ${data.achievements.map(ach => `
              <div style="font-size: 9.5pt; margin-bottom: 4px;">
                • <strong>${this.escape(ach.title)}</strong> ${ach.year ? `(${this.escape(ach.year)})` : ''} ${ach.description ? `: ${this.escape(ach.description)}` : ''}
              </div>
            `).join('')}
          </section>
        ` : ''}

        ${data.languages && data.languages.length ? `
          <section class="r-section">
            <h2 class="r-section-title">Languages</h2>
            <p>${data.languages.map(l => `${this.escape(l.language)}${l.proficiency ? ` (${this.escape(l.proficiency)})` : ''}`).join(' • ')}</p>
          </section>
        ` : ''}
      </div>
    `;
  },

  // Main Render Router
  render(templateId, data) {
    switch (templateId) {
      case 'modern-navy':
        return this.renderModernNavy(data);
      case 'compact-tech':
        return this.renderCompactTech(data);
      case 'two-column':
        return this.renderTwoColumn(data);
      case 'executive':
        return this.renderExecutive(data);
      case 'classic-ats':
      default:
        return this.renderClassicATS(data);
    }
  }
};

