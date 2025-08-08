
/* Quiz OSS PWA - dark + timer + training/exam modes */
let QUESTIONS = [];
let STATE = {
  mode: 'allenamento',
  category: 'tutte',
  total: 20,
  timerMins: 20,
  index: 0,
  correct: 0,
  order: [],
  answers: [], // {chosen, correctIndex, isCorrect, explanation, question}
  startedAt: 0,
  deadline: 0,
  tickHandle: null
};

const els = {
  views: {
    home: document.getElementById('view-home'),
    quiz: document.getElementById('view-quiz'),
    result: document.getElementById('view-result'),
    stats: document.getElementById('view-stats')
  },
  selectMode: document.getElementById('select-mode'),
  selectCategory: document.getElementById('select-category'),
  inputNum: document.getElementById('input-num'),
  inputMins: document.getElementById('input-mins'),
  btnStart: document.getElementById('btn-start'),
  btnInstall: document.getElementById('btn-install'),
  hudIndex: document.getElementById('hud-index'),
  hudTotal: document.getElementById('hud-total'),
  hudCorrect: document.getElementById('hud-correct'),
  hudTimer: document.getElementById('hud-timer'),
  qText: document.getElementById('q-text'),
  qOptions: document.getElementById('q-options'),
  qExplain: document.getElementById('q-explain'),
  btnNext: document.getElementById('btn-next'),
  btnQuit: document.getElementById('btn-quit'),
  resScore: document.getElementById('res-score'),
  resCorrect: document.getElementById('res-correct'),
  resTotal: document.getElementById('res-total'),
  resTime: document.getElementById('res-time'),
  resList: document.getElementById('res-list'),
  btnAgain: document.getElementById('btn-again'),
  btnHome: document.getElementById('btn-home'),
  btnHome2: document.getElementById('btn-home2'),
  btnStats: document.getElementById('btn-stats'),
  btnImport: document.getElementById('btn-import'),
  btnExport: document.getElementById('btn-export'),
  statsContent: document.getElementById('stats-content'),
  btnClearStats: document.getElementById('btn-clear-stats')
};

// Simple router
function show(view){
  Object.values(els.views).forEach(v => v.classList.remove('active'));
  els.views[view].classList.add('active');
}

async function loadQuestions(){
  // Load from localStorage if present, else from domande.json
  const custom = localStorage.getItem('domande_custom');
  if(custom){
    QUESTIONS = JSON.parse(custom);
  } else {
    const res = await fetch('domande.json');
    QUESTIONS = await res.json();
  }
  populateCategories();
}

