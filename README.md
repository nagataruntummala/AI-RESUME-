# Resume Builder for College Students & Freshers (100% Free)

A fast, simple, and professional ATS-friendly resume builder designed specifically for college students and freshers. Built with pure white backgrounds, deep navy-blue accents (`#0f2b5c`), separate HTML, CSS, and JavaScript architecture. **100% Completely Free with zero paywalls, no watermarks, and instant clean PDF downloads.**

---

## 🚀 Key Features

1. **Clean White & Navy-Blue Design System:**
   - Crisp white backgrounds (`#ffffff`) with high-contrast navy accents (`#0f2b5c`, `#1e3a8a`).
   - Clean, distraction-free typography optimized for ATS parsers and human recruiters.
   - Fully responsive across mobile, tablets, and laptops.

2. **100% Free Forever (No Payment Gateway Required):**
   - No fees, no credit card required, and no hidden subscriptions.
   - Clean, high-resolution PDF download with **zero watermark**.
   - Unlimited resumes and downloads.

3. **Manual & Fresher-Specialized Resume Builder (No AI generation, No course ads):**
   - **Personal Details:** Full name, target role headline, email, phone, location, LinkedIn, GitHub/portfolio.
   - **Career Objective / Summary:** Placement-oriented summary.
   - **Education:** Degree, branch/specialization, college/school, graduation year, CGPA or percentage.
   - **Skills:** Categorized into Technical Skills, Tools & Platforms, and Soft Skills.
   - **Projects:** Academic and personal projects with tech stack, repository/demo links, and bullet points.
   - **Internships & Experience:** Company, role, duration, location, and key contributions.
   - **Certifications:** Credential name, issuer, year, and verification URL.
   - **Achievements & Extracurriculars:** Competitions, hackathons, academic honors.
   - **Languages:** Language and proficiency level.

4. **5 Clean, ATS-Friendly Templates:**
   - **1. Classic ATS:** Traditional single-column layout with highest ATS parseability.
   - **2. Modern Navy:** Modern sans-serif typography with navy accent border highlights.
   - **3. Compact Tech:** High density layout designed for software engineers and tech freshers.
   - **4. Two-Column Corporate:** Clean sidebar for contact and skills, paired with a wide projects and education pane.
   - **5. Executive:** Formal top navy border, elegant spacing, and refined styling for corporate roles.

5. **1-Click Template Switching Without Data Loss:**
   - Change templates at any time from the dropdown; your entered data instantly re-renders in the new template without losing a single character.

6. **Google Account Authentication & Enhanced Student Dashboard:**
   - **Google Account Authentication:** Google Identity Services (`gsi/client`) integration + direct Google account authentication modal.
   - **Resume Search & Filter Bar:** Search resumes instantly by title, job role, or technical skills, and filter by template.
   - **1-Click Resume Duplicate / Clone:** Create copies of your resume tailored for different job profiles (e.g. Frontend vs Backend).
   - **Placement Readiness Checklist:** ATS compliance check widget for freshers.
   - **Strong Action Verbs Toolkit:** 1-click copyable power action verbs (e.g., Developed, Engineered, Optimized) for placement projects.

---

## 📁 Project Structure

```
ai-resume-builder/
├── package.json               # Node.js dependencies (Express, CORS, Dotenv)
├── server.js                  # Backend API: Static hosting, Auth, Resume persistence
├── .env.example               # Environment variables template
├── .env                       # Local configuration
├── data/                      # Local JSON persistence store for resumes
│   └── resumes.json
├── public/                    # Frontend client files (Separate HTML, CSS, JS)
│   ├── index.html             # Homepage: Hero, 5 template showcases, 100% Free, FAQs
│   ├── auth.html              # Sign-In: Google Identity Services & Google Account login
│   ├── dashboard.html         # Enhanced Student Dashboard: Search, Duplicate, Placement Toolkit
│   ├── builder.html           # Split-screen Resume Builder & live real-time A4 preview
│   ├── images/
│   │   └── logo.png           # Brand logo
│   ├── css/
│   │   ├── base.css           # Design tokens: White & navy palette, buttons, cards, toasts, modals
│   │   ├── home.css           # Landing page styles
│   │   ├── auth.css           # Authentication card styles
│   │   ├── dashboard.css      # Dashboard grid, search bar, duplicate actions & toolkit
│   │   ├── builder.css        # Form editor, mobile tabs, A4 preview sheet
│   │   └── templates.css      # 5 ATS templates HTML generation engine & print CSS rules
│   └── js/
│       ├── api.js             # Session state, local caching, backend REST API client
│       ├── auth.js            # Google Account authentication & profile handler
│       ├── dashboard.js       # Dashboard search, filter, duplicate, and toolkit controller
│       ├── builder.js         # Reactive form bindings, dynamic sections, debounced auto-save
│       ├── templates.js       # 5 ATS templates HTML generation engine
│       └── pdf.js             # High-DPI ATS PDF export using html2pdf / print fallback
└── README.md
```

---

## 🛠️ Getting Started

### 1. Installation
```bash
npm install
```

### 2. Running the Application
Start the server:
```bash
npm start
```

Open your browser and navigate to:
**[http://localhost:3000](http://localhost:3000)**
