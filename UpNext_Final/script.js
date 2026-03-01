// simple navigation logic for multi-page prototype

// user management helpers --------------------------------------------------
let currentUser = localStorage.getItem('currentUser') || null;
function setCurrentUser(name){
  currentUser = name;
  localStorage.setItem('currentUser', name);
}
function userKey(key){
  // prefix every key with username if available
  return currentUser ? `${currentUser}_${key}` : key;
}

// wrappers around localStorage that automatically namespace by user
function lsGet(key){ return localStorage.getItem(userKey(key)); }
function lsSet(key,val){ localStorage.setItem(userKey(key), val); }
function lsRemove(key){ localStorage.removeItem(userKey(key)); }

// migrate existing global data into user-specific storage (if any)
function migrateLegacyData(){
  if (!currentUser) return;
  const keys = ['userData','user','progress','completion','points','pointsAwarded','streakData','perkStatus','unlockedUpTo','weekQuizPassed','quizResults'];
  keys.forEach(k=>{
    const legacy = localStorage.getItem(k);
    if (legacy && !lsGet(k)){
      lsSet(k, legacy);
    }
  });
}

// theme (dark/light) helpers ------------------------------------------------
function applyTheme(theme){
  if(theme === 'dark'){
    document.body.classList.add('dark-mode');
    const btn = document.getElementById('theme-toggle'); if(btn) btn.textContent='🌞';
  } else {
    document.body.classList.remove('dark-mode');
    const btn = document.getElementById('theme-toggle'); if(btn) btn.textContent='🌙';
  }
  lsSet('theme', theme);
}
function loadTheme(){
  const t = lsGet('theme') || localStorage.getItem('theme') || 'light';
  applyTheme(t);
}

// motivational quotes for landing page
const motivationalQuotes = [
  "The only way to do great work is to love what you do. - Steve Jobs",
  "Success is not final, failure is not fatal. - Winston Churchill",
  "Believe you can and you're halfway there. - Theodore Roosevelt",
  "Your limitation—it's only your imagination. - Unknown",
  "Great things never come from comfort zones. - Unknown",
  "Dream it. Wish it. Do it.",
  "Success doesn't just find you. You have to go out and get it.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream bigger. Do bigger.",
  "Don't stop when you're tired. Stop when you're done.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Do something today that your future self will thank you for.",
  "Little things make big days.",
  "It's going to be hard, but hard is worth it.",
  "Discipline is choosing between what you want now and what you want most."
];

function displayRandomQuote(){
  const quoteEl = document.getElementById('motivational-quote');
  if (quoteEl) {
    const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    quoteEl.textContent = randomQuote;
  }
}

