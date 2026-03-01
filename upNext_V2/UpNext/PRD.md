# Product Requirements Document (PRD)
## Placement Prep Starter – 30-Hour Hackathon MVP

**Version:** 2.0 (Finalized)  
**Date:** February 28, 2026  
**Hackathon Duration:** 30 hours (optimized)  
**Tech Stack:** HTML, CSS, JavaScript (Vanilla)  
**Storage:** LocalStorage only  
**Status:** ✅ Ready for Implementation

---

## 1. Executive Summary

**Placement Prep Starter** is a frontend-only web application that helps first-year engineering students build placement readiness through:
- **Structured weekly tasks** (Week 1 only, duplicated for Weeks 2–8)
- **Gamified progress tracking** (Points + Daily Streak)
- **Simple resume builder** (Text form only)
- **Mock leaderboard** (hardcoded 5 users)
- **Zero backend** (all data in LocalStorage)

**Core Value:** Reduce overwhelm with a clear, gamified roadmap that builds consistency.

---

## 2. Scope (30-Hour Optimized)

### ✅ In Scope

**User Flow:**
- Landing page with CTA
- Branch selection (6 options: CSE, EEE, AIML, Civil, ECE, Cybersecurity)
- Dashboard showing:
  - User greeting
  - 3 stats cards (Points, Streak, Progress %)
  - 10 tasks for Week 1 (checkbox completion)
  - Progress bar
  - Navigation buttons
- Resume builder (text inputs only, no preview generation)
- Leaderboard page (hardcoded 5 users)
- All pages with navigation
- Full data persistence in LocalStorage
- Calm design language (soft colors, rounded corners)
- Basic responsive design

**Gamification:**
- Points: +10 per task completed
- Daily Streak: Simple counter (did they complete a task today?)
- Progress: Percentage of tasks completed

---

### ❌ Out of Scope

- Week 2–8 unique content (Week 1 duplicated instead)
- Goal selection
- Level progression system
- Longest streak tracking
- Motivational quotes feature
- Settings/preferences page
- Advanced resume preview or download
- Real leaderboard sync
- Authentication/login
- Backend API
- Mobile app
- Dark mode
- Advanced animations

---

## 3. User Personas & User Story

### Primary User
**Name:** Arav (First-year CSE student)  
**Goal:** Get internship-ready with a clear roadmap  
**Pain:** Doesn't know where to start; needs structure and motivation

### User Story

---

## 4. Pages & Features

**Global UI rule:**
- A clean, consistent top navigation bar is present on every page. It uses plain links and includes the theme toggle. This bar keeps the layout readable and lets users jump around quickly.
- All tables and lists (including leaderboard) use sufficient line-height, contrast, and responsive wrapping so content remains readable on small screens.


### Page 1: Landing Page

**URL:** `/` (root)  
**Purpose:** Welcome screen, entry point

**Elements:**
- Hero title: "🚀 Placement Prep Starter"
- Subtitle: "Get placement-ready in 8 structured weeks"
- Description text (2–3 sentences)
- "Start Your Journey" button → Onboarding
- 3-column feature grid:
  - 📚 Structured Roadmap
  - 🎮 Gamified Progress
  - 📝 Resume Builder

**Design:** Calm, inviting, large CTA button (primary color)

---

### Page 2: Onboarding Page

**URL:** `/onboarding`  
**Purpose:** Collect branch preference

**Elements:**
- Heading: "Select Your Engineering Branch"
- 6 radio button options with descriptions:
  - CSE (Computer Science & Engineering)
  - EEE (Electrical & Electronics Engineering)
  - AIML (Artificial Intelligence & Machine Learning)
  - Civil Engineering
  - ECE (Electronics & Communication)
  - Cybersecurity
- Custom radio button styling
- "Continue to Dashboard" button

