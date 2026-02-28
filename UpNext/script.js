// simple navigation logic for multi-page prototype

// landing page start
const startBtn = document.getElementById('start-btn');
if (startBtn) {
  startBtn.addEventListener('click', () => {
    window.location.href = 'onboarding.html';
  });
}

// ----- Chatroom data & renderer -----
const chatHistoryData = [
  { user: 'Asha', text: 'Anyone done resume export?' },
  { user: 'Rahul', text: 'Just unlocked it!' },
  { user: 'Neha', text: 'Mock interviews are tough 😭' },
  { user: 'Arjun', text: 'Let’s win this hackathon 🚀' },
  { user: 'Sonia', text: 'Don’t forget to check Week 2 tasks!' },
  { user: 'Vikram', text: 'Shield saved my streak yesterday 💪' },
  { user: 'Priya', text: 'Leveling up feels great!' },
  { user: 'Karan', text: 'Is anyone working on the certificate yet?' }
];

function renderChatHistory(){
  const el = document.getElementById('chat-history');
  if (!el) return;
  // gated: chatroom access requires perk
  if (!canAccess('chatroom')){
    el.innerHTML = `<div class="locked-notice">Chatroom locked — unlock in <a href="perks.html">Perks</a> (300 pts)</div>`;
    return;
  }
  el.innerHTML = chatHistoryData.map(m=>`<div class="chat-message"><strong>${m.user}:</strong> ${m.text}</div>`).join('');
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

  const weekQuizPassed = JSON.parse(localStorage.getItem('weekQuizPassed')||'{}');
  const passed = !!weekQuizPassed[week];
  const isLocked = week > unlocked;
  if (isLocked){
    note.textContent = `Locked — unlock when Week ${week-1} ≥ 70% complete.`;
  } else if (!passed){
    note.textContent = `Pass the mock interview (≥60%) to enable task completion.`;
  } else {
    note.textContent = '';
  }

  const branch = (JSON.parse(localStorage.getItem('userData')||'{}').branch) || null;
  const branchTask = branch && w.branch && w.branch[branch] ? w.branch[branch] : Object.values(w.branch)[0];

  const items = [
    { id:`${week}-coding`, label: `Coding: ${w.coding}` },
    { id:`${week}-branch`, label: `Branch: ${branchTask}` },
    { id:`${week}-comm`, label: `Comm: ${w.comm}` }
  ];

  // If mock interviews are gated by perk, disallow taking quiz until purchased
  if (!canAccess('mockInterview')){
    tasksEl.innerHTML = `<div class="locked-notice">Mock interviews & week practice locked — unlock in <a href="perks.html">Perks</a> (400 pts)</div>`;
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
    area.innerHTML = `<div class="locked-notice">Mock interviews locked — unlock in <a href="perks.html">Perks</a> (400 pts)</div>`;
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
    return `<div class="quiz-q"><p><strong>Q${i+1}.</strong> ${qt.q}</p>${qt.choices.map((c,idx)=>`<label style="display:block;margin-left:6px"><input type="radio" name="q${i}" data-correct="${idx===qt.correct}" /> ${c}</label>`).join('')}</div>`;
  }).join('');

  // start time
  localStorage.setItem('quizStart', String(Date.now()));

  const submit = document.getElementById('submit-quiz');
  if (submit) submit.onclick = ()=>{
    const radios = area.querySelectorAll('input[type=radio]');
    const totalQuestions = 4;
    let correct = 0;
    for (let i=0;i<totalQuestions;i++){
      const chosen = area.querySelector(`input[name=q${i}]:checked`);
      if (chosen && chosen.dataset.correct === 'true') correct++;
    }
    const score = Math.round((correct/totalQuestions)*100);
    const start = parseInt(localStorage.getItem('quizStart')||'0',10) || Date.now();
    const timeTaken = Date.now() - start; // ms

    // points: base 20 + speed bonus up to 20
    const base = 20;
    const maxTime = 120000; // 2 minutes
    const speedBonus = Math.max(0, Math.round((Math.max(0, maxTime - timeTaken)/maxTime) * 20));
    const totalPoints = base + speedBonus;

    // persist result
    const quizResults = JSON.parse(localStorage.getItem('quizResults')||'{}');
    quizResults[week] = { score, timeMs: timeTaken, pointsEarned: totalPoints, date: new Date().toISOString() };
    localStorage.setItem('quizResults', JSON.stringify(quizResults));

    // award points once
    const pa = loadPointsAwarded();
    if (!pa[`quiz_${week}`] && score>=60){
      const current = loadPoints(); savePoints(current + totalPoints);
      pa[`quiz_${week}`] = true; savePointsAwarded(pa);
      updatePointsDisplay();
    }

    // mark passed
    const passed = score >= 60;
    const wPassed = JSON.parse(localStorage.getItem('weekQuizPassed')||'{}');
    wPassed[week] = passed;
    localStorage.setItem('weekQuizPassed', JSON.stringify(wPassed));

    alert(`Score: ${score}%\nTime: ${Math.round(timeTaken/1000)}s\nPoints Earned: ${ (score>=60)? totalPoints : 0 }`);
    // return to week view
    window.location.href = `week.html?w=${week}`;
  };
}