// landing page start (handles simple name login)
const startBtn = document.getElementById('start-btn');
if (startBtn) {
  startBtn.addEventListener('click', () => {
    // if no current user registered, grab name field
    if (!currentUser) {
      const nameInput = document.getElementById('username');
      const name = nameInput ? nameInput.value.trim() : '';
      if (!name) {
        alert('Please enter your name');
        return;
      }
      setCurrentUser(name);
    }
    // if user has not completed onboarding (no userData stored), send them there
    if (!lsGet('userData')) {
      window.location.href = 'onboarding.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  });
}

// ----- Chatroom data & renderer -----
const defaultChatHistory = [
  { user:'Aarav', text:'Guys, what project are you putting first on your resume?' },
  { user:'Diya', text:'My e-commerce website. React and Firebase.' },
  { user:'Rohan', text:'Nice. I’m adding my data analytics project with Python.' },
  { user:'Ananya', text:'Did you deploy it?' },
  { user:'Rohan', text:'Yeah, on Render. Added the link too.' },
  { user:'Kabir', text:'I’m confused between my Android app and the blockchain mini project.' },
  { user:'Meera', text:'Put the one you can explain confidently in interviews.' },
  { user:'Arjun', text:'True. I removed two small projects and kept only three strong ones.' },
  { user:'Ishita', text:'Are you guys tailoring resumes for each company?' },
  { user:'Dev', text:'Slightly. Just changing keywords based on the job role.' },
  { user:'Priya', text:'One page only, right?' },
  { user:'Kabir', text:'Definitely. We’re still students.' },
  { user:'Aarav', text:'Are you adding CGPA?' },
  { user:'Ananya', text:'I did. It’s above 8, so why not.' },
  { user:'Rohan', text:'I added GitHub and LinkedIn under my name.' },
  { user:'Meera', text:'Same. Recruiters actually check GitHub.' },
  { user:'Arjun', text:'Anyone applying off-campus?' },
  { user:'Ishita', text:'Yeah, started yesterday. Already nervous.' },
  { user:'Dev', text:'Same here. Internship season is stressful.' },
  { user:'Priya', text:'At least we have decent projects now.' },
  { user:'Aarav', text:'Okay, I’m updating my resume tonight.' },
  { user:'Diya', text:'Good luck, send it here for review!' }
];

let chatHistoryData = JSON.parse(localStorage.getItem('chatHistory')) || [];
if(chatHistoryData.length === 0){
  chatHistoryData = defaultChatHistory.slice();
  localStorage.setItem('chatHistory', JSON.stringify(chatHistoryData));
} else {
  // normalize any legacy 'CHAT-AI' user labels to 'MENTOR'
  let changed = false;
  chatHistoryData = chatHistoryData.map(m => {
    if (!m || !m.user) return m;
    const newUser = m.user.replace(/CHAT[-_ ]?AI/i, 'MENTOR');
    if (newUser !== m.user) { changed = true; return Object.assign({}, m, { user: newUser }); }
    return m;
  });
  if (changed) lsSet('chatHistory', JSON.stringify(chatHistoryData));
}

function renderChatHistory(){
  const el = document.getElementById('chat-history');
  if (!el) return;
  const messagesHtml = chatHistoryData.map(m=>{
    const isUser = currentUser && m.user && m.user.includes(currentUser);
    const sideClass = isUser ? 'user' : 'other';
    const avatar = m.user ? m.user.trim().charAt(0).toUpperCase() : '';
    return `
      <div class="chat-message ${sideClass}">
        <div class="avatar">${avatar}</div>
        <div class="bubble">
          <strong>${m.user}</strong>
          <p class="text">${m.text}</p>
        </div>
      </div>
    `;
  }).join('');
  if (!canAccess('chatroom')){
    el.innerHTML = `<div class="locked-notice">Chatroom locked — unlock in <a href="perks.html">Perks</a> (3 pts)</div><div style="margin-top:12px;">${messagesHtml}</div>`;
    return;
  }
  el.innerHTML = messagesHtml;
}

function sendMessage(){
  const input = document.getElementById('chat-input');
  if (!input || !input.value.trim()) return;
  const msg = {user: currentUser || 'User', text: input.value.trim()};
  
  if (!canAccess('chatroom')){
    alert('Chatroom is locked – you cannot send messages until unlocked.');
  } else {
    // Add message directly
    chatHistoryData.push(msg);
    lsSet('chatHistory', JSON.stringify(chatHistoryData));
  }
  
  // Clear input and update views
  input.value = '';
  renderChatHistory();
  const chatHistoryEl = document.getElementById('chat-history');
  if (chatHistoryEl) chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
}

// ----- Week page renderer & navigation -----
function getQueryParam(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

function renderWeekPage(){
  const weekParam = parseInt(getQueryParam('w')||'0',10);
  const unlocked = loadUnlockedUpTo();
  const week = weekParam && weekParam>=1 && weekParam<=roadmapData.length ? weekParam : unlocked;
  const title = document.getElementById('week-title');
  const note = document.getElementById('week-note');
  const tasksEl = document.getElementById('week-tasks');
  if (!tasksEl || !title) return;
  const w = roadmapData[week-1];
  title.textContent = `Week ${week}: ${w.coding}`;

  const weekQuizPassed = JSON.parse(lsGet('weekQuizPassed')||'{}');
  const passed = !!weekQuizPassed[week];
  const isLocked = week > unlocked;
  if (isLocked){
    note.textContent = `Locked — unlock when Week ${week-1} is 100% complete.`;
  } else if (!passed){
    note.textContent = `Pass the mock interview (≥60%) to enable task completion.`;
  } else {
    note.textContent = '';
  }

  const branch = (JSON.parse(lsGet('userData')||'{}').branch) || null;
  const branchTask = branch && w.branch && w.branch[branch] ? w.branch[branch] : Object.values(w.branch)[0];

  const items = [
    { id:`${week}-coding`, label: `Coding: ${w.coding}` },
    { id:`${week}-branch`, label: `Branch: ${branchTask}` },
    { id:`${week}-comm`, label: `Comm: ${w.comm}` }
  ];

  // If mock interviews are gated by perk, disallow taking quiz until purchased
  if (!canAccess('mockInterview')){
    tasksEl.innerHTML = `<div class="locked-notice">Mock interviews & week practice locked — unlock in <a href="perks.html">Perks</a> (4 pts)</div>`;
    return;
  }

  tasksEl.innerHTML = items.map(it=>{
    const done = completion[it.id] || false;
    const disabled = isLocked || !passed;
    return `<div class="task-item ${done? 'completed':''}"><label><input type="checkbox" class="week-checkbox" data-id="${it.id}" ${done? 'checked':''} ${disabled? 'disabled':''} /> <span class="task-title">${it.label}</span></label></div>`;
  }).join('');

  // wire checkboxes
  document.querySelectorAll('.week-checkbox').forEach(cb=>{
    cb.addEventListener('change', ()=>{
      const key = cb.dataset.id;
      const was = completion[key] || false;
      completion[key] = cb.checked;
      saveCompletion();
      if (!was && cb.checked){ awardPointsForTask(key,10); handleDailyStreak(); }
      updateProgressBar();
    });
  });

  // Update progress card (including mock interview as extra unit)
  const completedCount = items.filter(it => completion[it.id]).length;
  const interviewPassed = passed ? 1 : 0;
  const units = items.length + 1; // tasks + interview
  const progressPercent = Math.round(((completedCount + interviewPassed) / units) * 100);
  const potentialPoints = items.length * 10; // tasks points only
  
  const completedEl = document.getElementById('completed-tasks');
  if (completedEl) completedEl.textContent = completedCount;
  
  const pointsEl = document.getElementById('points-earned');
  if (pointsEl) pointsEl.textContent = potentialPoints;
  
  const progressFill = document.getElementById('week-progress-fill');
  if (progressFill) progressFill.style.width = progressPercent + '%';
  
  const percentEl = document.getElementById('progress-percent');
  if (percentEl) percentEl.textContent = progressPercent;
  
  const interviewEl = document.getElementById('interview-status');
  if (interviewEl) {
    interviewEl.textContent = passed ? '✓' : '✗';
    interviewEl.style.color = passed ? '#52C77C' : '#FFB400';
  }
  
  const weekCount = document.getElementById('week-count');
  if (weekCount) weekCount.textContent = `Week ${week} / 8`;

  // prev/next
  const prev = document.getElementById('prev-week');
  const next = document.getElementById('next-week');
  if (prev) prev.onclick = ()=>{ const t = Math.max(1, week-1); window.location.href = `week.html?w=${t}`; };
  if (next) next.onclick = ()=>{ const t = Math.min(roadmapData.length, week+1); window.location.href = `week.html?w=${t}`; };
  const takeQuiz = document.getElementById('take-quiz');
  if (takeQuiz) takeQuiz.onclick = ()=>{ window.location.href = `mock_interview.html?w=${week}`; };
}

// ----- Mock interview basic flow -----
function renderMockInterview(){
  const week = parseInt(getQueryParam('w')||'1',10);
  const area = document.getElementById('quiz-area');
  const title = document.getElementById('quiz-week-title');
  if (!area) return;
  // gated: require mock interview perk
  if (!canAccess('mockInterview')){
    area.innerHTML = `<div class="locked-notice">Mock interviews locked — unlock in <a href="perks.html">Perks</a> (4 pts)</div>`;
    const submit = document.getElementById('submit-quiz'); if (submit) submit.style.display='none';
    return;
  }
  const w = roadmapData[week-1];
  if (title) title.textContent = `Mock Interview - Week ${week}`;

  // build a small question set from week topics
  const questions = [
    { id:`${week}_q1`, q: `What topic relates to: ${w.coding}?`, choices:[w.coding,'Unrelated Topic','Something else'], correct:0 },
    { id:`${week}_q2`, q: `Which is a branch task this week?`, choices:[w.branch.CSE||Object.values(w.branch)[0],'Other','None'], correct:0 },
    { id:`${week}_q3`, q: `What should you do for comm?`, choices:[w.comm,'Ignore','Other'], correct:0 },
    { id:`${week}_q4`, q: `Is completing mock interviews helpful?`, choices:['Yes','No','Maybe'], correct:0 }
  ];

  area.innerHTML = questions.map((qt,i)=>{
    return `<div class="quiz-q"><p><strong>Q${i+1}.</strong> ${qt.q}</p>${qt.choices.map((c,idx)=>`<label style="display:block;margin-left:6px"><input type="radio" name="q${i}" data-correct="${idx===qt.correct}" data-question="${i}" /> ${c}</label>`).join('')}</div>`;
  }).join('');

  // Render progress indicators
  const progressEl = document.getElementById('questions-progress');
  if (progressEl) {
    progressEl.innerHTML = questions.map((_, i) => 
      `<div class="quiz-indicator" data-q="${i}" style="display:flex;align-items:center;gap:8px;margin-bottom:8px;"><div style="width:24px;height:24px;border-radius:50%;border:2px solid #ccc;display:flex;align-items:center;justify-content:center;font-size:0.75em;font-weight:600;color:#666;background:#f5f5f5;"><span>${i+1}</span></div><div style="flex:1;height:4px;background:#e0e0e0;border-radius:2px;"></div></div>`
    ).join('');
  }

  // start time
  lsSet('quizStart', String(Date.now()));

  // Add change listeners to update progress
  function updateProgress(){
    const totalQuestions = 4;
    let answered = 0;
    let correct = 0;
    
    for (let i = 0; i < totalQuestions; i++){
      const chosen = area.querySelector(`input[name=q${i}]:checked`);
      if (chosen) {
        answered++;
        if (chosen.dataset.correct === 'true') correct++;
        
        // Update indicator
        const indicator = progressEl?.querySelector(`[data-q="${i}"]`);
        if (indicator) {
          indicator.classList.remove('answered', 'correct');
          if (chosen.dataset.correct === 'true') {
            indicator.classList.add('correct');
            indicator.style.opacity = '1';
          } else {
            indicator.classList.add('answered');
            indicator.style.opacity = '0.7';
          }
        }
      }
    }
    
    // Update score display
    const scoreEl = document.getElementById('current-score');
    if (scoreEl) scoreEl.textContent = `${correct}/${totalQuestions}`;
    
    // Update progress bar
    const progressPercent = (answered / totalQuestions) * 100;
    const progressFill = document.getElementById('answer-progress-fill');
    if (progressFill) progressFill.style.width = progressPercent + '%';
    
    const percentEl = document.getElementById('percent-answered');
    if (percentEl) percentEl.textContent = Math.round(progressPercent);
  }

  // Attach listeners
  area.querySelectorAll('input[type=radio]').forEach(radio => {
    radio.addEventListener('change', updateProgress);
  });

  const submit = document.getElementById('submit-quiz');
  if (submit) submit.onclick = ()=>{
    const totalQuestions = 4;
    let correct = 0;
    for (let i=0;i<totalQuestions;i++){
      const chosen = area.querySelector(`input[name=q${i}]:checked`);
      if (chosen && chosen.dataset.correct === 'true') correct++;
    }
    const score = Math.round((correct/totalQuestions)*100);
    const start = parseInt(lsGet('quizStart')||'0',10) || Date.now();
    const timeTaken = Date.now() - start; // ms

    // points: base 20 + speed bonus up to 20
    const base = 20;
    const maxTime = 120000; // 2 minutes
    const speedBonus = Math.max(0, Math.round((Math.max(0, maxTime - timeTaken)/maxTime) * 20));
    const totalPoints = base + speedBonus;

    // persist result
    const quizResults = JSON.parse(lsGet('quizResults')||'{}');
    quizResults[week] = { score, timeMs: timeTaken, pointsEarned: totalPoints, date: new Date().toISOString() };
    lsSet('quizResults', JSON.stringify(quizResults));

    // award points once per week attempt (regardless of score)
    const pa = loadPointsAwarded();
    if (!pa[`quiz_${week}`]){
      const current = loadPoints(); savePoints(current + totalPoints);
      pa[`quiz_${week}`] = true; savePointsAwarded(pa);
      updatePointsDisplay();
    }

    // mark passed (40% or higher)
    const passed = score >= 40;
    const wPassed = JSON.parse(lsGet('weekQuizPassed')||'{}');
    wPassed[week] = passed;
    lsSet('weekQuizPassed', JSON.stringify(wPassed));
    recomputeUnlockedUpTo();
    updateProgressBar();

    const resultText = passed ? `✓ PASS!` : `✗ FAIL`;
    alert(`${resultText}\nScore: ${score}%\nTime: ${Math.round(timeTaken/1000)}s\nPoints Earned: ${totalPoints}`);
    // return to week view
    window.location.href = `week.html?w=${week}`;
  };
}

// initialize renderers on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  // migrate any legacy data first
  migrateLegacyData();
  // theme handling
  loadTheme();
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', ()=>{
      const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
      applyTheme(newTheme);
    });
  }

  renderChatHistory();
  // chatroom send message listeners
  const sendBtn = document.getElementById('send-btn');
  const chatInput = document.getElementById('chat-input');
  if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
  }
  if (chatInput) {
    chatInput.addEventListener('keypress', (e)=>{
      if (e.key === 'Enter') sendMessage();
    });
  }

  // add body class for page-specific theming and highlight current nav link
  const pageName = window.location.pathname.split('/').pop().replace('.html','') || 'index';
  document.body.classList.add('page-'+pageName);
  document.querySelectorAll('.top-nav a').forEach(a=>{
    const href = a.getAttribute('href');
    if (href && href.includes(pageName)) a.classList.add('active');
  });
  // prefill login name if returning
  if (window.location.pathname.endsWith('onboarding.html')){
    const welcome = document.getElementById('welcome-name');
    if (welcome && currentUser) welcome.textContent = `Hi ${currentUser}, let's get started!`;
  }
  // any page with a quote container should show a random quote
  const quoteEl = document.getElementById('motivational-quote');
  if (quoteEl) displayRandomQuote();

  if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) {
    const nameInput = document.getElementById('username');
    const hint = document.getElementById('username-hint');
    if (nameInput && currentUser) {
      nameInput.value = currentUser;
      if (hint) hint.textContent = `Continuing as ${currentUser}. You can change this.`;
    }
    updateProgressBar();
  }
  // settings page controls
  const resetBtn = document.getElementById('reset-progress');
  if (resetBtn) {
    resetBtn.addEventListener('click', ()=>{
      if (!currentUser) return;
      const ok = confirm('⚠️ This will erase your progress and lock all weeks. Continue?');
      if (!ok) return;
      Object.keys(localStorage).forEach(k=>{
        if (k.startsWith(currentUser + '_')) localStorage.removeItem(k);
      });
      window.location.reload();
    });
  }
  const clearBtn = document.getElementById('clear-data');
  const userDisplay = document.getElementById('current-user-display');
  if (userDisplay && currentUser) userDisplay.innerHTML = `<p style=\"margin:0;font-size:0.85em;color:#666;text-transform:uppercase;letter-spacing:0.5px;\">Current User</p><p style=\"margin:6px 0 0 0;font-weight:700;font-size:1.3em;color:var(--accent);\">${currentUser}</p>`;

  if (clearBtn) {
    clearBtn.addEventListener('click', ()=>{
      const ok = confirm('⚠️ This will clear ALL data including other users. Proceed?');
      if (!ok) return;
      localStorage.clear();
      window.location.reload();
    });
  }
  const switchBtn = document.getElementById('switch-user');
  if (switchBtn) {
    switchBtn.addEventListener('click', ()=>{
      localStorage.removeItem('currentUser');
      currentUser = null;
      window.location.href = 'index.html';
    });
  }

  if (window.location.pathname.endsWith('week.html')) renderWeekPage();
  if (window.location.pathname.endsWith('mock_interview.html')) renderMockInterview();
  if (window.location.pathname.endsWith('perks.html')) { renderPerksPage(); updatePointsDisplay(); }
  if (window.location.pathname.endsWith('certificate.html')) renderCertificatePage();
  if (window.location.pathname.endsWith('resume.html')) renderResumePreviewUI();
  if (window.location.pathname.endsWith('dashboard.html')) { updatePointsDisplay(); updateStreakDisplay(loadStreakData().streak); }
});

