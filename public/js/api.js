/* ==========================================================================
   API & State Management Client Module
   ========================================================================== */

const API = {
  // Session management
  getUser() {
    try {
      const u = localStorage.getItem('ats_user');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  },

  setUser(user, token) {
    if (user) {
      localStorage.setItem('ats_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ats_user');
    }
    if (token) {
      localStorage.setItem('ats_token', token);
    } else if (token === null) {
      localStorage.removeItem('ats_token');
    }
  },

  getToken() {
    return localStorage.getItem('ats_token') || '';
  },

  logout() {
    localStorage.removeItem('ats_user');
    localStorage.removeItem('ats_token');
    window.location.href = 'auth.html';
  },

  // Server configuration
  async getConfig() {
    try {
      const res = await fetch('/api/config');
      return await res.json();
    } catch (err) {
      console.warn('Could not fetch server config:', err);
      return { isFree: true };
    }
  },

  // Auth methods
  async verifyGoogle(credential, profile) {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential, profile })
    });
    return await res.json();
  },

  async loginDemo(name, email) {
    const res = await fetch('/api/auth/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email })
    });
    return await res.json();
  },

  // Resumes API
  async getResumes() {
    const user = this.getUser();
    const userId = user ? user.id : 'anonymous';
    try {
      const res = await fetch('/api/resumes', {
        headers: { 'x-user-id': userId }
      });
      const data = await res.json();
      return data.resumes || [];
    } catch (e) {
      // Fallback to local storage if offline
      const local = localStorage.getItem('ats_local_resumes');
      return local ? JSON.parse(local) : [];
    }
  },

  async getResume(id) {
    try {
      const res = await fetch(`/api/resumes/${id}`);
      if (res.ok) {
        const data = await res.json();
        return data.resume;
      }
    } catch (e) {
      console.warn('Fetch resume from API failed, checking local storage:', e);
    }
    const local = localStorage.getItem(`ats_resume_${id}`);
    return local ? JSON.parse(local) : null;
  },

  async saveResume(resume) {
    const user = this.getUser();
    const userId = user ? user.id : 'anonymous';

    // Store in local storage immediately for zero data loss
    localStorage.setItem(`ats_resume_${resume.id}`, JSON.stringify(resume));
    
    // Also update local resumes list
    try {
      let localList = JSON.parse(localStorage.getItem('ats_local_resumes') || '[]');
      const idx = localList.findIndex(r => r.id === resume.id);
      if (idx >= 0) {
        localList[idx] = resume;
      } else {
        localList.unshift(resume);
      }
      localStorage.setItem('ats_local_resumes', JSON.stringify(localList));
    } catch (e) {}

    // Persist to server
    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(resume)
      });
      if (res.ok) {
        const data = await res.json();
        return data.resume;
      }
    } catch (e) {
      console.warn('Server save failed, saved locally:', e);
    }
    return resume;
  },

  async deleteResume(id) {
    try {
      await fetch(`/api/resumes/${id}`, { method: 'DELETE' });
    } catch (e) {}
    localStorage.removeItem(`ats_resume_${id}`);
    let localList = JSON.parse(localStorage.getItem('ats_local_resumes') || '[]');
    localList = localList.filter(r => r.id !== id);
    localStorage.setItem('ats_local_resumes', JSON.stringify(localList));
    return true;
  },

  async duplicateResume(id) {
    const user = this.getUser();
    const userId = user ? user.id : 'anonymous';
    try {
      const res = await fetch(`/api/resumes/${id}/duplicate`, {
        method: 'POST',
        headers: { 'x-user-id': userId }
      });
      if (res.ok) {
        const data = await res.json();
        return data.resume;
      }
    } catch (e) {
      console.warn('Backend duplicate failed, cloning locally:', e);
    }
    // Local fallback clone
    const original = await this.getResume(id);
    if (!original) return null;
    const cloned = JSON.parse(JSON.stringify(original));
    cloned.id = 'res_' + Date.now();
    cloned.title = (original.title || 'Resume') + ' (Copy)';
    cloned.isPaid = false;
    cloned.createdAt = new Date().toISOString();
    cloned.updatedAt = new Date().toISOString();
    await this.saveResume(cloned);
    return cloned;
  },

  // Toast Notification
  showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }
};