function populateCategories(){
  const cats = Array.from(new Set(QUESTIONS.map(q => q.categoria))).sort();
  els.selectCategory.innerHTML = '<option value="tutte">Tutte</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function shuffle(arr){
  for(let i = arr.length -1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startQuiz(){
  STATE.mode = els.selectMode.value;
  STATE.category = els.selectCategory.value;
  STATE.total = Math.min(Math.max(parseInt(els.inputNum.value||'20',10),5),200);
  STATE.timerMins = Math.max(parseInt(els.inputMins.value||'0',10),0);

  // Build pool
  let pool = QUESTIONS.filter(q => STATE.category==='tutte' ? true : q.categoria === STATE.category);
  shuffle(pool);
  if(pool.length < STATE.total) STATE.total = pool.length;
  pool = pool.slice(0, STATE.total);

  // Order + reset
  STATE.order = pool;
  STATE.index = 0;
  STATE.correct = 0;
  STATE.answers = [];
  STATE.startedAt = Date.now();
  if(STATE.timerMins>0){
    STATE.deadline = STATE.startedAt + STATE.timerMins*60*1000;
    startTimer();
  } else {
    els.hudTimer.textContent = '—';
  }

  els.hudTotal.textContent = STATE.total;
  els.hudCorrect.textContent = '0';
  show('quiz');
  renderQuestion();
}

function startTimer(){
  stopTimer();
  tick();
  STATE.tickHandle = setInterval(tick, 1000);
}
function stopTimer(){
  if(STATE.tickHandle){ clearInterval(STATE.tickHandle); STATE.tickHandle=null; }
}
function msToClock(ms){
  const t = Math.max(0, Math.floor(ms/1000));
  const m = Math.floor(t/60).toString().padStart(2,'0');
  const s = (t%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}
function tick(){
  const remain = STATE.deadline - Date.now();
  els.hudTimer.textContent = msToClock(remain);
  if(remain <= 0){
    finishQuiz(true);
  }
}

function renderQuestion(){
  const q = STATE.order[STATE.index];
  els.hudIndex.textContent = STATE.index+1;
  els.qText.textContent = q.domanda;
  els.qExplain.classList.add('hidden');
  els.qExplain.textContent = '';
  els.qOptions.innerHTML = '';

  q.opzioni.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.addEventListener('click', () => chooseAnswer(i));
    els.qOptions.appendChild(btn);
  });
  els.btnNext.disabled = true;
}

function chooseAnswer(i){
  const q = STATE.order[STATE.index];
  const isCorrect = i === q.corretta;
  const children = Array.from(els.qOptions.children);
  children.forEach((b, idx)=>{
    if(idx===q.corretta){ b.classList.add('correct'); }
    if(idx===i && !isCorrect){ b.classList.add('wrong'); }
    b.disabled = true;
  });

  if(isCorrect) STATE.correct++;
  els.hudCorrect.textContent = STATE.correct.toString();

  const answer = {
    chosen: i,
    correctIndex: q.corretta,
    isCorrect,
    explanation: q.spiegazione,
    question: q
  };
  STATE.answers.push(answer);

  if(STATE.mode === 'allenamento'){
    els.qExplain.textContent = (isCorrect? 'Corretto! ' : 'Sbagliato. ') + q.spiegazione;
    els.qExplain.classList.remove('hidden');
    els.btnNext.disabled = false;
  } else {
    els.btnNext.disabled = false;
  }
}

function nextQuestion(){
  if(STATE.index < STATE.total-1){
    STATE.index++;
    renderQuestion();
  } else {
    finishQuiz(false);
  }
}

function finishQuiz(fromTimer){
  stopTimer();
  // Fill results
  const score = Math.round((STATE.correct/STATE.total)*100);
  els.resScore.textContent = score.toString();
  els.resCorrect.textContent = STATE.correct.toString();
  els.resTotal.textContent = STATE.total.toString();

  const spentMs = Date.now() - STATE.startedAt;
  els.resTime.textContent = msToClock(spentMs);

  // Stats update
  updateStats(score);

  // Build review
  els.resList.innerHTML = '';
  STATE.answers.forEach((a, idx)=>{
    const div = document.createElement('div');
    div.className = 'item';
    const chosenText = a.question.opzioni[a.chosen];
    const okText = a.question.opzioni[a.correctIndex];
    div.innerHTML = `
      <div class="q"><strong>${idx+1}.</strong> ${a.question.domanda}</div>
      <div class="${a.isCorrect?'a':'x'}">Tua risposta: ${chosenText ?? '—'}</div>
      ${a.isCorrect ? '' : `<div class="a">Corretto: ${okText}</div>`}
      <div class="explain">${a.explanation}</div>
    `;
    els.resList.appendChild(div);
  });

  show('result');
}

function updateStats(score){
  const key = 'oss_stats_v1';
  const now = new Date().toISOString();
  const prev = JSON.parse(localStorage.getItem(key) || '{"runs":[]}');
  prev.runs.push({
    date: now,
    mode: STATE.mode,
    category: STATE.category,
    total: STATE.total,
    score,
    correct: STATE.correct
  });
  localStorage.setItem(key, JSON.stringify(prev));
}

function renderStats(){
  const key = 'oss_stats_v1';
  const data = JSON.parse(localStorage.getItem(key) || '{"runs":[]}');
  if(!data.runs.length){
    els.statsContent.innerHTML = '<p>Nessuna statistica ancora. Completa un quiz per vedere i risultati.</p>';
    return;
  }
  const avg = Math.round(data.runs.reduce((a,r)=>a+r.score,0)/data.runs.length);
  const last = data.runs[data.runs.length-1];
  const byMode = data.runs.reduce((acc,r)=>{acc[r.mode]=(acc[r.mode]||[]);acc[r.mode].push(r.score);return acc;},{});
  const avgMode = Object.entries(byMode).map(([m,list])=>`${m}: ${Math.round(list.reduce((a,b)=>a+b,0)/list.length)}%`).join(' • ');

  els.statsContent.innerHTML = `
    <p>Tentativi: <strong>${data.runs.length}</strong> • Media: <strong>${avg}%</strong></p>
    <p>Ultimo: <strong>${last.score}%</strong> (${last.mode}, ${last.total} domande)</p>
    <p>Per modalità → ${avgMode}</p>
  `;
}

// Import/Export domande
async function exportDomande(){
  const blob = new Blob([JSON.stringify(QUESTIONS, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'domande.json';
  a.click();
  setTimeout(()=> URL.revokeObjectURL(url), 1000);
}
async function importDomande(){
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'application/json';
  inp.onchange = async (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const text = await file.text();
    try{
      const arr = JSON.parse(text);
      if(!Array.isArray(arr)) throw new Error('Formato non valido');
      localStorage.setItem('domande_custom', JSON.stringify(arr));
      QUESTIONS = arr;
      populateCategories();
      alert('Domande importate!');
    }catch(err){
      alert('Errore nel file: ' + err.message);
    }
  };
  inp.click();
}

// PWA install prompt
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault(); deferredPrompt = e;
  els.btnInstall.classList.remove('hidden');
});
els.btnInstall?.addEventListener('click', async ()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  els.btnInstall.classList.add('hidden');
});

// Events
els.btnStart.addEventListener('click', startQuiz);
els.btnNext.addEventListener('click', nextQuestion);
els.btnQuit.addEventListener('click', ()=>show('home'));
els.btnAgain.addEventListener('click', ()=>{ show('home'); });
els.btnHome.addEventListener('click', ()=>show('home'));
els.btnHome2.addEventListener('click', ()=>show('home'));
els.btnStats.addEventListener('click', ()=>{ renderStats(); show('stats'); });
els.btnImport.addEventListener('click', importDomande);
els.btnExport.addEventListener('click', exportDomande);
els.btnClearStats.addEventListener('click', ()=>{ localStorage.removeItem('oss_stats_v1'); renderStats(); });

// Load
loadQuestions();