// ----- Perks / shop system -----
const defaultPerks = {
  resumePreview: { key:'resumePreview', name:'Resume Preview', cost:1, tier:'early' },
  resumeExport: { key:'resumeExport', name:'Resume Export', cost:3, tier:'mid' },
  chatroom: { key:'chatroom', name:'Chatroom', cost:3, tier:'mid' },
  mockInterview: { key:'mockInterview', name:'Mock Interview', cost:4, tier:'mid' },
  templates: { key:'templates', name:'Resume Templates', cost:4, tier:'premium' },
  shield: { key:'shield', name:'Consistency Shield', cost:2, tier:'utility' },
  certificate: { key:'certificate', name:'Placement Certificate', cost:8, tier:'elite' }
};

function loadPerkStatus(){
  return JSON.parse(lsGet('perkStatus')||'{}');
}
function savePerkStatus(s){ lsSet('perkStatus', JSON.stringify(s)); }

function canAccess(feature){
  // features that don't require purchase
  const free = ['onboarding','home','dashboard'];
  if (free.includes(feature)) return true;
  const perf = loadPerkStatus();
  return !!perf[feature];
}

function buyPerk(key){
  const p = Object.values(defaultPerks).find(x=>x.key===key);
  if (!p) return alert('Unknown perk');
  const pts = loadPoints();
  if (pts < p.cost) return alert(`Not enough points. Need ${p.cost} pts.`);
  // deduct
  savePoints(pts - p.cost);
  const s = loadPerkStatus();
  if (key === 'shield'){
    s.shieldCount = (s.shieldCount||0) + 1;
  } else {
    s[key]=true;
  }
  savePerkStatus(s);
  alert(`${p.name} unlocked!`);
  updatePointsDisplay();
  recomputeUnlockedUpTo();
  // re-render current page UI if relevant
  if (window.location.pathname.endsWith('perks.html')) renderPerksPage();
  // unlock UI on other pages
  if (window.location.pathname.endsWith('chatroom.html')) renderChatHistory();
  if (window.location.pathname.endsWith('week.html')) renderWeekPage();
  if (window.location.pathname.endsWith('mock_interview.html')) renderMockInterview();
  if (window.location.pathname.endsWith('resume.html')) renderResumePreviewUI();
}

function renderPerksPage(){
  const container = document.getElementById('perks-list');
  const ptsEl = document.getElementById('points');
  if (ptsEl) updatePointsDisplay();
  if (!container) return;
  const s = loadPerkStatus();
  container.innerHTML = Object.values(defaultPerks).map(p=>{
    if (p.key === 'shield'){
      const count = s.shieldCount || 0;
      return `<div class="perk-item ${count? 'owned':''}"><strong>${p.name}</strong> <span class="perk-cost">${p.cost} pts</span><div>${count? `<em>${count} available</em>` : `<button onclick="buyPerk('${p.key}')">Buy</button>`}</div></div>`;
    }
    const owned = !!s[p.key];
    return `<div class="perk-item ${owned? 'owned':''}"><strong>${p.name}</strong> <span class="perk-cost">${p.cost} pts</span><div>${owned? '<em>Unlocked</em>' : `<button onclick="buyPerk('${p.key}')">Buy</button>`}</div></div>`;
  }).join('');
}

// ----- Resume gating helper -----
function renderResumePreviewUI(){
  const el = document.getElementById('resume-preview');
  if (!el) return;
  if (!canAccess('resumePreview')){
    el.innerHTML = `<div class="locked-notice">Resume Preview locked — unlock in <a href="perks.html">Perks</a> (1 pt)</div>`;
    // hide export/generate buttons if present
    const gen = document.getElementById('generate-resume'); if (gen) gen.style.display='none';
    const pdfb = document.getElementById('download-pdf'); if (pdfb) pdfb.style.display='none';
    const docb = document.getElementById('download-docx'); if (docb) docb.style.display='none';
    return;
  }
  // otherwise build resume (reuse existing builder if present)
  try{ const html = buildResumeHTML ? buildResumeHTML() : '<div>Resume preview enabled.</div>'; el.innerHTML = html; }catch(e){ el.innerHTML = '<div>Resume preview enabled.</div>'; }
}