**Logic:**
```javascript
function saveBranch() {
  const branch = getSelectedBranch();
  localStorage.setItem('branch', branch);
  localStorage.setItem('userId', generateUserId());
  initializeUserData();
  navigateTo('dashboard');
}
Data Stored:
{
  branch: "CSE",
  userId: "user_1697...",
  createdAt: "2026-02-28"
}
Page 3: Dashboard Page (CORE)
URL: /dashboard
Purpose: Main hub, shows progress and tasks

Components:

Header
User greeting: "Welcome, [Branch] student!"
Branch badge (small, colored)
Stats Section (3 cards)
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│       ⭐        │ │       🔥        │ │       📊        │
│ 0 Points        │ │ 0 Streak        │ │ 0% Progress     │
└─────────────────┘ └─────────────────┘ └─────────────────┘Progress Bar
Visual bar showing: 0/10 tasks completed
Percentage text: "0%"
Task List (Week 1)
Heading: "Week 1: Foundations"
10 tasks displayed as cards:
☐ Learn Git Basics                              +10 pts
☐ Create GitHub Account                         +10 pts
☐ Set up LinkedIn Profile                       +5 pts
[... 7 more tasks]
Navigation Footer
"Build Resume" button
"View Leaderboard" button
"Change Branch" button
Data Flow:
function renderDashboard() {
  displayGreeting(branch);
  displayStats(points, streak, progress);
  renderTaskList(week1Tasks);
}

function completeTask(taskId) {
  markTaskComplete(taskId);
  addPoints(+10);
  updateStreak();
  refreshDisplay();
  saveToLocalStorage();
}
Page 4: Resume Page
URL: /resume
Purpose: Simple resume form (text inputs only)

**Navigation:** The top navigation bar is visible here, offering links to Home, Week Tasks, Leaderboard, Resume, Perks, Chatroom and Settings. This ensures users can quickly switch context without scrolling.

Form Sections:

Personal Information
Full Name (required)
Email Address (required)
Phone Number (optional)
LinkedIn URL (optional)
GitHub URL (optional)
Skills
Skills textarea (required) - comma-separated list
Placeholder: "e.g., Python, C++, Data Structures"
Projects
Projects textarea (optional) - one per line
Placeholder: "e.g., Built a Todo App using React"
Extracurriculars
Competitions/Certifications textarea (optional)
Buttons:

"Save Resume" → saves to localStorage, shows alert
"Back to Dashboard" → navigates back
Logic:
function saveResume() {
  const resume = {
    fullName: document.getElementById('fullName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    linkedin: document.getElementById('linkedin').value,
    skills: document.getElementById('skills').value,
    projects: document.getElementById('projects').value
  };
  
  if (!resume.fullName) {
    alert('Please enter your full name');
    return;
  }
  
  localStorage.setItem('resume', JSON.stringify(resume));
  alert('Resume saved successfully!');
}
Data Stored:
{
  fullName: "Arav Kumar",
  email: "arav@example.com",
  phone: "+91-9876543210",
  linkedin: "linkedin.com/in/arav",
  skills: "Python, C++, Data Structures",
  projects: "Built a Todo App\nDeveloped Chat App"
}

Page 5: Leaderboard Page
URL: /leaderboard
Purpose: Show mock leaderboard (demo data)

**Navigation:** Persistent top navigation allows easy return to any other section.

**Readability:** Table uses generous row spacing, clear headers and adapts to dark/light theme; text size and contrast ensure the leaderboard is legible.

Elements:

Heading: "Leaderboard"
Subtitle: "Top performers this week"
Filter buttons (non-functional in MVP):
"By Points" (default active)
"By Streak"
Table:
Rank │ Name              │ Branch  │ Points │ Streak
──────────────────────────────────────────────────────
 1   │ Priya (CSE)       │ CSE     │  850   │   28🔥
 2   │ Arav Kumar        │ CSE     │  750   │   15🔥
 3   │ Raj Patel         │ EEE     │  620   │   12🔥
 4   │ Sneha Gupta       │ AIML    │  580   │   10🔥
 5   │ Nikhil Singh      │ Civil   │  500   │    8🔥
 Note: "💡 Mock data for demo purposes"
 "Back to Dashboard" button
 Mock Data (Hardcoded):
 
 const mockLeaderboard = [
  { rank: 1, name: 'Priya Sharma', points: 850, streak: 28, branch: 'CSE' },
  { rank: 2, name: 'Arav Kumar', points: 750, streak: 15, branch: 'CSE' },
  { rank: 3, name: 'Raj Patel', points: 620, streak: 12, branch: 'EEE' },
  { rank: 4, name: 'Sneha Gupta', points: 580, streak: 10, branch: 'AIML' },
  { rank: 5, name: 'Nikhil Singh', points: 500, streak: 8, branch: 'Civil' }
];
5. Data Structure & LocalStorage Schema
Main User Data
localStorage.setItem('user', JSON.stringify({
  userId: "user_1697450000000_abc123def456",
  branch: "CSE",
  createdAt: "2026-02-28",
  lastTaskDate: "2026-02-28"
}));

localStorage.setItem('progress', JSON.stringify({
  totalPoints: 0,
  currentStreak: 0,
  completedTasks: [],
  taskCompletionDates: {}
}));

localStorage.setItem('resume', JSON.stringify({
  fullName: "",
  email: "",
  phone: "",
  linkedin: "",
  skills: "",
  projects: ""
}));
Week 1 Tasks (Local to JS)
const week1Tasks = [
  { 
    id: 'task_1', 
    title: 'Learn Git Basics', 
    points: 10,
    category: 'Coding'
  },
  { 
    id: 'task_2', 
    title: 'Create GitHub Account', 
    points: 10,
    category: 'Coding'
  },
  { 
    id: 'task_3', 
    title: 'Set up LinkedIn Profile', 
    points: 5,
    category: 'Resume'
  },
  { 
    id: 'task_4', 
    title: 'Learn Python Variables', 
    points: 10,
    category: 'Coding'
  },
  { 
    id: 'task_5', 
    title: 'Solve 1 Easy LeetCode Problem', 
    points: 15,
    category: 'Coding'
  },
  { 
    id: 'task_6', 
    title: 'Read: Data Structures Intro', 
    points: 10,
    category: 'Fundamentals'
  },
  { 
    id: 'task_7', 
    title: 'Write Your Placement Goals', 
    points: 5,
    category: 'Communication'
  },
  { 
    id: 'task_8', 
    title: 'Record a 1-min Intro Video', 
    points: 5,
    category: 'Communication'
  },
  { 
    id: 'task_9', 
    title: 'Complete First Resume Draft', 
    points: 10,
    category: 'Resume'
  },
  { 
    id: 'task_10', 
    title: 'Join a Coding Community', 
    points: 5,
    category: 'Networking'
  }
];
Week 2–8
Duplicate Week 1 tasks
Change task IDs and titles slightly (e.g., "Week 2: Python Deep Dive")
All logic remains the same
6. Gamification System (Simplified)
Points System
Each task: +10 points (fixed)
Total per week: 95 points (max)
Total for 8 weeks: 760 points (max)
Daily Streak
function updateStreak() {
  const today = new Date().toDateString();
  const lastTaskDate = localStorage.getItem('lastTaskDate');
  
  if (lastTaskDate === today) {
    // Already completed today, don't increment
    return;
  }
  
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  let streak = parseInt(localStorage.getItem('currentStreak')) || 0;
  
  if (lastTaskDate === yesterday) {
    // Consecutive day, increment
    streak += 1;
  } else {
    // Reset streak
    streak = 1;
  }
  
  localStorage.setItem('currentStreak', streak);
  localStorage.setItem('lastTaskDate', today);
}
Progress Percentage
function calculateProgress() {
  const completedTasks = JSON.parse(localStorage.getItem('progress')).completedTasks.length;
  const totalTasks = 10; // Week 1 only
  return Math.round((completedTasks / totalTasks) * 100);
}
7. Design System
Color Palette
Primary (Blue):       #6B8EFF
Primary Hover:        #5A7FFF
Accent (Orange):      #FFB84D
Success (Green):      #52C77C
Text Dark:            #2C3E50
Text Light:           #666666
Text Muted:           #999999
Border:               #E8E8E8
Neutral (Light Gray): #F5F7FA
Background:           #FAFBFC

Typography
Font Family: "Inter" (Google Fonts fallback: system sans-serif)
Headings (H1–H3): Bold (700), 28–48px
Body: Regular (400–600), 14–16px
Labels: 12–13px, semi-bold
Components
Border Radius: 8–12px (soft corners)
Shadows: 0 2px 8px rgba(0,0,0,0.08) (subtle)
Transitions: 0.3s ease (smooth)
Icons: Emoji (no SVG required)
Layout
Max Width: 900px (desktop)
Mobile: Full width with padding
Breakpoints:
Desktop: 900px+
Tablet: 768px–899px
Mobile: <768px
8. File Structure (Single File Architecture)
placement-prep-starter/
├── index.html          (Single HTML file, ~400 lines)
│   ├── Landing Page
│   ├── Onboarding Page
│   ├── Dashboard Page
│   ├── Resume Page
│   └── Leaderboard Page
├── style.css           (All styling, ~600 lines)
├── app.js              (All logic, ~300 lines)
├── README.md           (Setup guide)
└── .gitignore
Why Single File?

No build tools needed
No routing complexity
Easy navigation between pages (DOM show/hide)
LocalStorage handles persistence
Faster to develop in 30 hours
9. Core Logic & Functions
Initialization
function init() {
  const branch = localStorage.getItem('branch');
  if (!branch) {
    navigateTo('landing-page');
  } else {
    renderDashboard();
    navigateTo('dashboard-page');
  }
}
Navigation
function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
}
Branch Selection
function saveBranch() {
  const branch = document.querySelector('input[name="branch"]:checked').value;
  if (!branch) {
    alert('Please select a branch');
    return;
  }
  localStorage.setItem('branch', branch);
  localStorage.setItem('userId', generateUserId());
  localStorage.setItem('progress', JSON.stringify({
    totalPoints: 0,
    currentStreak: 0,
    completedTasks: []
  }));
  navigateTo('dashboard-page');
}
Dashboard Rendering
function renderDashboard() {
  const branch = localStorage.getItem('branch');
  document.getElementById('greeting').textContent = `Welcome, ${branch} student!`;
  
  const progress = JSON.parse(localStorage.getItem('progress')) || { 
    totalPoints: 0, 
    currentStreak: 0, 
    completedTasks: [] 
  };
  
  document.getElementById('points').textContent = progress.totalPoints;
  document.getElementById('streak').textContent = progress.currentStreak;
  
  const completed = progress.completedTasks.length;
  const percent = Math.round((completed / 10) * 100);
  document.getElementById('progress').textContent = percent + '%';
  
  renderTaskList();
}
Task Completion
function completeTask(taskId, isChecked) {
  let progress = JSON.parse(localStorage.getItem('progress'));
  
  if (isChecked && !progress.completedTasks.includes(taskId)) {
    progress.completedTasks.push(taskId);
    progress.totalPoints += 10;
    updateStreak();
  } else if (!isChecked && progress.completedTasks.includes(taskId)) {
    progress.completedTasks = progress.completedTasks.filter(id => id !== taskId);
    progress.totalPoints = Math.max(0, progress.totalPoints - 10);
  }
  
  localStorage.setItem('progress', JSON.stringify(progress));
  renderDashboard();
}
Task Rendering
function renderTaskList() {
  const tasks = getWeek1Tasks();
  const progress = JSON.parse(localStorage.getItem('progress')) || { completedTasks: [] };
  
  const html = tasks.map(task => {
    const isCompleted = progress.completedTasks.includes(task.id);
    return `
      <div class="task-item ${isCompleted ? 'completed' : ''}">
        <input 
          type="checkbox" 
          ${isCompleted ? 'checked' : ''} 
          onchange="completeTask('${task.id}', this.checked)"
        >
        <span class="task-title">${task.title}</span>
        <span class="task-points">+${task.points}</span>
      </div>
    `;
  }).join('');
  
  document.getElementById('task-list').innerHTML = html;
}
Resume Saving
function saveResume() {
  const fullName = document.getElementById('fullName').value;
  if (!fullName.trim()) {
    alert('Please enter your full name');
    return;
  }
  
  const resume = {
    fullName: fullName,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    linkedin: document.getElementById('linkedin').value,
    skills: document.getElementById('skills').value,
    projects: document.getElementById('projects').value
  };
  
  localStorage.setItem('resume', JSON.stringify(resume));
  alert('Resume saved successfully!');
  navigateTo('dashboard-page');
}
Leaderboard Renderingfunction renderLeaderboard() {
  const mockData = [
    { rank: 1, name: 'Priya Sharma', points: 850, streak: 28, branch: 'CSE' },
    { rank: 2, name: 'Arav Kumar', points: 750, streak: 15, branch: 'CSE' },
    { rank: 3, name: 'Raj Patel', points: 620, streak: 12, branch: 'EEE' },
    { rank: 4, name: 'Sneha Gupta', points: 580, streak: 10, branch: 'AIML' },
    { rank: 5, name: 'Nikhil Singh', points: 500, streak: 8, branch: 'Civil' }
  ];
  
  const html = mockData.map(user => `
    <tr>
      <td>${user.rank}</td>
      <td>${user.name}</td>
      <td>${user.branch}</td>
      <td>${user.points}</td>
      <td>${user.streak}🔥</td>
    </tr>
  `).join('');
  
  document.getElementById('leaderboard-body').innerHTML = html;
}10. Implementation Timeline (30 Hours)
Hour 0–2: Setup
 Create index.html with all 5 pages (skeleton)
 Create style.css with global styles
 Create app.js with function stubs
 Test navigation between pages
Hour 2–4: Landing & Onboarding
 Finalize Landing Page design
 Implement Onboarding branch selection
 Add branch selection logic (saveBranch)
 Test branch saving to localStorage
Hour 4–6: Dashboard Layout
 Build Dashboard page layout
 Create stat cards
 Create progress bar
 Create task list HTML structure
 Add CSS styling
Hour 6–9: Dashboard Logic
 Implement renderDashboard()
 Implement completeTask()
 Implement updateStreak()
 Test task completion flow
 Test localStorage persistence
Hour 9–11: Resume & Leaderboard
 Build Resume form page
 Implement saveResume()
 Build Leaderboard page
 Implement renderLeaderboard()
 Add mock data
Hour 11–14: Styling & Polish
 Apply color palette
 Add transitions/animations (subtle)
 Mobile responsiveness
 Fix any layout bugs
 Add final touches
Hour 14–18: Testing & Debug
 Test all user flows
 Test localStorage persistence
 Cross-browser testing
 Mobile device testing
 Fix bugs & edge cases
Hour 18–22: Breaks & Refinement
 Team break (meals, rest)
 Fix remaining issues
 Refine UI based on testing
 Clean up code
Hour 22–25: Demo Prep
 Record demo video (optional)
 Write README
 Test final version
 Prepare presentation
Hour 25–30: Buffer
 Extra polish & improvements
 Contingency for unexpected issues
 Final testing before submission
11. Success Checklist
Core Features
✅ Landing page loads
✅ Branch selection works
✅ Dashboard displays greeting & stats
✅ Tasks render with 10 Week 1 tasks
✅ Task checkboxes toggle completion
✅ Points increment on task completion (+10)
✅ Streak updates daily
✅ Progress percentage calculates (0–100%)
✅ Progress bar fills
✅ Resume form saves data
✅ Leaderboard displays mock users
✅ Navigation between pages works
✅ Data persists on page refresh
Design
✅ Calm color palette applied
✅ No harsh colors or overwhelming layout
✅ Rounded corners on all components
✅ Soft shadows for depth
✅ Typography is readable
✅ Mobile responsive (basic)
✅ All buttons clickable and working
Technical
✅ No console errors
✅ LocalStorage working
✅ All functions called correctly
✅ Code is commented
✅ Single HTML file approach working
✅ Navigation smooth
12. Known Limitations
Only Week 1 tasks (Weeks 2–8 will duplicate)
Mock leaderboard (no real users)
No level progression (too complex for 30 hours)
No longest streak (just current streak)
Resume is text form only (no preview generation)
No resume download (just save to localStorage)
No advanced validation (basic required field checks)
No dark mode (light theme only)
No animations (only CSS transitions)
13. Post-Hackathon Roadmap
If this MVP succeeds:

Week 1–2:

Add Weeks 2–8 with unique tasks per branch
Implement level progression system
Add longest streak tracking
Week 3–4:

Backend integration (Firebase or Node.js)
Real user authentication
Real leaderboard sync
Week 5–6:

Advanced resume templates
Resume download (PDF/TXT)
LinkedIn integration
Month 2:

Mobile app (React Native)
Push notifications
Social features (follow, share)
14. Deployment (Hackathon Submission)
Option 1: GitHub Pages
git init
git add .
git commit -m "Placement Prep Starter MVP"
git push origin main
# Enable GitHub Pages in settings
# URL: https://username.github.io/placement-prep-starter
Option 2: Netlify
# Drag and drop folder to Netlify
# Automatic deployment
Option 3: Live Demo
# Open index.html directly in browser
# No server needed (all client-side)
15. Submission Package
✅ index.html (all pages)
✅ style.css (all styling)
✅ app.js (all logic)
✅ README.md (setup guide)
✅ .gitignore (git ignore)
✅ GitHub repo (public, link provided)
✅ Live demo URL (if deployed)
✅ Demo video link (optional, 1–2 min walkthrough)
Appendix A: Week 1 Task List
Week 1: Foundations

1. Learn Git Basics
   Category: Coding | Points: 10
   Description: Set up Git, learn clone/commit/push

2. Create GitHub Account
   Category: Coding | Points: 10
   Description: Create account, set up profile

3. Set up LinkedIn Profile
   Category: Resume | Points: 5
   Description: Complete profile with photo

4. Learn Python Variables
   Category: Coding | Points: 10
   Description: Variables, data types, operators

5. Solve 1 Easy LeetCode Problem
   Category: Coding | Points: 15
   Description: Complete 1 easy-level algorithm

6. Read: Data Structures Intro
   Category: Fundamentals | Points: 10
   Description: Arrays, Linked Lists, Stacks basics

7. Write Your Placement Goals
   Category: Communication | Points: 5
   Description: Write 100+ words about goals

8. Record a 1-min Intro Video
   Category: Communication | Points: 5
   Description: Record brief intro for LinkedIn

9. Complete First Resume Draft
   Category: Resume | Points: 10
   Description: Draft basic resume

10. Join a Coding Community
   Category: Networking | Points: 5
   Description: Join Discord/GitHub/community
   Appendix B: Color Codes & CSS Variables
   :root {
  --primary: #6B8EFF;
  --primary-hover: #5A7FFF;
  --accent: #FFB84D;
  --success: #52C77C;
  --danger: #FF6B6B;
  --text-dark: #2C3E50;
  --text-light: #666666;
  --text-muted: #999999;
  --border: #E8E8E8;
  --neutral: #F5F7FA;
  --background: #FAFBFC;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}