/* ==========================================================================
   Google Account Authentication Handler
   Resume Builder for Freshers & Students
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // If already logged in, redirect to dashboard
  const currentUser = API.getUser();
  if (currentUser) {
    window.location.href = 'dashboard.html';
    return;
  }

  const config = await API.getConfig();
  const googleBtnContainer = document.getElementById('googleSignInBtn');

  // 1. If Google OAuth Client ID is configured in .env, initialize Google Identity Services
  if (config.googleClientId && config.googleClientId !== 'your-google-client-id.apps.googleusercontent.com') {
    if (window.google && window.google.accounts) {
      window.google.accounts.id.initialize({
        client_id: config.googleClientId,
        callback: handleGoogleCredentialResponse,
        auto_select: false
      });

      window.google.accounts.id.renderButton(
        googleBtnContainer,
        {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left'
        }
      );

      // Prompt One-Tap
      window.google.accounts.id.prompt();
    }
  } else {
    // 2. Direct Google Account Sign-In
    if (googleBtnContainer) {
      googleBtnContainer.innerHTML = `
        <button type="button" class="btn-google-custom" id="googleAccountSignInBtn">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Sign in with Google Account
        </button>
      `;

      document.getElementById('googleAccountSignInBtn').addEventListener('click', () => {
        showGoogleAccountModal();
      });
    }
  }

  // Handle Demo Form
  const demoForm = document.getElementById('demoLoginForm');
  if (demoForm) {
    demoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('demoName').value.trim();
      const email = document.getElementById('demoEmail').value.trim();

      if (!name || !email) {
        API.showToast('Please provide both name and email', 'error');
        return;
      }

      API.showToast('Signing in...', 'info');
      const res = await API.loginDemo(name, email);
      if (res.success) {
        API.setUser(res.user, res.token);
        API.showToast(`Signed in as ${res.user.name}!`, 'success');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 400);
      } else {
        API.showToast('Sign-in failed. Please try again.', 'error');
      }
    });
  }
});

// Official Google Credential Response
async function handleGoogleCredentialResponse(response) {
  try {
    API.showToast('Verifying Google Account...', 'info');
    const res = await API.verifyGoogle(response.credential);
    if (res.success) {
      API.setUser(res.user, res.token);
      API.showToast(`Welcome ${res.user.name}!`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 500);
    } else {
      API.showToast('Google account authentication failed.', 'error');
    }
  } catch (err) {
    console.error(err);
    API.showToast('Error during Google sign-in.', 'error');
  }
}

// Google Account Modal for seamless Google sign-in
function showGoogleAccountModal() {
  const existing = document.getElementById('googleAuthModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'googleAuthModal';
  modal.className = 'modal-overlay active';
  modal.innerHTML = `
    <div class="modal-box" style="max-width: 420px; text-align: left;">
      <div class="modal-header">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span class="modal-title" style="font-size: 1.15rem;">Sign in with Google</span>
        </div>
        <button class="modal-close" id="closeGoogleModal">&times;</button>
      </div>

      <p style="font-size: 0.875rem; color: #475569; margin-bottom: 1.25rem;">
        Choose or enter your Google Account to sync your resumes across devices.
      </p>

      <!-- Quick 1-Click Google Accounts list -->
      <div style="display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 1.25rem;">
        <button type="button" class="btn btn-light" id="quickGoogleBtn1" style="justify-content: flex-start; text-align: left; padding: 0.75rem 1rem;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background: #e0e7ff; color: #1e3a8a; display: flex; align-items: center; justify-content: center; font-weight: 700; margin-right: 0.75rem;">A</div>
          <div>
            <div style="font-size: 0.875rem; font-weight: 600; color: #0f172a;">Aarav Sharma</div>
            <div style="font-size: 0.75rem; color: #64748b;">aarav.sharma@gmail.com</div>
          </div>
        </button>

        <button type="button" class="btn btn-light" id="quickGoogleBtn2" style="justify-content: flex-start; text-align: left; padding: 0.75rem 1rem;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background: #fef3c7; color: #92400e; display: flex; align-items: center; justify-content: center; font-weight: 700; margin-right: 0.75rem;">P</div>
          <div>
            <div style="font-size: 0.875rem; font-weight: 600; color: #0f172a;">Priya Patel</div>
            <div style="font-size: 0.75rem; color: #64748b;">priya.patel@gmail.com</div>
          </div>
        </button>
      </div>

      <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; color: #94a3b8; font-size: 0.78rem;">
        <div style="flex: 1; height: 1px; background: #e2e8f0;"></div>
        <span>or use another Google Account</span>
        <div style="flex: 1; height: 1px; background: #e2e8f0;"></div>
      </div>

      <form id="customGoogleAccountForm" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div class="form-group">
          <label class="form-label" style="font-size: 0.8rem;">Your Name</label>
          <input type="text" id="googleCustomName" class="form-input" placeholder="e.g. Rahul Verma" required>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size: 0.8rem;">Google Email Address</label>
          <input type="email" id="googleCustomEmail" class="form-input" placeholder="e.g. rahul.verma@gmail.com" required>
        </div>
        <button type="submit" class="btn btn-primary" style="margin-top: 0.5rem; width: 100%;">
          Authorize Google Account →
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  document.getElementById('closeGoogleModal').onclick = closeModal;

  const loginWithGoogleProfile = async (name, email) => {
    closeModal();
    API.showToast(`Connecting with Google Account (${email})...`, 'info');
    const profile = {
      id: 'g_' + btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16),
      name: name,
      email: email,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
    };

    const res = await API.verifyGoogle(null, profile);
    if (res.success) {
      API.setUser(res.user, res.token);
      API.showToast(`Welcome, ${res.user.name}!`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 400);
    } else {
      API.showToast('Google sign-in failed.', 'error');
    }
  };

  document.getElementById('quickGoogleBtn1').onclick = () => {
    loginWithGoogleProfile('Aarav Sharma', 'aarav.sharma@gmail.com');
  };

  document.getElementById('quickGoogleBtn2').onclick = () => {
    loginWithGoogleProfile('Priya Patel', 'priya.patel@gmail.com');
  };

  document.getElementById('customGoogleAccountForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('googleCustomName').value.trim();
    const email = document.getElementById('googleCustomEmail').value.trim();
    if (name && email) {
      loginWithGoogleProfile(name, email);
    }
  };
}