// expose buyPerk to global scope for buttons
window.buyPerk = buyPerk;



// ----- Certificate generation -----
function renderCertificatePage(){
  const el = document.getElementById('certificate-root');
  if (!el) return;
  if (!canAccess('certificate')){
    el.innerHTML = `<div class="locked-notice">Certificate locked — unlock in <a href="perks.html">Perks</a> (8 pts)</div>`;
    const btn = document.getElementById('download-certificate'); if (btn) btn.style.display='none';
    return;
  }
  const user = JSON.parse(lsGet('userData')||'{}');
  const name = user.name || 'Student';
  el.innerHTML = `<div class="certificate"><h1>upNext Placement Certificate</h1><p>Awarded to <strong>${name}</strong></p><p>For Completing Structured Career Growth Path</p></div>`;
}

function downloadCertificatePDF(){
  const el = document.getElementById('certificate-root');
  if (!el) return alert('Nothing to download');
  if (!canAccess('certificate')) return alert('Certificate locked');
  // use html2pdf if present
  if (window.html2pdf){ html2pdf().from(el).save('upNext_Certificate.pdf'); return; }
  // fallback: print
  window.print();
}

window.downloadCertificatePDF = downloadCertificatePDF;


// onboarding continue
const branchContinue = document.getElementById('branch-continue');
if (branchContinue) {
  branchContinue.addEventListener('click', (e) => {
    e.preventDefault();
    const form = document.getElementById('onboarding-form');
    if (!form) return;

    // selected branch
    const branchInput = form.querySelector('input[name="branch"]:checked');
    if (!branchInput) {
      alert('Please select your branch.');
      return;
    }
    const branch = branchInput.value;

    // selected goals
    const goalInputs = Array.from(form.querySelectorAll('input[name="goal"]:checked'));
    if (goalInputs.length === 0) {
      alert('Please select at least one goal.');
      return;
    }
    const goals = goalInputs.map(i => i.value);

    // persist in localStorage (both `userData` and PRD `user`/`progress` schema)
    const createdAt = new Date().toISOString();
    const data = { branch, goals, startDate: createdAt };
    lsSet('userData', JSON.stringify(data));

    // PRD schema: user object
    const userObj = { userId: generateUserId(), name: currentUser || '', branch, createdAt, lastTaskDate: null };
    lsSet('user', JSON.stringify(userObj));

    // initialize completion with Week 1 and Week 2 tasks marked as done
    const defaultCompletion = {
      '1-coding': true,
      '1-branch': true,
      '1-comm': true,
      '2-coding': true,
      '2-branch': true,
      '2-comm': true
    };
    lsSet('completion', JSON.stringify(defaultCompletion));

    // initialize weekQuizPassed with Week 1 and Week 2 marked as passed
    const defaultQuizPassed = {
      1: true,
      2: true
    };
    lsSet('weekQuizPassed', JSON.stringify(defaultQuizPassed));

    // initialize progress object per PRD
    const prog = {
      totalPoints: loadPoints(),
      currentStreak: (JSON.parse(lsGet('streakData')||'{}').streak) || 0,
      completedTasks: ['1-coding', '1-branch', '1-comm', '2-coding', '2-branch', '2-comm'],
      taskCompletionDates: {}
    };
    lsSet('progress', JSON.stringify(prog));

    // redirect
    window.location.href = 'dashboard.html';
  });
}

function generateUserId(){
  return 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2,8);
}

// resume save
const saveResumeBtn = document.getElementById('save-resume');
if (saveResumeBtn) {
  saveResumeBtn.addEventListener('click', () => {
    // placeholder behaviour
    alert('resume saved (placeholder)');
    window.location.href = 'dashboard.html';
  });
}

// static 8-week roadmap dataset
const roadmapData = [
  { week:1, coding:'Learn Git Basics', branch:{CSE:'Intro to C++', EEE:'Ohm\'s Law', AIML:'Python intro', Civil:'Statics', ECE:'Signals', Cybersecurity:'Basic Networking'}, comm:'Write your weekly goals' },
  { week:2, coding:'Variables & Data Types', branch:{CSE:'Arrays', EEE:'Circuit analysis', AIML:'Linear regression', Civil:'Materials', ECE:'Analog circuits', Cybersecurity:'Encryption basics'}, comm:'Record a 1-min intro video' },
  { week:3, coding:'Control Structures', branch:{CSE:'Functions', EEE:'Magnetism', AIML:'Decision trees', Civil:'Surveying', ECE:'Digital logic', Cybersecurity:'Security tools'}, comm:'Join a coding community' },
  { week:4, coding:'Data Structures overview', branch:{CSE:'Linked Lists', EEE:'AC/DC theory', AIML:'Clustering', Civil:'Fluid mechanics', ECE:'Microcontrollers', Cybersecurity:'Network scanning'}, comm:'Update LinkedIn profile' },
  { week:5, coding:'Basic Algorithms', branch:{CSE:'Sorting', EEE:'Power systems', AIML:'Model evaluation', Civil:'Geotech', ECE:'Communication systems', Cybersecurity:'Vulnerability assessment'}, comm:'Write a reflection' },
  { week:6, coding:'Debugging skills', branch:{CSE:'Pointers', EEE:'Control systems', AIML:'Deep learning intro', Civil:'Structural design', ECE:'RF basics', Cybersecurity:'Ethical hacking intro'}, comm:'Practice a short presentation' },
  { week:7, coding:'Version control practice', branch:{CSE:'Git workflows', EEE:'Renewable energy', AIML:'NLP basics', Civil:'Construction management', ECE:'Embedded systems', Cybersecurity:'Firewalls'}, comm:'Reach out to a mentor' },
  { week:8, coding:'Mini project planning', branch:{CSE:'Build a calculator', EEE:'Build a circuit', AIML:'Train a simple model', Civil:'Draft a site plan', ECE:'Design a PCB', Cybersecurity:'Simulate an attack'}, comm:'Finalize resume draft' }
];

// completion tracking
let completion = JSON.parse(lsGet('completion')) || {}; 
function saveCompletion(){
  lsSet('completion', JSON.stringify(completion));
  // update PRD-style progress
  try{
    const prog = JSON.parse(lsGet('progress')||'{}');
    prog.completedTasks = Object.keys(completion).filter(k=>completion[k]);
    prog.taskCompletionDates = prog.taskCompletionDates || {};
    // set any new completion dates to today when newly completed
    const today = new Date().toISOString();
    prog.completedTasks.forEach(k=>{ if (!prog.taskCompletionDates[k]) prog.taskCompletionDates[k]=today; });
    prog.totalPoints = loadPoints();
    lsSet('progress', JSON.stringify(prog));
  }catch(e){ /* ignore */ }
}
function updateProgressBar(){
  const total = roadmapData.length * 3;
  const done = Object.values(completion).filter(v=>v).length;
  const pct = total ? Math.round((done/total)*100) : 0;
  const fill = document.getElementById('overall-progress-fill');
  const text = document.getElementById('overall-progress-text');
  if(fill) fill.style.width = pct + '%';
  if(text) text.textContent = pct + '% completed';
  function updateProgressBar(){
  // count tasks and mock interview passes as units
  const taskTotal = roadmapData.length * 3;
  const taskDone = Object.values(completion).filter(v=>v).length;
  const quizPassed = JSON.parse(lsGet('weekQuizPassed')||'{}');
  const passedCount = Object.values(quizPassed).filter(v=>v).length;
  const total = taskTotal + roadmapData.length; // add one per week for interview
  const done = taskDone + passedCount;
  const pct = total ? Math.round((done/total)*100) : 0;
  const fill = document.getElementById('overall-progress-fill');
  const text = document.getElementById('overall-progress-text');
  if(fill) fill.style.width = pct + '%';
  if(text) text.textContent = pct + '% completed';
  const statProgress = document.getElementById('progress');
  if (statProgress) statProgress.textContent = pct + '%';
  // also update landing placement-ready message if present
  const readyEl = document.getElementById('placement-ready');
  if (readyEl) readyEl.textContent = `You are ${pct}% Placement-ready!`;
}
}
function initRoadmapListeners(){
  document.querySelectorAll('.roadmap-checkbox').forEach(cb=>{
    const key = cb.dataset.id;
    cb.checked = completion[key] || false;
    // don't attach handlers to disabled (locked) checkboxes
    if (cb.disabled) return;
    cb.addEventListener('change', ()=>{
      const wasChecked = completion[key] || false;
      completion[key] = cb.checked;
      saveCompletion();
      // recompute unlocking before updating progress display
      recomputeUnlockedUpTo();
      updateProgressBar();
      // only consider an act of "completion" when box goes from false->true
      if (!wasChecked && cb.checked) {
        handleDailyStreak();
        // award points once per task (do not award again on uncheck/recheck)
        awardPointsForTask(key, 10);
      }
    });
  });
}



