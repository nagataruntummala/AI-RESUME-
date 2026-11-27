/* ==========================================================================
   Dashboard Controller (Enhanced with Search, Duplicate & Fresher Toolkit)
   ========================================================================== */

let allLoadedResumes = [];
let currentFilter = 'all';
let currentSearchQuery = '';

document.addEventListener('DOMContentLoaded', async () => {
  const user = API.getUser();
  if (!user) {
    // If not logged in, redirect to login page
    window.location.href = 'auth.html';
    return;
  }

  // Display user info
  renderUserInfo(user);

  // Load and display resumes
  await loadDashboardResumes();

  // Bind existing actions
  const createBtn = document.getElementById('createNewResumeBtn');
  if (createBtn) {
    createBtn.addEventListener('click', () => {
      const newId = 'res_' + Date.now();
      window.location.href = `builder.html?id=${newId}`;
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      API.logout();
    });
  }

  // NEW: Search & Filter Toolbar Listeners
  const searchInput = document.getElementById('resumeSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value.toLowerCase().trim();
      renderFilteredResumes();
    });
  }

  const filterPills = document.querySelectorAll('.filter-pill');
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilter = pill.dataset.filter || 'all';
      renderFilteredResumes();
    });
  });
});

function renderUserInfo(user) {
  const avatarEl = document.getElementById('userAvatar');
  const nameEl = document.getElementById('userName');
  const emailEl = document.getElementById('userEmail');

  if (nameEl) nameEl.textContent = user.name || 'Student';
  if (emailEl) emailEl.textContent = user.email || '';
  if (avatarEl) {
    if (user.avatar) {
      avatarEl.innerHTML = `<img src="${user.avatar}" alt="${user.name}" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
      const initials = (user.name || 'S').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      avatarEl.textContent = initials;
    }
  }
}

async function loadDashboardResumes() {
  const totalCountEl = document.getElementById('totalResumesCount');

  allLoadedResumes = await API.getResumes();

  if (totalCountEl) totalCountEl.textContent = allLoadedResumes.length;

  renderFilteredResumes();
}

function renderFilteredResumes() {
  const container = document.getElementById('resumesGridContainer');
  const countText = document.getElementById('filteredCountText');
  if (!container) return;

  let filtered = allLoadedResumes.filter(r => {
    // 1. Template Filter
    if (currentFilter !== 'all' && (r.template || 'classic-ats') !== currentFilter) {
      return false;
    }

    // 2. Search Query
    if (currentSearchQuery) {
      const title = (r.title || '').toLowerCase();
      const role = (r.personal && r.personal.jobTitle ? r.personal.jobTitle : '').toLowerCase();
      const skills = (r.skills && r.skills.technical ? r.skills.technical : '').toLowerCase();
      return title.includes(currentSearchQuery) || role.includes(currentSearchQuery) || skills.includes(currentSearchQuery);
    }
    return true;
  });

  if (countText) {
    countText.textContent = `Showing ${filtered.length} of ${allLoadedResumes.length} resumes`;
  }

  if (allLoadedResumes.length === 0) {
    container.innerHTML = `
      <div class="empty-resumes" style="grid-column: 1 / -1;">
        <div class="empty-resumes-icon">📄</div>
        <h4>No resumes created yet</h4>
        <p>Create your first ATS-friendly fresher resume in under 5 minutes with our clean templates.</p>
        <button class="btn btn-primary" onclick="window.location.href='builder.html'">+ Create My First Resume</button>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-resumes" style="grid-column: 1 / -1; padding: 2.5rem 1rem;">
        <div class="empty-resumes-icon" style="font-size: 2rem;">🔍</div>
        <h4 style="font-size: 1.1rem;">No matching resumes found</h4>
        <p style="font-size: 0.85rem; margin-bottom: 1rem;">Try adjusting your search query or clear filters.</p>
        <button class="btn btn-light btn-sm" onclick="resetFilters()">Reset Search</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(r => {
    const title = r.title || 'Untitled Resume';
    const role = (r.personal && r.personal.jobTitle) || 'Entry Level / Fresher';
    const templateName = formatTemplateName(r.template);
    const dateFormatted = r.updatedAt ? new Date(r.updatedAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) : 'Recent';

    return `
      <div class="resume-card" id="card-${r.id}">
        <div>
          <div class="resume-card-head">
            <div>
              <div class="resume-card-title">${escapeHtml(title)}</div>
              <div class="resume-card-role">${escapeHtml(role)}</div>
            </div>
            <span class="badge badge-success">
              ✓ 100% Free
            </span>
          </div>

          <div class="resume-meta">
            <span>Template: <strong>${templateName}</strong></span>
            <span>Updated: ${dateFormatted}</span>
          </div>
        </div>

        <div class="resume-card-actions">
          <a href="builder.html?id=${r.id}" class="btn btn-primary btn-sm">✏️ Edit</a>
          <button type="button" class="btn btn-light btn-sm" onclick="previewResume('${r.id}')">👁️ Preview</button>
          <button type="button" class="btn-icon-action" title="Duplicate / Copy Resume" onclick="duplicateResumeCard('${r.id}')">📑</button>
          <button type="button" class="btn-icon-danger" title="Delete Resume" onclick="deleteResumeCard('${r.id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function formatTemplateName(id) {
  switch (id) {
    case 'modern-navy': return 'Modern Navy';
    case 'compact-tech': return 'Compact Tech';
    case 'two-column': return 'Two-Column';
    case 'executive': return 'Executive';
    case 'classic-ats':
    default: return 'Classic ATS';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
}

window.previewResume = function(id) {
  window.location.href = `builder.html?id=${id}`;
};

window.duplicateResumeCard = async function(id) {
  API.showToast('Duplicating resume...', 'info');
  const cloned = await API.duplicateResume(id);
  if (cloned) {
    API.showToast(`Duplicated as "${cloned.title}"!`, 'success');
    await loadDashboardResumes();
  } else {
    API.showToast('Failed to duplicate resume', 'error');
  }
};

window.deleteResumeCard = async function(id) {
  if (!confirm('Are you sure you want to delete this resume?')) return;
  await API.deleteResume(id);
  API.showToast('Resume deleted.', 'info');
  await loadDashboardResumes();
};

window.resetFilters = function() {
  const searchInput = document.getElementById('resumeSearchInput');
  if (searchInput) searchInput.value = '';
  currentSearchQuery = '';
  currentFilter = 'all';

  const filterPills = document.querySelectorAll('.filter-pill');
  filterPills.forEach(p => {
    if (p.dataset.filter === 'all') p.classList.add('active');
    else p.classList.remove('active');
  });

  renderFilteredResumes();
};

window.copyKeyword = function(element) {
  const text = element.textContent.trim();
  navigator.clipboard.writeText(text).then(() => {
    API.showToast(`Copied "${text}" to clipboard!`, 'success');
  }).catch(() => {
    API.showToast(`Selected "${text}"`, 'info');
  });
};