// initialize renderers on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  renderChatHistory();
  if (window.location.pathname.endsWith('week.html')) renderWeekPage();
  if (window.location.pathname.endsWith('mock_interview.html')) renderMockInterview();
});

// ----- Perks / shop system -----
const defaultPerks = {
  resumePreview: { key:'resumePreview', name:'Resume Preview', cost:100, tier:'early' },
  resumeExport: { key:'resumeExport', name:'Resume Export', cost:250, tier:'mid' },
  chatroom: { key:'chatroom', name:'Chatroom', cost:300, tier:'mid' },
  mockInterview: { key:'mockInterview', name:'Mock Interview', cost:400, tier:'mid' },
  templates: { key:'templates', name:'Resume Templates', cost:350, tier:'premium' },
  shield: { key:'shield', name:'Consistency Shield', cost:200, tier:'utility' },
  certificate: { key:'certificate', name:'Placement Certificate', cost:800, tier:'elite' }
};

function loadPerkStatus(){
  return JSON.parse(localStorage.getItem('perkStatus')||'{}');
}
function savePerkStatus(s){ localStorage.setItem('perkStatus', JSON.stringify(s)); }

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
    el.innerHTML = `<div class="locked-notice">Resume Preview locked — unlock in <a href="perks.html">Perks</a> (100 pts)</div>`;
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

// update DOMContentLoaded to render perks/resume gating
document.addEventListener('DOMContentLoaded', ()=>{
  renderChatHistory();
  if (window.location.pathname.endsWith('week.html')) renderWeekPage();
  if (window.location.pathname.endsWith('mock_interview.html')) renderMockInterview();
  if (window.location.pathname.endsWith('perks.html')) renderPerksPage();
  if (window.location.pathname.endsWith('resume.html')) renderResumePreviewUI();
  if (window.location.pathname.endsWith('certificate.html')) renderCertificatePage();
});

// ----- Certificate generation -----
function renderCertificatePage(){
  const el = document.getElementById('certificate-root');
  if (!el) return;
  if (!canAccess('certificate')){
    el.innerHTML = `<div class="locked-notice">Certificate locked — unlock in <a href="perks.html">Perks</a> (800 pts)</div>`;
    const btn = document.getElementById('download-certificate'); if (btn) btn.style.display='none';
    return;
  }
  const user = JSON.parse(localStorage.getItem('userData')||'{}');
  const name = user.name || 'Student';
  el.innerHTML = `<div class="certificate"><h1>Placement Readiness Certificate</h1><p>Awarded to <strong>${name}</strong></p><p>For Completing Structured Career Growth Path</p></div>`;
}