// ----- Week unlocking helpers -----
function loadUnlockedUpTo(){
  return parseInt(lsGet('unlockedUpTo') || '1', 10) || 1;
}
function saveUnlockedUpTo(n){
  lsSet('unlockedUpTo', String(n));
}

// returns how many points are required to unlock a given week (week1 unlocked by default)
function pointsRequiredForWeek(week){
  // each week has 3 tasks worth 10 points each; require completion of previous weeks
  return (week - 1) * 30;
}

function recomputeUnlockedUpTo(){
  let up = 1;
  const wPassed = JSON.parse(lsGet('weekQuizPassed')||'{}');
  // walk through weeks and unlock next week if all 3 tasks completed AND previous week's mock interview passed
  for (let i = 1; i < roadmapData.length; i++){
    const week = i; // 1-based
    const keys = [`${week}-coding`, `${week}-branch`, `${week}-comm`];
    const done = keys.filter(k=>completion[k]).length;
    const pct = Math.round((done / keys.length) * 100);
    // when a week is 100% done AND previous week's interview was passed, unlock the next one
    const prevWeekPassed = week === 1 || wPassed[week - 1];
    if (pct === 100 && prevWeekPassed && up < week + 1) {
      up = week + 1;
    }
  }
  up = Math.max(1, Math.min(up, roadmapData.length));
  saveUnlockedUpTo(up);
  updateLockUI();
}


function updateLockUI(){
  const up = loadUnlockedUpTo();
  document.querySelectorAll('.roadmap-card').forEach(card=>{
    const w = parseInt(card.dataset.week, 10);
    const isLocked = w > up;
    if (isLocked){
      card.classList.add('locked');
      card.querySelectorAll('.roadmap-checkbox').forEach(cb=> cb.disabled = true);
      const note = card.querySelector('.locked-note');
      if (note) { note.style.display = 'block'; note.textContent = `Locked — unlock when Week ${w-1} is 100% complete.`; }
    } else {
      card.classList.remove('locked');
      card.querySelectorAll('.roadmap-checkbox').forEach(cb=> cb.disabled = false);
      const note = card.querySelector('.locked-note');
      if (note) note.style.display = 'none';
    }
  });
}

// ----- Points & Level system (frontend-only) -----
function loadPoints(){
  return parseInt(lsGet('points') || '0', 10) || 0;
}
function savePoints(v){
  lsSet('points', String(v));
}
// track which task IDs have already awarded points (persisted)
function loadPointsAwarded(){
  return JSON.parse(lsGet('pointsAwarded') || '{}');
}
function savePointsAwarded(m){
  lsSet('pointsAwarded', JSON.stringify(m));
}
function awardPointsForTask(taskId, amount){
  const awarded = loadPointsAwarded();
  if (awarded[taskId]) return; // already awarded once for this task
  const current = loadPoints();
  const next = current + (amount||10);
  savePoints(next);
  awarded[taskId] = true;
  savePointsAwarded(awarded);
  updatePointsDisplay();
  // recompute unlocked weeks in case new points open something
  recomputeUnlockedUpTo();
  // mirror into PRD progress.totalPoints
  try{
    const prog = JSON.parse(lsGet('progress')||'{}');
    prog.totalPoints = next;
    lsSet('progress', JSON.stringify(prog));
  }catch(e){}
}
function computeLevel(points){
  // every 100 points = level up; start at level 1
  return Math.floor(points / 100) + 1;
}
function updatePointsDisplay(){
  const pts = loadPoints();
  const lvl = computeLevel(pts);
  const el = document.getElementById('points');
  const lv = document.getElementById('level');
  if (el) el.textContent = pts;
  if (lv) lv.textContent = 'Level ' + lvl;
}


// ----- Daily streak helpers -----
function getTodayString(){
  return new Date().toDateString();
}
function getYesterdayString(){
  return new Date(Date.now() - 86400000).toDateString();
}

function loadStreakData(){
  const s = JSON.parse(lsGet('streakData') || '{}');
  return {
    lastDate: s.lastDate || null,
    streak: parseInt(s.streak) || 0
  };
}

function saveStreakData(lastDate, streak){
  lsSet('streakData', JSON.stringify({ lastDate, streak }));
}

function handleDailyStreak(){
  const today = getTodayString();
  const yesterday = getYesterdayString();
  const data = loadStreakData();

  // If already recorded today, do nothing
  if (data.lastDate === today) return;

  let newStreak = 1;

  if (data.lastDate === yesterday) {
    newStreak = data.streak + 1; // consecutive day
  } else {
    // skipped day(s): check for a shield to preserve streak
    const perks = loadPerkStatus();
    if ((perks.shieldCount || 0) > 0 && data.streak && data.streak > 0) {
      // consume one shield and preserve streak
      perks.shieldCount = Math.max(0, (perks.shieldCount||0) - 1);
      savePerkStatus(perks);
      newStreak = data.streak; // preserve
      alert('Consistency Shield used: your streak was preserved!');
    } else {
      // reset then count today as first
      newStreak = 1;
    }
  }

  // persist and update UI
  saveStreakData(today, newStreak);
  updateStreakDisplay(newStreak);
  // update PRD progress and user lastTaskDate
  try{
    const prog = JSON.parse(lsGet('progress')||'{}');
    prog.currentStreak = newStreak;
    lsSet('progress', JSON.stringify(prog));
  }catch(e){}
  try{
    const user = JSON.parse(lsGet('user')||'{}');
    user.lastTaskDate = new Date().toISOString();
    lsSet('user', JSON.stringify(user));
  }catch(e){}
}

function updateStreakDisplay(value){
  const el = document.getElementById('streak');
  if (el) el.textContent = value;
}

// initialize streak display on dashboard
function initStreakOnLoad(){
  const data = loadStreakData();
  updateStreakDisplay(data.streak || 0);
}


// when dashboard loads, fill greeting and roadmap
if (window.location.pathname.endsWith('dashboard.html')) {
  const greeting = document.getElementById('greeting');
  const branchBadge = document.getElementById('branch-badge');
  const stored = lsGet('userData');
  let userBranch = null;
  if (stored) {
    const ud = JSON.parse(stored);
    userBranch = ud.branch;
    const nameToShow = ud.name || currentUser || 'Student';
    if (greeting) greeting.textContent = `Welcome, ${nameToShow}!`;
    if (branchBadge) branchBadge.textContent = ud.branch;
  } else {
    if (greeting) greeting.textContent = currentUser ? `Welcome, ${currentUser}!` : 'Welcome, student!';
  }

  // render roadmap
  const roadmapContainer = document.getElementById('roadmap-cards');
  if (roadmapContainer) {
    // recompute unlocked based on current points
    recomputeUnlockedUpTo();
    // determine currently unlocked week (frontend-only, persisted)
    const unlockedUpTo = parseInt(lsGet('unlockedUpTo') || '1', 10) || 1;

    // render all roadmap cards and mark locked weeks
    roadmapContainer.innerHTML = roadmapData.map(w=>{
      const branchTask = userBranch && w.branch[userBranch] ? w.branch[userBranch] : 'Branch-specific topic';
      const locked = w.week > unlockedUpTo;
      return `<div class="roadmap-card ${locked ? 'locked' : ''}" data-week="${w.week}">
        <h4>Week ${w.week}</h4>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-coding" /> <strong>Coding:</strong> ${w.coding}</label></div>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-branch" /> <strong>Branch:</strong> ${branchTask}</label></div>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-comm" /> <strong>Comm:</strong> ${w.comm}</label></div>
        <div class="locked-note">${locked ? `Locked — unlock when Week ${w.week - 1} is 100% complete.` : ''}</div>
      </div>`;
    }).join('');
    // apply lock styling based on updated unlockedUpTo value
    updateLockUI();
    
    // also mirror Week 1 tasks into the quick task-list so checking either UI updates the same progress
    const taskList = document.getElementById('task-list');
    if (taskList) {
      const w = roadmapData[0];
      const branchTask = userBranch && w.branch[userBranch] ? w.branch[userBranch] : 'Branch-specific topic';
      taskList.innerHTML = `
        <div class="task-item"><label><input type="checkbox" class="roadmap-checkbox" data-id="1-coding" /> <span class="task-title">${w.coding}</span><span class="task-points">+10</span></label></div>
        <div class="task-item"><label><input type="checkbox" class="roadmap-checkbox" data-id="1-branch" /> <span class="task-title">${branchTask}</span><span class="task-points">+12</span></label></div>
        <div class="task-item"><label><input type="checkbox" class="roadmap-checkbox" data-id="1-comm" /> <span class="task-title">${w.comm}</span><span class="task-points">+8</span></label></div>
      `;
    }

    // after injecting both roadmap and task-list, initialize listeners and progress
    initRoadmapListeners();
    updateProgressBar();
  }
  
  // initialize streak display
  initStreakOnLoad();
  // initialize points display
  updatePointsDisplay();
}

