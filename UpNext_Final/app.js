// state
const state = {branch:null,progress:null,resume:null};

// navigation
function navigateTo(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const pg=document.getElementById(id);
  if(pg) pg.classList.add('active');
}

// init
function init(){
  const b=localStorage.getItem('branch');
  if(b){
    state.branch=b;
    state.progress=JSON.parse(localStorage.getItem('progress'))||{totalPoints:0,currentStreak:0,completedTasks:[]};
    renderDashboard();
    navigateTo('dashboard-page');
  }else{
    navigateTo('landing-page');
  }
}

// onboarding
function saveBranch(){
  const sel=document.querySelector('input[name="branch"]:checked');
  if(!sel){alert('pick branch');return;}
  const b=sel.value;
  localStorage.setItem('branch',b);
  localStorage.setItem('progress',JSON.stringify({totalPoints:0,currentStreak:0,completedTasks:[]}));
  state.branch=b;
  state.progress={totalPoints:0,currentStreak:0,completedTasks:[]};
  renderDashboard();
  navigateTo('dashboard-page');
}

// dashboard
function renderDashboard(){
  document.getElementById('greeting-text').textContent=`Welcome, ${state.branch} student!`;
  document.getElementById('points-display').textContent=state.progress.totalPoints;
  document.getElementById('streak-display').textContent=state.progress.currentStreak;
  const pct=Math.round((state.progress.completedTasks.length/10)*100);
  document.getElementById('progress-display').textContent=pct+"%";
  renderTaskList();
}

function renderTaskList(){
  const tasks=getWeek1Tasks();
  const html=tasks.map(t=>{
    const done=state.progress.completedTasks.includes(t.id);
    return `<div class="task-item ${done?'completed':''}">
      <input type="checkbox" class="task-checkbox" ${done?'checked':''} onchange="completeTask('${t.id}',this.checked)">
      <span class="task-title">${t.title}</span>
      <span class="task-points">+${t.points}</span>
    </div>`;
  }).join('');
  document.getElementById('task-list').innerHTML=html;
}

function completeTask(id,checked){
  if(checked){
    if(!state.progress.completedTasks.includes(id)){
      state.progress.completedTasks.push(id);
      state.progress.totalPoints+=10;
      updateStreak();
    }
  } else {
    state.progress.completedTasks=state.progress.completedTasks.filter(x=>x!==id);
    state.progress.totalPoints=Math.max(0,state.progress.totalPoints-10);
  }
  localStorage.setItem('progress',JSON.stringify(state.progress));
  renderDashboard();
}

function updateStreak(){
  const today=new Date().toDateString();
  const last=localStorage.getItem('lastTaskDate');
  let st=parseInt(state.progress.currentStreak)||0;
  if(last===today) return;
  const y=new Date(Date.now()-86400000).toDateString();
  if(last===y) st+=1; else st=1;
  state.progress.currentStreak=st;
  localStorage.setItem('lastTaskDate',today);
}

// resume
function saveResume(){
  const full=document.getElementById('fullName').value.trim();
  if(!full){alert('enter name');return;}
  const res={
    fullName:full,
    email:document.getElementById('email').value,
    skills:document.getElementById('skills').value
  };
  localStorage.setItem('resume',JSON.stringify(res));
  alert('saved');
  navigateTo('dashboard-page');
}

// leaderboard
function renderLeaderboard(){
  const data=[
    {rank:1,name:'Priya Sharma',points:850,streak:28,branch:'CSE'},
    {rank:2,name:'Arav Kumar',points:750,streak:15,branch:'CSE'},
    {rank:3,name:'Raj Patel',points:620,streak:12,branch:'EEE'},
    {rank:4,name:'Sneha Gupta',points:580,streak:10,branch:'AIML'},
    {rank:5,name:'Nikhil Singh',points:500,streak:8,branch:'Civil'}
  ];
  const html=data.map(u=>`<tr><td>${u.rank}</td><td>${u.name}</td><td>${u.branch}</td><td>${u.points}</td><td>${u.streak}🔥</td></tr>`).join('');
  document.getElementById('leaderboard-body').innerHTML=html;
}

function getWeek1Tasks(){
  return [
    {id:'task_1',title:'Learn Git Basics',points:10},
    {id:'task_2',title:'Create GitHub Account',points:10},
    {id:'task_3',title:'Set up LinkedIn Profile',points:5},
    {id:'task_4',title:'Learn Python Variables',points:10},
    {id:'task_5',title:'Solve 1 Easy LeetCode Problem',points:15},
    {id:'task_6',title:'Read: Data Structures Intro',points:10},
    {id:'task_7',title:'Write Your Placement Goals',points:5},
    {id:'task_8',title:'Record a 1-min Intro Video',points:5},
    {id:'task_9',title:'Complete First Resume Draft',points:10},
    {id:'task_10',title:'Join a Coding Community',points:5}
  ];
}

window.addEventListener('DOMContentLoaded',init);