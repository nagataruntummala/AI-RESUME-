const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

// Data directory for persistent file storage
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const RESUMES_FILE = path.join(DATA_DIR, 'resumes.json');

const readJson = (file, fallback = {}) => {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err);
  }
  return fallback;
};

const writeJson = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing ${file}:`, err);
  }
};

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Public Client Configuration - 100% Free Service
app.get('/api/config', (req, res) => {
  res.json({
    googleClientId: GOOGLE_CLIENT_ID,
    isFree: true
  });
});

// Authentication endpoints
app.post('/api/auth/google', (req, res) => {
  const { credential, profile } = req.body;
  if (!profile && !credential) {
    return res.status(400).json({ error: 'Missing auth payload' });
  }

  // Parse payload (Google One Tap / GSI or direct profile)
  let user = profile;
  if (!user && credential) {
    try {
      const parts = credential.split('.');
      if (parts.length === 3) {
        const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(Buffer.from(payloadBase64, 'base64').toString('utf8'));
        user = {
          id: decoded.sub,
          name: decoded.name || 'User',
          email: decoded.email || '',
          avatar: decoded.picture || ''
        };
      }
    } catch (e) {
      console.error('Failed to parse Google JWT:', e);
    }
  }

  if (!user || !user.email) {
    return res.status(400).json({ error: 'Invalid Google credential' });
  }

  const sessionToken = 'tok_' + crypto.randomBytes(16).toString('hex');
  return res.json({
    success: true,
    token: sessionToken,
    user: {
      id: user.id || 'usr_' + Date.now(),
      name: user.name,
      email: user.email,
      avatar: user.avatar || ''
    }
  });
});

app.post('/api/auth/demo', (req, res) => {
  const { name, email } = req.body;
  const user = {
    id: 'demo_' + Date.now(),
    name: name || 'Aarav Sharma',
    email: email || 'aarav.sharma@example.edu',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=' + encodeURIComponent(name || 'Aarav')
  };
  const sessionToken = 'tok_demo_' + crypto.randomBytes(16).toString('hex');
  res.json({
    success: true,
    token: sessionToken,
    user
  });
});

// Resume Management Endpoints (All resumes are 100% free)
app.get('/api/resumes', (req, res) => {
  const userId = req.headers['x-user-id'] || 'anonymous';
  const allResumes = readJson(RESUMES_FILE, {});
  const userResumes = Object.values(allResumes).filter(r => r.userId === userId);
  res.json({ resumes: userResumes });
});

app.get('/api/resumes/:id', (req, res) => {
  const allResumes = readJson(RESUMES_FILE, {});
  const resume = allResumes[req.params.id];
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }
  res.json({ resume });
});

app.post('/api/resumes', (req, res) => {
  const userId = req.headers['x-user-id'] || 'anonymous';
  const resumeData = req.body;
  
  if (!resumeData) {
    return res.status(400).json({ error: 'No data provided' });
  }

  const id = resumeData.id || 'res_' + Date.now();
  const allResumes = readJson(RESUMES_FILE, {});

  const updatedResume = {
    ...resumeData,
    id,
    userId,
    isPaid: true, // Always free and clean
    updatedAt: new Date().toISOString(),
    createdAt: allResumes[id] ? allResumes[id].createdAt : new Date().toISOString()
  };

  allResumes[id] = updatedResume;
  writeJson(RESUMES_FILE, allResumes);

  res.json({ success: true, resume: updatedResume });
});

app.delete('/api/resumes/:id', (req, res) => {
  const allResumes = readJson(RESUMES_FILE, {});
  if (allResumes[req.params.id]) {
    delete allResumes[req.params.id];
    writeJson(RESUMES_FILE, allResumes);
    return res.json({ success: true, message: 'Resume deleted' });
  }
  res.status(404).json({ error: 'Resume not found' });
});

app.post('/api/resumes/:id/duplicate', (req, res) => {
  const userId = req.headers['x-user-id'] || 'anonymous';
  const allResumes = readJson(RESUMES_FILE, {});
  const original = allResumes[req.params.id];
  if (!original) {
    return res.status(404).json({ error: 'Resume not found' });
  }

  const newId = 'res_' + Date.now();
  const cloned = JSON.parse(JSON.stringify(original));
  cloned.id = newId;
  cloned.title = (original.title || 'Resume') + ' (Copy)';
  cloned.userId = userId;
  cloned.isPaid = true; // 100% Free
  cloned.createdAt = new Date().toISOString();
  cloned.updatedAt = new Date().toISOString();

  allResumes[newId] = cloned;
  writeJson(RESUMES_FILE, allResumes);

  res.json({ success: true, resume: cloned });
});

// Single page redirect
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Resume Builder (100% Free) running at http://localhost:${PORT}`);
});