// leaderboard placeholder population
if (window.location.pathname.endsWith('leaderboard.html')) {
  const body = document.getElementById('leaderboard-body');
  // opt‑in flag persisted per user
  let optIn = JSON.parse(lsGet('leaderboardOptIn') || 'true');
  const toggleBtn = document.getElementById('toggle-leaderboard');
  const statusP = document.getElementById('leaderboard-status');
  if (toggleBtn) {
    toggleBtn.textContent = optIn ? 'Leave Leaderboard' : 'Join Leaderboard';
    toggleBtn.addEventListener('click', ()=>{
      optIn = !optIn;
      lsSet('leaderboardOptIn', JSON.stringify(optIn));
      location.reload();
    });
  }
  if (statusP) {
    statusP.textContent = optIn ? '' : 'You are not currently visible on the leaderboard.';
  }
  if (body) {
    const rows = [
      {rank:1,name:'Priya',branch:'CSE',points:850,streak:28},
      {rank:2,name:'Arjun',branch:'EEE',points:720,streak:15},
      {rank:3,name:'Salma',branch:'AIML',points:610,streak:9},
      {rank:4,name:'Ravi',branch:'Civil',points:500,streak:4}
    ];
    if (optIn) {
      rows.push({rank:5,name:'You',branch:(JSON.parse(lsGet('userData')||'{}').branch||'N/A'),points: loadPoints(),streak: (JSON.parse(lsGet('streakData')||'{}').streak||0)});
    }
    body.innerHTML = rows.map(u=>
      `<tr><td>${u.rank}</td><td>${u.name}</td><td>${u.branch}</td><td>${u.points}</td><td>${u.streak}🔥</td></tr>`
    ).join('');
  }
}