function downloadCertificatePDF(){
  const el = document.getElementById('certificate-root');
  if (!el) return alert('Nothing to download');
  if (!canAccess('certificate')) return alert('Certificate locked');
  // use html2pdf if present
  if (window.html2pdf){ html2pdf().from(el).save('Placement_Certificate.pdf'); return; }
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
    localStorage.setItem('userData', JSON.stringify(data));

    // PRD schema: user object
    const userObj = { userId: generateUserId(), branch, createdAt, lastTaskDate: null };
    localStorage.setItem('user', JSON.stringify(userObj));

    // initialize progress object per PRD
    const prog = {
      totalPoints: loadPoints(),
      currentStreak: (JSON.parse(localStorage.getItem('streakData')||'{}').streak) || 0,
      completedTasks: Object.keys(completion).filter(k=>completion[k]),
      taskCompletionDates: {}
    };
    localStorage.setItem('progress', JSON.stringify(prog));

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
let completion = JSON.parse(localStorage.getItem('completion')) || {};
function saveCompletion(){
  localStorage.setItem('completion', JSON.stringify(completion));
  // update PRD-style progress
  try{
    const prog = JSON.parse(localStorage.getItem('progress')||'{}');
    prog.completedTasks = Object.keys(completion).filter(k=>completion[k]);
    prog.taskCompletionDates = prog.taskCompletionDates || {};
    // set any new completion dates to today when newly completed
    const today = new Date().toISOString();
    prog.completedTasks.forEach(k=>{ if (!prog.taskCompletionDates[k]) prog.taskCompletionDates[k]=today; });
    prog.totalPoints = loadPoints();
    localStorage.setItem('progress', JSON.stringify(prog));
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
  const statProgress = document.getElementById('progress');
  if (statProgress) statProgress.textContent = pct + '%';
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
  return parseInt(localStorage.getItem('unlockedUpTo') || '1', 10) || 1;
}
function saveUnlockedUpTo(n){
  localStorage.setItem('unlockedUpTo', String(n));
}
function recomputeUnlockedUpTo(){
  let up = loadUnlockedUpTo();
  // walk through weeks and unlock next week if previous >=70%
  for (let i = 1; i < roadmapData.length; i++){
    const week = i; // 1-based
    const keys = [`${week}-coding`, `${week}-branch`, `${week}-comm`];
    const done = keys.filter(k=>completion[k]).length;
    const pct = Math.round((done / keys.length) * 100);
    if (pct >= 70 && up < week + 1) {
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
      if (note) { note.style.display = 'block'; note.textContent = `Locked — unlock when Week ${w-1} ≥ 70% complete.`; }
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
  return parseInt(localStorage.getItem('points') || '0', 10) || 0;
}
function savePoints(v){
  localStorage.setItem('points', String(v));
}
// track which task IDs have already awarded points (persisted)
function loadPointsAwarded(){
  return JSON.parse(localStorage.getItem('pointsAwarded') || '{}');
}
function savePointsAwarded(m){
  localStorage.setItem('pointsAwarded', JSON.stringify(m));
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
  // mirror into PRD progress.totalPoints
  try{
    const prog = JSON.parse(localStorage.getItem('progress')||'{}');
    prog.totalPoints = next;
    localStorage.setItem('progress', JSON.stringify(prog));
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
  const s = JSON.parse(localStorage.getItem('streakData') || '{}');
  return {
    lastDate: s.lastDate || null,
    streak: parseInt(s.streak) || 0
  };
}

function saveStreakData(lastDate, streak){
  localStorage.setItem('streakData', JSON.stringify({ lastDate, streak }));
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
    const prog = JSON.parse(localStorage.getItem('progress')||'{}');
    prog.currentStreak = newStreak;
    localStorage.setItem('progress', JSON.stringify(prog));
  }catch(e){}
  try{
    const user = JSON.parse(localStorage.getItem('user')||'{}');
    user.lastTaskDate = new Date().toISOString();
    localStorage.setItem('user', JSON.stringify(user));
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
  const stored = localStorage.getItem('userData');
  let userBranch = null;
  if (stored) {
    const ud = JSON.parse(stored);
    userBranch = ud.branch;
    if (greeting) greeting.textContent = `Welcome, ${ud.branch} student!`;
    if (branchBadge) branchBadge.textContent = ud.branch;
  } else {
    if (greeting) greeting.textContent = 'Welcome student!';
  }

  // render roadmap
  const roadmapContainer = document.getElementById('roadmap-cards');
  if (roadmapContainer) {
    // determine currently unlocked week (frontend-only, persisted)
    const unlockedUpTo = parseInt(localStorage.getItem('unlockedUpTo') || '1', 10) || 1;

    // render all roadmap cards and mark locked weeks
    roadmapContainer.innerHTML = roadmapData.map(w=>{
      const branchTask = userBranch && w.branch[userBranch] ? w.branch[userBranch] : 'Branch-specific topic';
      const locked = w.week > unlockedUpTo;
      return `<div class="roadmap-card ${locked ? 'locked' : ''}" data-week="${w.week}">
        <h4>Week ${w.week}</h4>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-coding" /> <strong>Coding:</strong> ${w.coding}</label></div>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-branch" /> <strong>Branch:</strong> ${branchTask}</label></div>
        <div class="roadmap-task"><label><input type="checkbox" ${locked ? 'disabled' : ''} class="roadmap-checkbox" data-id="${w.week}-comm" /> <strong>Comm:</strong> ${w.comm}</label></div>
        <div class="locked-note">${locked ? `Locked — unlock when Week ${w.week - 1} ≥ 70% complete.` : ''}</div>
      </div>`;
    }).join('');
    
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
  if (body) {
    // show an unfiltered mock leaderboard (all branches included)
    const rows = [
      {rank:1,name:'Priya',branch:'CSE',points:850,streak:28},
      {rank:2,name:'Arjun',branch:'EEE',points:720,streak:15},
      {rank:3,name:'Salma',branch:'AIML',points:610,streak:9},
      {rank:4,name:'Ravi',branch:'Civil',points:500,streak:4},
      {rank:5,name:'You',branch:(JSON.parse(localStorage.getItem('userData')||'{}').branch||'N/A'),points: loadPoints(),streak: (JSON.parse(localStorage.getItem('streakData')||'{}').streak||0)}
    ];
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
  let selectedTemplate = 'minimal';

  // template buttons: only show when templates perk is unlocked
  const tplSelector = document.getElementById('template-selector');
  if (tplSelector && !canAccess('templates')) tplSelector.style.display = 'none';
  if (tplMinimal) tplMinimal.addEventListener('click', (e)=>{ e.preventDefault(); selectedTemplate='minimal'; if (preview) { preview.classList.remove('template-classic'); preview.classList.add('template-minimal'); } });
  if (tplClassic) tplClassic.addEventListener('click', (e)=>{ e.preventDefault(); selectedTemplate='classic'; if (preview) { preview.classList.remove('template-minimal'); preview.classList.add('template-classic'); } });

  function gatherResumeData(){
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const pts = loadPoints();
    const streak = (JSON.parse(localStorage.getItem('streakData')||'{}').streak)||0;
    const completed = JSON.parse(localStorage.getItem('completion')||'{}');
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
      preview.classList.add(selectedTemplate==='classic' ? 'template-classic' : 'template-minimal');
    }
  });

  // PDF export using html2pdf
  pdfBtn && pdfBtn.addEventListener('click', ()=>{
    if (!canAccess('resumeExport')) return alert('Resume export locked — unlock in Perks (250 pts)');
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