// ----- Resume generation and export (frontend-only) -----
if (window.location.pathname.endsWith('resume.html')) {
  const genBtn = document.getElementById('generate-resume');
  const pdfBtn = document.getElementById('download-pdf');
  const docBtn = document.getElementById('download-docx');
  const nameInput = document.getElementById('resume-name');
  const preview = document.getElementById('resume-preview');
  const tplMinimal = document.getElementById('tpl-minimal');
  const tplClassic = document.getElementById('tpl-classic');
  let selectedTemplate = 'default';

  // template dropdown: only show when templates perk is unlocked
  const tplSelector = document.getElementById('template-selector');
  const tplDropdown = document.getElementById('template-dropdown');
  if (tplSelector && !canAccess('templates')) tplSelector.style.display = 'none';
  if (tplDropdown) {
    tplDropdown.value = selectedTemplate;
    tplDropdown.addEventListener('change', (e)=>{
      selectedTemplate = e.target.value;
      if (preview) {
        preview.classList.remove('template-minimal', 'template-classic');
        if (selectedTemplate === 'classic') preview.classList.add('template-classic');
        else if (selectedTemplate === 'minimal') preview.classList.add('template-minimal');
        // regenerate existing preview content to reflect new format
        if (preview.innerHTML.trim()){
          const d = gatherResumeData();
          preview.innerHTML = buildResumeHTML(d);
        }
      }
    });
  }

  function gatherResumeData(){
    const userData = JSON.parse(lsGet('userData') || '{}');
    const pts = loadPoints();
    const streak = (JSON.parse(lsGet('streakData')||'{}').streak)||0;
    const completed = JSON.parse(lsGet('completion')||'{}');
    // Build list of completed task descriptions from roadmapData
    const skills = new Set();
    const projects = [];
    roadmapData.forEach(w=>{
      const week = w.week;
      const branchTask = userData.branch && w.branch && w.branch[userData.branch] ? w.branch[userData.branch] : w.branch ? Object.values(w.branch)[0] : '';
      const keys = [ `${week}-coding`, `${week}-branch`, `${week}-comm` ];
      const doneKeys = keys.filter(k=> completed[k]);
      doneKeys.forEach(k=>{
        if (k.endsWith('coding')) skills.add(w.coding);
        if (k.endsWith('branch')) skills.add(branchTask);
        if (k.endsWith('comm')) skills.add(w.comm);
      });
      if (doneKeys.length>0){
        // create a mini project entry summarizing week progress
        projects.push({title: `Week ${week} - ${w.coding}`, description: `Completed tasks: ${doneKeys.map(k=>k.split('-')[1]).join(', ')}`});
      }
    });

    const totalCompleted = Object.values(completed).filter(Boolean).length;
    const weeksWithProgress = projects.length;
    const level = computeLevel(pts);

    return {
      name: (nameInput && nameInput.value) || userData.name || '',
      branch: userData.branch || 'N/A',
      goals: userData.goals || [],
      points: pts,
      streak,
      skills: Array.from(skills),
      projects,
      totalCompleted,
      weeksWithProgress,
      level
    };
  }

  function buildResumeHTML(data){
    const skillsHtml = data.skills.length ? `<ul>${data.skills.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ul>` : '<p>No skills recorded yet.</p>';
    const projectsHtml = data.projects.length ? data.projects.map(p=>`<div class="resume-project"><strong>${escapeHtml(p.title)}</strong><p>${escapeHtml(p.description)}</p></div>`).join('') : '<p>No projects yet.</p>';

    const goalsText = (data.goals && data.goals.length) ? data.goals.join(', ') : 'placement goals';
    const summaryLine1 = `${escapeHtml(data.branch)} student focused on ${escapeHtml(goalsText)} and practical placement preparation.`;
    const summaryLine2 = `Completed ${data.totalCompleted} tasks across ${data.weeksWithProgress} week(s), earned ${data.points} points and maintained a ${data.streak}-day streak.`;

    // conditional formatting based on template
    if (selectedTemplate === 'minimal') {
      return `
        <div class="resume-root">
          <header class="resume-header minimal"><h1>${escapeHtml(data.name || 'Your Name')}</h1><p>${escapeHtml(data.branch)}</p></header>
          <section class="resume-summary"><ul><li>${summaryLine1}</li><li>${summaryLine2}</li></ul></section>
          <section class="resume-achievements"><h3>Achievements</h3><p>Lvl ${data.level} • ${data.points} pts • ${data.streak}-day streak</p></section>
          <section><h3>Skills</h3>${skillsHtml}</section>
          <section><h3>Projects</h3>${projectsHtml}</section>
          <section><h3>Goals</h3><p>${escapeHtml((data.goals||[]).join(', '))}</p></section>
        </div>`;
    } else if (selectedTemplate === 'classic') {
      return `
        <div class="resume-root">
          <header class="resume-header classic"><h1>${escapeHtml(data.name || 'Your Name')}</h1><p>${escapeHtml(data.branch)}</p></header>
          <section class="resume-achievements"><h3>Achievements</h3><p>Level: ${data.level}; Points: ${data.points}; Streak: ${data.streak} days</p></section>
          <div class="resume-divider"></div>
          <section class="resume-summary"><p>${summaryLine1}</p><p>${summaryLine2}</p></section>
          <section><h3>Technical Skills</h3>${skillsHtml}</section>
          <section><h3>Projects</h3>${projectsHtml}</section>
          <section><h3>Goals</h3><p>${escapeHtml((data.goals||[]).join(', '))}</p></section>
        </div>`;
    }

    // default template
    return `
      <div class="resume-root">
        <header class="resume-header"><h1>${escapeHtml(data.name || 'Your Name')}</h1><p>${escapeHtml(data.branch)}</p></header>
        <div class="resume-divider"></div>
        <section class="resume-summary"><p>${summaryLine1}</p><p>${summaryLine2}</p></section>
        <section class="resume-achievements"><h3>Achievements</h3><p>Level: ${data.level} • Points: ${data.points} • Streak: ${data.streak} days</p></section>
        <section><h3>Technical Skills</h3>${skillsHtml}</section>
        <section><h3>Projects</h3>${projectsHtml}</section>
        <section><h3>Goals</h3><p>${escapeHtml((data.goals||[]).join(', '))}</p></section>
      </div>`;
  }

  function escapeHtml(str){
    return String(str).replace(/[&<>\"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]; });
  }

  genBtn && genBtn.addEventListener('click', ()=>{
    const d = gatherResumeData();
    preview.innerHTML = buildResumeHTML(d);
    // apply template class if templates unlocked
    if (canAccess('templates')){
      preview.classList.remove('template-minimal','template-classic');
      if (selectedTemplate==='classic') preview.classList.add('template-classic');
      else if (selectedTemplate==='minimal') preview.classList.add('template-minimal');
    }
  });

  // PDF export using html2pdf
  pdfBtn && pdfBtn.addEventListener('click', ()=>{
if (!canAccess('resumeExport')) return alert('Resume export locked — unlock in Perks (3 pts)');
    if (!preview.innerHTML) {
      const d = gatherResumeData();
      preview.innerHTML = buildResumeHTML(d);
    }
    const element = document.getElementById('resume-preview');
    const name = ((nameInput&&nameInput.value)||'resume').replace(/[^a-z0-9\- ]/gi,'').trim() || 'resume';
    const opt = {
      margin:       0.6,
      filename:     `${name}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  });

  // Word export (.docx) - generate HTML blob and download with Word mime type
  docBtn && docBtn.addEventListener('click', ()=>{
    if (!canAccess('resumeExport')) return alert('Resume export locked — unlock in Perks (250 pts)');
    if (!preview.innerHTML) {
      const d = gatherResumeData();
      preview.innerHTML = buildResumeHTML(d);
    }
    const header = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">';
    const footer = '</html>';
    const source = header + document.querySelector('#resume-preview').innerHTML + footer;
    const blob = new Blob(['\ufeff', source], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(nameInput&&nameInput.value)||'resume'}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
  });
}

// Pomodoro Timer Logic ======================================================
let pomodoroState = {
  isRunning: false,
  isFocusMode: true,
  totalSeconds: 25 * 60, // 25 minutes
  remainingSeconds: 25 * 60,
  intervalId: null
};

function initPomodoro() {
  const startBtn = document.getElementById('pomodoro-start');
  const pauseBtn = document.getElementById('pomodoro-pause');
  const resetBtn = document.getElementById('pomodoro-reset');
  const timeDisplay = document.getElementById('pomodoro-time');
  const labelDisplay = document.getElementById('pomodoro-label');

  if (!startBtn || !pauseBtn || !resetBtn || !timeDisplay || !labelDisplay) return;

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function updateDisplay() {
    timeDisplay.textContent = formatTime(pomodoroState.remainingSeconds);
  }

  function startTimer() {
    if (pomodoroState.isRunning) return;
    pomodoroState.isRunning = true;
    startBtn.style.display = 'none';
    pauseBtn.style.display = 'inline-block';

    pomodoroState.intervalId = setInterval(() => {
      pomodoroState.remainingSeconds--;
      updateDisplay();

      if (pomodoroState.remainingSeconds <= 0) {
        clearInterval(pomodoroState.intervalId);
        pomodoroState.isRunning = false;
        pomodoroState.isFocusMode = !pomodoroState.isFocusMode;

        if (pomodoroState.isFocusMode) {
          pomodoroState.remainingSeconds = 25 * 60;
          labelDisplay.textContent = 'Focus Time';
        } else {
          pomodoroState.remainingSeconds = 5 * 60;
          labelDisplay.textContent = 'Break Time';
        }
        updateDisplay();
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        alert(`${pomodoroState.isFocusMode ? 'Break finished! Ready to focus?' : 'Focus time over! Take a break!'}`);
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!pomodoroState.isRunning) return;
    pomodoroState.isRunning = false;
    clearInterval(pomodoroState.intervalId);
    startBtn.style.display = 'inline-block';
    pauseBtn.style.display = 'none';
  }

  function resetTimer() {
    pomodoroState.isRunning = false;
    pomodoroState.isFocusMode = true;
    pomodoroState.remainingSeconds = 25 * 60;
    clearInterval(pomodoroState.intervalId);
    updateDisplay();
    labelDisplay.textContent = 'Focus Time';
    startBtn.style.display = 'inline-block';
    pauseBtn.style.display = 'none';
  }

  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimer);
  updateDisplay();
}

// Initialize Pomodoro when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPomodoro);
} else {
  initPomodoro();
}

// RockyTalky: persistence and typing indicator
function initRockyPersistence(){
  try{
    const key = 'rockyHistory';
    const raw = lsGet(key);
    return raw ? JSON.parse(raw) : null;
  }catch(e){return null}
}

function saveRockyPersistence(history){
  try{ lsSet('rockyHistory', JSON.stringify(history)); }catch(e){}
}

function renderRockyHistory(messagesEl, history){
  messagesEl.innerHTML = '';
  history.forEach(m=>{
    const el = document.createElement('div');
    el.className = 'rockytalk-message ' + (m.sender==='user' ? 'user-message' : 'bot-message');
    el.innerHTML = `<strong>${m.sender==='user' ? 'You:' : 'RockyTalky:'}</strong> <p>${m.text}</p>`;
    messagesEl.appendChild(el);
  });
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function initRockyTalkyEnhanced(){
  const path = window.location.pathname;
  if (path.endsWith('week.html') || path.endsWith('mock_interview.html')) return;
  const widget = document.getElementById('rockytalk-widget');
  if (!widget) return;
  // switch widget into menu-driven mode
  widget.classList.add('menu-mode');
  const toggle = document.getElementById('rockytalk-toggle');
  const send = document.getElementById('rockytalk-send');
  const input = document.getElementById('rockytalk-input');
  const messages = document.getElementById('rockytalk-messages');
  const quick = document.getElementById('rockytalk-quick-options');

  // load history
  const hist = initRockyPersistence() || [];
  if (hist.length === 0){
    hist.push({sender:'bot', text:"Hi there! 🚀 I'm RockyTalky, your placement prep buddy! Ask me about leveling up, perks, or mock interviews."});
    saveRockyPersistence(hist);
  }
  renderRockyHistory(messages, hist);

  function appendAndSave(text, sender){
    const entry = {sender: sender, text: text};
    const el = document.createElement('div');
    el.className = 'rockytalk-message ' + (sender==='user' ? 'user-message' : 'bot-message');
    el.innerHTML = `<strong>${sender==='user' ? 'You:' : 'RockyTalky:'}</strong> <p>${text}</p>`;
    messages.appendChild(el);
    hist.push(entry);
    saveRockyPersistence(hist);
    messages.scrollTop = messages.scrollHeight;
  }

  function showTyping(){
    // create typing element
    hideTyping();
    const t = document.createElement('div');
    t.className = 'rockytalk-typing';
    t.id = 'rocky-typing';
    t.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
    messages.appendChild(t);
    messages.scrollTop = messages.scrollHeight;
  }
  function hideTyping(){
    const ex = document.getElementById('rocky-typing');
    if (ex) ex.remove();
  }

  // small Q&A DB (lowercase keys). Use `data/rocky_faq.json` if available, fallback to defaultDb.
  const defaultDb = {
    'points': 'Points are the in-app currency you earn for completing tasks, participating in mock interviews, and keeping streaks. Accumulate them to trade for perks or unlock higher levels.',
    'how do i get points': 'Earn points by finishing weekly coding tasks, passing mock interviews (with higher scores yielding bonus points), and logging in daily. Occasionally, special activities or challenges grant extra points.',
    'what are points used for': 'Points buy in-app perks such as resume export, extra hints, certificate generation, and other helpful features. They also contribute toward your leaderboard ranking.',
    'level up': 'Leveling up reflects your overall progress. Each level requires a certain number of completed tasks and interviews; reaching a new level may unlock new perks or features.',
    'how should i level up': 'Focus on completing all tasks for the current week, taking mock interviews regularly, and maintaining a streak. Reviewing feedback and improving weak areas accelerates your level progression.',
    'export option': 'To export your resume go to the Resume builder page and use the PDF or Word export button. Note that some export formats might require unlocking the corresponding perk first; check the Perks page for details.',
    'formatting tips': 'Keep your resume clean with clear headings, bullet‑pointed achievements, and consistent fonts. Use one page for most cases, highlight key projects and skills at the top, and quantify results where possible.',
    'how to pass mock interview': 'Practice common interview questions tailored to your branch, answer concisely, and review the feedback you receive. Aim to meet or exceed the passing threshold shown on the mock interview page; re‑take if necessary until you succeed.',
    'how to buy a perk': 'Open the Perks page, select the perk you want, and spend your points to unlock it. Some perks may have prerequisites or cost more as you progress.',
    'what is a perk': 'A perk is a purchasable bonus using points. Examples include export capabilities, hints for tasks, and priority feedback. Perks are meant to help you advance more smoothly.',
    'how to view leaderboard': 'Go to the Leaderboard page to see ranks, points, and top performers. Use this to gauge where you stand compared to others and what you might need to level up faster.',
    'how to generate certificate': 'Visit the Certificate page once you have completed the required roadmap items. Follow the on‑screen prompts; some certifications may entail spending points for final export.',
    'can i reset progress': 'Yes — on the Settings page you can reset your progress. This will clear tasks and levels but keep your account; points and chat history may also be cleared.',
    'how to change theme': 'Click the moon/sun icon in the top-right corner of the navigation bar to toggle between light and dark modes. Your preference is saved so the site remembers it next time.'
  };
  let db = Object.assign({}, defaultDb);
  // Attempt to fetch external JSON to allow editing without changing code
  (function loadExternalFaq(){
    fetch('data/rocky_faq.json').then(r=>{
      if (!r.ok) throw new Error('no faq');
      return r.json();
    }).then(json=>{
      // merge keys from json into db (lowercase keys remain consistent)
      Object.keys(json).forEach(k=>{ db[k.toLowerCase()] = json[k]; });
    }).catch(()=>{
      // keep defaultDb on failure (silent)
    });
  })();

  function findAnswer(q){
    const k = q.trim().toLowerCase();
    if (db[k]) return db[k];
    for (const key in db) if (k.includes(key)) return db[key];
    return null;
  }

  // hide manual input completely; we'll use preset buttons instead
  input.style.display = 'none';
  send.style.display = 'none';

  // conversation state and option sets
  let currentCategory = null;
  const categories = {
    main: ['Points','Level up','Resume','Mock interview','Perks'],
    Points: ['Points','How do I get points','What are points used for','Back'],
    'Level up': ['Level up','How should I level up','Back'],
    Resume: ['Export option','Formatting tips','Back'],
    'Mock interview': ['How to pass mock interview','Back'],
    Perks: ['How to buy a perk','Back']
  };

  function populateQuickOptions(){
    quick.innerHTML = '';
    // If widget has been collapsed via the header toggle, hide quick options
    if (widget.classList && widget.classList.contains('quick-collapsed')){
      quick.style.display = 'none';
      return;
    }
    quick.style.display = '';
    const opts = currentCategory ? categories[currentCategory] || [] : categories.main;
    opts.forEach((opt, idx) => {
      const b = document.createElement('button');
      b.className = 'rockytalk-quick-btn';
      b.textContent = opt;
      b.setAttribute('role','button');
      b.setAttribute('tabindex','0');
      b.setAttribute('aria-label', 'Quick option: ' + opt);
      // click instrumentation: store usage counts in namespaced local storage
      b.addEventListener('click', ()=>{
        try{
          const key = 'rocky_quick_usage';
          const raw = lsGet(key) || lsGet(key) === null ? lsGet(key) : null;
          const counts = JSON.parse(lsGet(key) || '{}');
          counts[opt] = (counts[opt]||0) + 1;
          lsSet(key, JSON.stringify(counts));
        }catch(e){}
        handleOption(opt);
      });
      // keyboard navigation: Enter/Space to activate, Up/Down to move
      b.addEventListener('keydown', (e)=>{
        if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); b.click(); return; }
        if (e.key === 'ArrowDown'){ e.preventDefault(); const next = quick.querySelectorAll('.rockytalk-quick-btn')[Math.min(idx+1, opts.length-1)]; if(next) next.focus(); }
        if (e.key === 'ArrowUp'){ e.preventDefault(); const prev = quick.querySelectorAll('.rockytalk-quick-btn')[Math.max(idx-1, 0)]; if(prev) prev.focus(); }
      });
      quick.appendChild(b);
    });
  }

  function handleOption(opt){
    if(opt === 'Back'){
      currentCategory = null;
      appendAndSave('What is your main issue?', 'bot');
      populateQuickOptions();
      return;
    }

    if(!currentCategory){
      // selecting a category
      currentCategory = opt;
      appendAndSave(`You chose ${opt}. What do you need help with in ${opt.toLowerCase()}?`, 'bot');
      populateQuickOptions();
    } else {
      // final question within category
      const ans = findAnswer(opt.toLowerCase()) || "Sorry, I don't have an answer to that yet.";
      appendAndSave(ans, 'bot');
      // after answering, return to the main question while preserving full chat history
      currentCategory = null;
      // ensure we don't duplicate the main prompt if it's already the last bot message
      function ensureMainPrompt(){
        const last = hist && hist.length ? hist[hist.length-1] : null;
        const lastBotIsMain = last && last.sender==='bot' && String(last.text).trim() === 'What is your main issue?';
        if (!lastBotIsMain){
          appendAndSave('What is your main issue?', 'bot');
        }
        populateQuickOptions();
      }
      setTimeout(ensureMainPrompt, 500);
    }
  }

  // initialize with greeting and options
  appendAndSave('What is your main issue?', 'bot');
  populateQuickOptions();

  // add quick-options collapse toggle (inserted dynamically into header)
  (function addQuickToggle(){
    const headerEl = widget.querySelector('.rockytalk-header');
    if (!headerEl) return;
    // avoid adding twice
    if (document.getElementById('rockytalk-quick-toggle')) return;
    const qbtn = document.createElement('button');
    qbtn.id = 'rockytalk-quick-toggle';
    qbtn.className = 'rockytalk-toggle-quick';
    qbtn.title = 'Collapse/expand suggestions';
    qbtn.textContent = '⋯';
    qbtn.addEventListener('click', (e)=>{
      e.stopPropagation();
      widget.classList.toggle('quick-collapsed');
      qbtn.textContent = widget.classList.contains('quick-collapsed') ? '▸' : '⋯';
    });
    // insert before the main toggle button
    const mainToggle = headerEl.querySelector('#rockytalk-toggle');
    if (mainToggle) headerEl.insertBefore(qbtn, mainToggle);
    else headerEl.appendChild(qbtn);
  })();

  // original send handler is unused in menu-driven mode but kept for fallback
  function handleSend(){
    const v = (input.value||'').trim(); if (!v) return;
    appendAndSave(v, 'user'); input.value = '';
    showTyping();
    setTimeout(()=>{
      hideTyping();
      const ans = findAnswer(v.toLowerCase()) || "Sorry, I don't have an answer to that yet.";
      appendAndSave(ans, 'bot');
    }, 900 + Math.floor(Math.random()*600));
  }

  toggle.addEventListener('click', ()=>{ widget.classList.toggle('collapsed'); toggle.textContent = widget.classList.contains('collapsed') ? '+' : '−'; });
  send.addEventListener('click', handleSend);
  input.addEventListener('keydown', (e)=>{ if (e.key === 'Enter') { e.preventDefault(); handleSend(); } });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initRockyTalkyEnhanced);
else initRockyTalkyEnhanced();

