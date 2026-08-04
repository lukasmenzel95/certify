/* GCP ACE Practice Quiz — app logic. Vanilla JS, backed by /api (Vercel + Redis). */

const TOPIC_NAMES = {
  "resource-hierarchy": "Resource Hierarchy & Org Policy",
  "iam": "IAM Fundamentals",
  "service-accounts": "Service Accounts",
  "apis-quotas-billing": "APIs, Quotas & Billing",
  "gcp-interfaces": "GCP Interfaces & Tooling",
  "app-engine": "App Engine",
  "cloud-run-functions": "Cloud Run & Cloud Functions",
  "compute-engine": "Compute Engine",
  "instance-groups": "Instance Templates & MIGs",
  "gke-kubernetes": "GKE & Kubernetes",
  "managed-databases": "Managed Databases",
  "bigtable-alloydb-storage": "Bigtable, AlloyDB & File Storage",
  "bigquery-pubsub": "BigQuery, Firebase & Pub/Sub",
  "block-storage": "Block Storage",
  "cloud-storage": "Cloud Storage",
  "vpc-networking": "VPC Networking",
  "load-balancing": "Load Balancing",
  "advanced-networking": "Advanced Networking",
  "vm-manager-access": "VM Manager & Compute Access",
  "compute-hardening": "Compute Hardening & Specialized Instances",
  "infrastructure-as-code": "Infrastructure as Code",
  "cloud-operations": "Cloud Operations Suite",
  "cloud-identity-iam-ops": "Cloud Identity & IAM Ops",
  "data-analytics-etl": "Data Analytics & ETL",
  "specialized-platform": "Specialized Platform Services"
};

const QMAP = {}; // id -> question object, built at init
QUESTION_BANK.forEach(q => QMAP[q.id] = q);

// A question's "source": real Google sample questions (official:true), third-party practice
// sites (origin set), or ours — questions with neither flag are AI-generated/custom.
const SOURCE_NAMES = {
  "official": "Official Google Sample",
  "ai-generated": "AI-Generated (Custom)",
  "ExamTopics": "ExamTopics",
  "certificationexams.pro": "certificationexams.pro"
};
const SOURCE_ORDER = ["official", "ai-generated", "ExamTopics", "certificationexams.pro"];
function sourceOf(q){ return q.official ? "official" : (q.origin || "ai-generated"); }
function sourceLabel(s){ return SOURCE_NAMES[s] || s; }
const ALL_SOURCES = [...new Set(QUESTION_BANK.map(sourceOf))].sort((a,b)=>{
  const ia = SOURCE_ORDER.indexOf(a), ib = SOURCE_ORDER.indexOf(b);
  return (ia===-1?999:ia) - (ib===-1?999:ib);
});

// Some browsers/security settings restrict localStorage for file:// pages.
// storageAvailable() probes this once; if blocked, credentials can't be remembered
// across visits (user has to log in every time) and we surface a warning banner.
function storageAvailable(){
  try{
    const k = "__gcpAceProbe__";
    localStorage.setItem(k, "1");
    localStorage.removeItem(k);
    return true;
  }catch(e){ return false; }
}
const STORAGE_OK = storageAvailable();

// state.attempts: [{qid, tags, correct: true|false|null, skipped: bool, ts}]
// state.runs: [{ts, total, correct, skipped, tags}]
let state = { attempts: [], runs: [] };

// ---------------- auth ----------------
const USER_STORAGE_KEY = "gcpAceUserV1";
let currentUser = null; // {name, pin} — kept in memory + localStorage after login, re-sent on every save

function getStoredUser(){
  if(!STORAGE_OK) return null;
  try{
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed.name || !parsed.pin) return null;
    return parsed;
  }catch(e){ return null; }
}
function storeUser(user){
  if(!STORAGE_OK) return;
  try{ localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user)); }catch(e){}
}
function clearStoredUser(){
  if(!STORAGE_OK) return;
  try{ localStorage.removeItem(USER_STORAGE_KEY); }catch(e){}
}

async function attemptLogin(name, pin){
  let res;
  try{
    res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, pin })
    });
  }catch(e){
    return { ok:false, error: "Couldn't reach the server. Check your connection and try again." };
  }
  const data = await res.json().catch(()=>({}));
  if(!res.ok) return { ok:false, error: data.error || `Login failed (${res.status})` };
  return { ok:true, data };
}

function showLoginView(prefillName){
  views.forEach(v => document.getElementById("view-"+v).classList.add("hidden"));
  document.getElementById("view-login").classList.remove("hidden");
  document.body.classList.remove("authed");
  document.getElementById("loginError").classList.add("hidden");
  document.getElementById("loginName").value = prefillName || "";
  document.getElementById("loginPin").value = "";
}

function enterApp(name, pin, serverState){
  currentUser = { name, pin };
  storeUser(currentUser);
  state = { attempts: serverState.attempts || [], runs: serverState.runs || [] };
  document.getElementById("view-login").classList.add("hidden");
  document.body.classList.add("authed");
  document.getElementById("loggedInAs").textContent = name;
  const pendingSlug = typeof hashChapterSlug === "function" ? hashChapterSlug() : null;
  showView(pendingSlug ? "chapters" : "home");
}

document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const name = document.getElementById("loginName").value.trim();
  const pin = document.getElementById("loginPin").value.trim();
  const errBox = document.getElementById("loginError");
  errBox.classList.add("hidden");
  if(!name || !/^\d{4}$/.test(pin)){
    errBox.textContent = "Enter a name and a 4-digit PIN.";
    errBox.classList.remove("hidden");
    return;
  }
  const submitBtn = document.getElementById("loginSubmitBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in…";
  const result = await attemptLogin(name, pin);
  submitBtn.disabled = false;
  submitBtn.textContent = "Enter →";
  if(!result.ok){
    errBox.textContent = result.error;
    errBox.classList.remove("hidden");
    return;
  }
  enterApp(result.data.name, pin, result.data);
});

document.getElementById("logoutBtn").addEventListener("click", ()=>{
  if(!confirm("Switch user? You'll need your name and PIN to sign back in.")) return;
  currentUser = null;
  clearStoredUser();
  state = { attempts: [], runs: [] };
  showLoginView();
});

// ---------------- state sync ----------------
// Saves are chained sequentially (never overlapping) and queued on failure so a dropped
// request isn't silently lost — the sync indicator surfaces failures and lets the user retry.
let saveChain = Promise.resolve();
let failedEvents = [];

function setSyncStatus(mode){
  const el = document.getElementById("syncIndicator");
  el.classList.toggle("hidden", mode === "idle");
  el.classList.toggle("sync-error", mode === "error");
  el.textContent = mode === "syncing" ? "Syncing…" : mode === "error" ? "⚠ Sync failed — tap to retry" : "";
}

async function postStateEvent(type, payload){
  const res = await fetch("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: currentUser.name, pin: currentUser.pin, event: { type, payload } })
  });
  if(!res.ok) throw new Error("save failed " + res.status);
}

function saveEvent(type, payload){
  const entry = { type, payload: payload || {} };
  failedEvents.push(entry);
  saveChain = saveChain.then(async ()=>{
    setSyncStatus("syncing");
    // opportunistically flush anything still pending from earlier failed saves first, in order
    for(const older of failedEvents.filter(e => e !== entry)){
      try{
        await postStateEvent(older.type, older.payload);
        failedEvents = failedEvents.filter(e => e !== older);
      }catch(e){ /* still failing — leave queued */ }
    }
    try{
      await postStateEvent(entry.type, entry.payload);
      failedEvents = failedEvents.filter(e => e !== entry);
    }catch(e){ /* leave entry queued */ }
    setSyncStatus(failedEvents.length ? "error" : "idle");
  });
  return saveChain;
}

function retryFailedEvents(){
  if(failedEvents.length === 0) return;
  saveChain = saveChain.then(async ()=>{
    setSyncStatus("syncing");
    for(const e of failedEvents.slice()){
      try{
        await postStateEvent(e.type, e.payload);
        failedEvents = failedEvents.filter(x => x !== e);
      }catch(err){ /* still failing — leave queued */ }
    }
    setSyncStatus(failedEvents.length ? "error" : "idle");
  });
}
document.getElementById("syncIndicator").addEventListener("click", retryFailedEvents);

function exportState(){
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gcp-ace-quiz-progress.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function importStateFromFile(file){
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const parsed = JSON.parse(reader.result);
      if(!parsed.attempts || !parsed.runs) throw new Error("bad shape");
      state = { attempts: parsed.attempts, runs: parsed.runs };
      renderStats();
      parsed.attempts.forEach(a => saveEvent("attempt", a));
      parsed.runs.forEach(r => saveEvent("run", r));
      alert(`Progress imported and syncing ${parsed.attempts.length} attempts, ${parsed.runs.length} runs to your account.`);
    }catch(e){ alert("Couldn't read that file — is it a gcp-ace-quiz-progress.json export?"); }
  };
  reader.readAsText(file);
}

// ---------------- derived stats ----------------
// Skipped attempts are tracked separately and excluded from correct/wrong tallies so
// stats aggregation never counts a skip as a wrong answer.
function perQuestionStats(){
  const m = {};
  state.attempts.forEach(a=>{
    if(!m[a.qid]) m[a.qid] = { seen:0, correct:0, wrong:0, skipped:0, streak:0 };
    const s = m[a.qid];
    if(a.skipped){ s.skipped++; s.streak = 0; return; }
    s.seen++;
    if(a.correct){ s.correct++; s.streak++; } else { s.wrong++; s.streak = 0; }
  });
  return m;
}
function perTopicStats(){
  const m = {};
  Object.keys(TOPIC_NAMES).forEach(t => m[t] = { seen:0, correct:0, skipped:0 });
  state.attempts.forEach(a=>{
    (a.tags||[]).forEach(t=>{
      if(!m[t]) m[t] = { seen:0, correct:0, skipped:0 };
      if(a.skipped){ m[t].skipped++; return; }
      m[t].seen++;
      if(a.correct) m[t].correct++;
    });
  });
  return m;
}
function perSourceStats(){
  const m = {};
  state.attempts.forEach(a=>{
    const q = QMAP[a.qid];
    if(!q) return; // question removed from the bank since this attempt was recorded
    const s = sourceOf(q);
    if(!m[s]) m[s] = { seen:0, correct:0, skipped:0 };
    if(a.skipped){ m[s].skipped++; return; }
    m[s].seen++;
    if(a.correct) m[s].correct++;
  });
  return m;
}

// ---------------- view switching ----------------
const views = ["home","quiz","results","stats","bank","chapters","learn"];
function showView(name){
  views.forEach(v=>{
    document.getElementById("view-"+v).classList.toggle("hidden", v!==name);
  });
  document.querySelectorAll(".tab-btn").forEach(b=>{
    b.classList.toggle("active", b.dataset.view===name);
  });
  if(name==="stats") renderStats();
  if(name==="bank") renderBank();
  if(name==="home") renderHome();
  if(name==="chapters") renderChapters();
  if(name==="learn") renderLearn();
}
document.querySelectorAll(".tab-btn").forEach(b=>{
  b.addEventListener("click", ()=>showView(b.dataset.view));
});

// ---------------- theme ----------------
const themeBtn = document.getElementById("themeToggle");
function applyTheme(t){
  document.documentElement.setAttribute("data-theme", t);
  themeBtn.textContent = t==="dark" ? "☀️" : "🌙";
  if(STORAGE_OK){ try{ localStorage.setItem("gcpAceTheme", t); }catch(e){} }
}
function prefersDark(){
  try{ return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches; }
  catch(e){ return false; }
}
applyTheme((STORAGE_OK && localStorage.getItem("gcpAceTheme")) || (prefersDark() ? "dark":"light"));
themeBtn.addEventListener("click", ()=>{
  const cur = document.documentElement.getAttribute("data-theme");
  applyTheme(cur==="dark" ? "light" : "dark");
});

// ---------------- HOME / SETUP ----------------
let selectedTopics = new Set(Object.keys(TOPIC_NAMES));
let selectedSources = new Set(ALL_SOURCES);
let selectedMode = "random";

const MODE_HINTS = {
  random: "Pulls a random mix from every selected topic.",
  weak: "Prioritizes topics where your accuracy is lowest — the review Cowork nags you about.",
  missed: "Only pulls questions you've previously answered incorrectly at least once.",
  unseen: "Prioritizes questions you haven't attempted yet, filling in with random ones if needed."
};

function renderHome(){
  document.getElementById("bankCount").textContent = QUESTION_BANK.length;
  document.getElementById("topicCount").textContent = Object.keys(TOPIC_NAMES).length;

  const counts = {};
  QUESTION_BANK.forEach(q => q.tags.forEach(t => counts[t]=(counts[t]||0)+1));

  const grid = document.getElementById("topicFilters");
  grid.innerHTML = "";
  Object.keys(TOPIC_NAMES).forEach(slug=>{
    const label = document.createElement("label");
    label.className = "topic-chip";
    label.innerHTML = `<input type="checkbox" data-topic="${slug}" ${selectedTopics.has(slug)?"checked":""}>
      <span>${TOPIC_NAMES[slug]}</span><span class="cnt">${counts[slug]||0}</span>`;
    grid.appendChild(label);
  });
  grid.querySelectorAll("input[type=checkbox]").forEach(cb=>{
    cb.addEventListener("change", ()=>{
      const t = cb.dataset.topic;
      if(cb.checked) selectedTopics.add(t); else selectedTopics.delete(t);
    });
  });

  const srcCounts = {};
  QUESTION_BANK.forEach(q => { const s = sourceOf(q); srcCounts[s] = (srcCounts[s]||0)+1; });
  const srcGrid = document.getElementById("sourceFilters");
  srcGrid.innerHTML = "";
  ALL_SOURCES.forEach(s=>{
    const label = document.createElement("label");
    label.className = "topic-chip";
    label.innerHTML = `<input type="checkbox" data-source="${s}" ${selectedSources.has(s)?"checked":""}>
      <span>${sourceLabel(s)}</span><span class="cnt">${srcCounts[s]||0}</span>`;
    srcGrid.appendChild(label);
  });
  srcGrid.querySelectorAll("input[type=checkbox]").forEach(cb=>{
    cb.addEventListener("change", ()=>{
      const s = cb.dataset.source;
      if(cb.checked) selectedSources.add(s); else selectedSources.delete(s);
    });
  });

  document.getElementById("numQuestions").max = QUESTION_BANK.length;
}

document.getElementById("topicAllBtn").addEventListener("click", ()=>{
  selectedTopics = new Set(Object.keys(TOPIC_NAMES));
  renderHome();
});
document.getElementById("topicNoneBtn").addEventListener("click", ()=>{
  selectedTopics = new Set();
  renderHome();
});
document.getElementById("sourceAllBtn").addEventListener("click", ()=>{
  selectedSources = new Set(ALL_SOURCES);
  renderHome();
});
document.getElementById("sourceNoneBtn").addEventListener("click", ()=>{
  selectedSources = new Set();
  renderHome();
});

document.querySelectorAll(".mode-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll(".mode-btn").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    selectedMode = btn.dataset.mode;
    document.getElementById("modeHint").textContent = MODE_HINTS[selectedMode];
  });
});

document.getElementById("startBtn").addEventListener("click", ()=>{
  const n = Math.max(1, parseInt(document.getElementById("numQuestions").value, 10) || 15);
  const questions = buildRun(n, selectedMode, selectedTopics, selectedSources);
  if(questions.length===0){
    alert("No questions match your current filters. Try selecting more topics or sources.");
    return;
  }
  startRun(questions);
});

function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function buildRun(n, mode, topics, sources){
  let pool = QUESTION_BANK.filter(q => q.tags.some(t=>topics.has(t)) && sources.has(sourceOf(q)));
  const qStats = perQuestionStats();
  const tStats = perTopicStats();

  if(mode==="missed"){
    pool = pool.filter(q => qStats[q.id] && qStats[q.id].wrong > 0);
  } else if(mode==="unseen"){
    const unseen = pool.filter(q => !qStats[q.id]);
    const seen = pool.filter(q => qStats[q.id]);
    pool = shuffle(unseen).concat(shuffle(seen));
    return pool.slice(0, n);
  } else if(mode==="weak"){
    // rank topics by accuracy ascending (min 3 attempts to count, else treat as needing practice)
    const ranked = Object.keys(TOPIC_NAMES)
      .filter(t=>topics.has(t))
      .map(t=>{
        const s = tStats[t] || {seen:0,correct:0};
        const acc = s.seen>=3 ? s.correct/s.seen : -1; // -1 = never practiced enough, prioritize
        return {t, acc};
      })
      .sort((a,b)=>a.acc-b.acc);
    const weakTopics = new Set(ranked.slice(0, Math.max(3, Math.ceil(ranked.length/2))).map(r=>r.t));
    const weakPool = pool.filter(q => q.tags.some(t=>weakTopics.has(t)));
    pool = weakPool.length >= n ? weakPool : pool; // fallback if not enough weak questions
  }

  return shuffle(pool).slice(0, Math.min(n, pool.length));
}

// ---------------- QUIZ RUNTIME ----------------
// run.answers[i] mirrors run.questions[i]:
//   null                                    -> not yet visited/answered
//   { status:'skipped' }                    -> skipped, can still be answered later via Back
//   { status:'correct'|'incorrect', selected:[...] } -> answered (final for this run)
let run = null;
let actionBusy = false;

function startRun(questions){
  run = { questions, index:0, answers: new Array(questions.length).fill(null), selected: [] };
  showView("quiz");
  renderQuestion();
}

function renderQuestion(){
  const q = run.questions[run.index];
  const existing = run.answers[run.index];
  run.selected = (existing && existing.selected) ? existing.selected.slice() : [];

  document.getElementById("qPosition").textContent = `Question ${run.index+1} / ${run.questions.length}`;
  document.getElementById("progressFill").style.width = `${(run.index/run.questions.length)*100}%`;
  const topicLabel = (q.tags||[]).map(t=>TOPIC_NAMES[t]||t).join(", ");
  const originLabel = q.official ? " · Official sample" : (q.origin ? ` · ${q.origin}` : "");
  document.getElementById("qTopicBadge").textContent = topicLabel + originLabel;

  const recorded = run.answers.filter(a => a && a.status!=='skipped');
  const correctSoFar = recorded.filter(a=>a.status==='correct').length;
  document.getElementById("qScoreLive").textContent = `Score: ${correctSoFar}/${recorded.length}`;

  const typeLabel = q.type==="multi" ? "Select ALL that apply" : q.type==="truefalse" ? "True or False" : "Select one answer";
  document.getElementById("qTypeHint").textContent = typeLabel + (existing && existing.status==='skipped' ? " · previously skipped" : "");
  document.getElementById("qText").textContent = q.question;

  const optWrap = document.getElementById("qOptions");
  optWrap.innerHTML = "";
  q.options.forEach((opt, i)=>{
    const el = document.createElement("div");
    el.className = "option";
    el.dataset.index = i;
    const key = String.fromCharCode(65+i);
    el.innerHTML = `<span class="opt-key">${key}</span><span class="opt-text">${opt}</span>`;
    el.addEventListener("click", ()=> toggleOption(i, q.type));
    optWrap.appendChild(el);
  });

  document.getElementById("backBtn").disabled = run.index === 0;

  const isAnswered = existing && existing.status !== 'skipped';
  if(isAnswered){
    const els = [...optWrap.children];
    els.forEach((el,i)=>{
      el.classList.add("disabled");
      if(q.answer.includes(i)) el.classList.add("correct");
      else if(existing.selected.includes(i)) el.classList.add("incorrect");
    });
    const banner = document.getElementById("qResultBanner");
    banner.textContent = existing.status==='correct' ? "✓ Correct" : "✗ Not quite";
    banner.className = "result-banner " + (existing.status==='correct' ? "good":"bad");
    document.getElementById("qExplainText").textContent = q.explanation;
    document.getElementById("qExplainBox").classList.remove("hidden");
    document.getElementById("checkBtn").classList.add("hidden");
    document.getElementById("skipBtn").classList.add("hidden");
    document.getElementById("nextBtn").classList.remove("hidden");
  } else {
    document.getElementById("qExplainBox").classList.add("hidden");
    document.getElementById("checkBtn").classList.remove("hidden");
    document.getElementById("skipBtn").classList.remove("hidden");
    document.getElementById("nextBtn").classList.add("hidden");
  }
  document.getElementById("nextBtn").textContent = run.index === run.questions.length-1 ? "Finish →" : "Next Question →";
}

function toggleOption(i, type){
  if(document.getElementById("qExplainBox").classList.contains("hidden")===false) return; // already answered
  const optWrap = document.getElementById("qOptions");
  const els = [...optWrap.children];
  if(type==="multi"){
    const idx = run.selected.indexOf(i);
    if(idx>=0){ run.selected.splice(idx,1); els[i].classList.remove("selected"); }
    else { run.selected.push(i); els[i].classList.add("selected"); }
  } else {
    run.selected = [i];
    els.forEach(e=>e.classList.remove("selected"));
    els[i].classList.add("selected");
  }
}

async function withBusy(fn){
  if(actionBusy) return;
  actionBusy = true;
  const checkBtn=document.getElementById("checkBtn"), skipBtn=document.getElementById("skipBtn"),
        nextBtn=document.getElementById("nextBtn"), backBtn=document.getElementById("backBtn");
  checkBtn.disabled = true; skipBtn.disabled = true; nextBtn.disabled = true; backBtn.disabled = true;
  try{
    await fn();
  } finally {
    actionBusy = false;
    checkBtn.disabled = false; skipBtn.disabled = false; nextBtn.disabled = false;
    backBtn.disabled = !run || run.index === 0;
  }
}

document.getElementById("checkBtn").addEventListener("click", ()=>withBusy(checkAnswer));
document.getElementById("skipBtn").addEventListener("click", ()=>withBusy(skipQuestion));
document.getElementById("nextBtn").addEventListener("click", ()=>withBusy(nextQuestion));
document.getElementById("backBtn").addEventListener("click", ()=>{
  if(actionBusy || !run || run.index === 0) return;
  run.index--;
  renderQuestion();
});

function arraysEqualAsSets(a,b){
  if(a.length!==b.length) return false;
  const sa = [...a].sort(), sb=[...b].sort();
  return sa.every((v,i)=>v===sb[i]);
}

async function checkAnswer(){
  const q = run.questions[run.index];
  const existing = run.answers[run.index];
  if(existing && existing.status !== 'skipped') return; // already answered — guard against double-submit
  if(run.selected.length===0){
    alert("Pick an answer first.");
    return;
  }
  const isCorrect = arraysEqualAsSets(run.selected, q.answer);

  const optWrap = document.getElementById("qOptions");
  const els = [...optWrap.children];
  els.forEach((el,i)=>{
    el.classList.add("disabled");
    if(q.answer.includes(i)) el.classList.add("correct");
    else if(run.selected.includes(i)) el.classList.add("incorrect");
  });

  const banner = document.getElementById("qResultBanner");
  banner.textContent = isCorrect ? "✓ Correct" : "✗ Not quite";
  banner.className = "result-banner " + (isCorrect ? "good":"bad");
  document.getElementById("qExplainText").textContent = q.explanation;
  document.getElementById("qExplainBox").classList.remove("hidden");
  document.getElementById("checkBtn").classList.add("hidden");
  document.getElementById("skipBtn").classList.add("hidden");
  document.getElementById("nextBtn").classList.remove("hidden");

  run.answers[run.index] = { status: isCorrect ? 'correct' : 'incorrect', selected: run.selected.slice() };

  const attempt = { qid:q.id, tags:q.tags, correct:isCorrect, skipped:false, ts:Date.now() };
  state.attempts.push(attempt);
  document.getElementById("qScoreLive").textContent =
    `Score: ${run.answers.filter(a=>a && a.status==='correct').length}/${run.answers.filter(a=>a && a.status!=='skipped').length}`;

  await saveEvent('attempt', attempt);
}

async function skipQuestion(){
  const existing = run.answers[run.index];
  if(existing){ await nextQuestion(); return; } // already answered or already skipped — just advance
  const q = run.questions[run.index];
  run.answers[run.index] = { status: 'skipped' };
  const attempt = { qid:q.id, tags:q.tags, correct:null, skipped:true, ts:Date.now() };
  state.attempts.push(attempt);
  await saveEvent('attempt', attempt);
  await nextQuestion();
}

async function nextQuestion(){
  run.index++;
  if(run.index >= run.questions.length){
    await finishRun();
  } else {
    renderQuestion();
  }
}

async function finishRun(){
  document.getElementById("progressFill").style.width = "100%";
  const entries = run.answers.map((a,i)=>({a, q:run.questions[i]})).filter(x=>x.a);
  const answeredEntries = entries.filter(x=>x.a.status!=='skipped');
  const skippedCount = entries.length - answeredEntries.length;
  const total = answeredEntries.length;
  const correct = answeredEntries.filter(x=>x.a.status==='correct').length;

  const runPayload = {
    ts: Date.now(), total, correct, skipped: skippedCount,
    tags: [...new Set(answeredEntries.flatMap(x=>x.q.tags))]
  };
  state.runs.push(runPayload);
  await saveEvent('run', runPayload);

  showView("results");
  const pct = total>0 ? Math.round(correct/total*100) : 0;
  document.getElementById("resultsScore").textContent = total>0
    ? `${correct} / ${total} correct (${pct}%)` + (skippedCount ? ` — ${skippedCount} skipped` : "")
    : `No questions answered — ${skippedCount} skipped`;

  const byTopic = {};
  answeredEntries.forEach(({a,q})=>{
    q.tags.forEach(t=>{
      if(!byTopic[t]) byTopic[t] = {correct:0,total:0};
      byTopic[t].total++;
      if(a.status==='correct') byTopic[t].correct++;
    });
  });
  const bd = document.getElementById("resultsBreakdown");
  bd.innerHTML = "";
  Object.keys(byTopic).sort((a,b)=> (byTopic[a].correct/byTopic[a].total) - (byTopic[b].correct/byTopic[b].total)).forEach(t=>{
    const s = byTopic[t];
    const pct = Math.round(s.correct/s.total*100);
    const row = document.createElement("div");
    row.className = "tb-row";
    row.innerHTML = `<span class="tb-name">${TOPIC_NAMES[t]||t}</span>
      <div class="tb-bar-track"><div class="tb-bar-fill" style="width:${pct}%; background:${pct<60?'var(--red)':pct<85?'var(--yellow)':'var(--green)'}"></div></div>
      <span class="tb-frac">${s.correct}/${s.total}</span>`;
    bd.appendChild(row);
  });
}

document.getElementById("newRunBtn").addEventListener("click", ()=>showView("home"));
document.getElementById("toStatsBtn").addEventListener("click", ()=>showView("stats"));
document.getElementById("reviewMissedBtn").addEventListener("click", ()=>{
  const missedIds = run.answers
    .map((a,i)=> (a && a.status==='incorrect') ? run.questions[i].id : null)
    .filter(Boolean);
  if(missedIds.length===0){ alert("You didn't miss anything this run — nice work!"); return; }
  const qs = missedIds.map(id=>QMAP[id]).filter(Boolean);
  startRun(shuffle(qs));
});

// ---------------- STATS VIEW ----------------
function renderStats(){
  const qStats = perQuestionStats();
  const tStats = perTopicStats();

  const answeredAttempts = state.attempts.filter(a=>!a.skipped);
  const skippedAttempts = state.attempts.filter(a=>a.skipped);
  document.getElementById("statTotalAttempts").textContent = answeredAttempts.length;
  const totalCorrect = answeredAttempts.filter(a=>a.correct).length;
  document.getElementById("statAccuracy").textContent = answeredAttempts.length
    ? Math.round(totalCorrect/answeredAttempts.length*100)+"%" : "—";
  document.getElementById("statRuns").textContent = state.runs.length;
  document.getElementById("statMastered").textContent =
    Object.values(qStats).filter(s=>s.streak>=3).length;
  document.getElementById("statSkipped").textContent = skippedAttempts.length;

  // topic list sorted by accuracy ascending (only topics with at least 1 attempt shown first, then unattempted)
  const list = document.getElementById("topicStatsList");
  list.innerHTML = "";
  const rows = Object.keys(TOPIC_NAMES).map(t=>{
    const s = tStats[t] || {seen:0,correct:0};
    const acc = s.seen ? s.correct/s.seen : null;
    return {t, s, acc};
  }).sort((a,b)=>{
    if(a.acc===null && b.acc===null) return 0;
    if(a.acc===null) return 1;
    if(b.acc===null) return -1;
    return a.acc - b.acc;
  });
  rows.forEach(r=>{
    const row = document.createElement("div");
    row.className = "ts-row";
    const pct = r.acc===null ? null : Math.round(r.acc*100);
    const color = pct===null ? "var(--text-muted)" : pct<60?"var(--red)":pct<85?"var(--yellow)":"var(--green)";
    row.innerHTML = `<span class="ts-name">${TOPIC_NAMES[r.t]}</span>
      <div class="ts-bar-track"><div class="ts-bar-fill" style="width:${pct||0}%; background:${color}"></div></div>
      <span class="ts-pct" style="color:${color}">${pct===null?"—":pct+"%"}</span>
      <span class="ts-n">${r.s.correct}/${r.s.seen} tries</span>
      <button class="ts-practice" data-topic="${r.t}">Practice</button>`;
    list.appendChild(row);
  });
  list.querySelectorAll(".ts-practice").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const t = btn.dataset.topic;
      const qs = QUESTION_BANK.filter(q=>q.tags.includes(t));
      const n = Math.min(10, qs.length);
      startRun(shuffle(qs).slice(0,n));
    });
  });

  // accuracy by source (no topic breakdown needed — just overall accuracy per source)
  const srcStats = perSourceStats();
  const srcList = document.getElementById("sourceStatsList");
  srcList.innerHTML = "";
  ALL_SOURCES.map(s=>{
    const st = srcStats[s] || {seen:0, correct:0};
    const acc = st.seen ? st.correct/st.seen : null;
    return {s, st, acc};
  }).sort((a,b)=>{
    if(a.acc===null && b.acc===null) return 0;
    if(a.acc===null) return 1;
    if(b.acc===null) return -1;
    return a.acc - b.acc;
  }).forEach(r=>{
    const row = document.createElement("div");
    row.className = "ts-row";
    const pct = r.acc===null ? null : Math.round(r.acc*100);
    const color = pct===null ? "var(--text-muted)" : pct<60?"var(--red)":pct<85?"var(--yellow)":"var(--green)";
    row.innerHTML = `<span class="ts-name">${sourceLabel(r.s)}</span>
      <div class="ts-bar-track"><div class="ts-bar-fill" style="width:${pct||0}%; background:${color}"></div></div>
      <span class="ts-pct" style="color:${color}">${pct===null?"—":pct+"%"}</span>
      <span class="ts-n">${r.st.correct}/${r.st.seen} tries</span>`;
    srcList.appendChild(row);
  });

  // missed questions list
  const missedList = document.getElementById("missedList");
  missedList.innerHTML = "";
  const missedRanked = Object.keys(qStats)
    .map(id=>({id, ...qStats[id]}))
    .filter(s=>s.wrong>0)
    .sort((a,b)=> b.wrong-a.wrong)
    .slice(0,10);
  if(missedRanked.length===0){
    missedList.innerHTML = `<p class="muted">No misses logged yet — go run a quiz.</p>`;
  }
  missedRanked.forEach(m=>{
    const q = QMAP[m.id];
    if(!q) return;
    const row = document.createElement("div");
    row.className = "missed-row";
    row.innerHTML = `<span class="mr-text">${q.question.slice(0,110)}${q.question.length>110?"…":""}</span>
      <span class="mr-count">${m.wrong} miss${m.wrong>1?"es":""}</span>`;
    missedList.appendChild(row);
  });

  document.getElementById("practiceMissedFromStats").onclick = ()=>{
    const ids = missedRanked.map(m=>m.id);
    if(ids.length===0){ alert("Nothing to review yet."); return; }
    const qs = ids.map(id=>QMAP[id]).filter(Boolean);
    startRun(shuffle(qs));
  };

  // recent runs
  const runsList = document.getElementById("runsHistory");
  runsList.innerHTML = "";
  if(state.runs.length===0){
    runsList.innerHTML = `<p class="muted">No runs yet.</p>`;
  }
  state.runs.slice().reverse().slice(0,20).forEach(r=>{
    const row = document.createElement("div");
    row.className = "run-row";
    const d = new Date(r.ts);
    const pct = r.total>0 ? Math.round(r.correct/r.total*100) : 0;
    row.innerHTML = `<span>${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
      <span>${r.correct}/${r.total} (${pct}%)${r.skipped ? ` · ${r.skipped} skipped` : ""}</span>`;
    runsList.appendChild(row);
  });
}

document.getElementById("resetStatsBtn").addEventListener("click", async ()=>{
  if(confirm("This clears all quiz history and stats permanently. Continue?")){
    state = { attempts: [], runs: [] };
    renderStats();
    await saveEvent('reset', {});
  }
});

// ---------------- QUESTION BANK BROWSER ----------------
// Topic folders start collapsed (there are 300+ questions); expanded state lives only
// for the session so re-opening the tab starts fresh, but stays put while you browse.
let bankExpandedTopics = new Set();
function renderBank(){
  const wrap = document.getElementById("bankList");
  wrap.innerHTML = "";
  Object.keys(TOPIC_NAMES).forEach(t=>{
    const qs = QUESTION_BANK.filter(q=>q.tags.includes(t));
    if(qs.length===0) return;
    const group = document.createElement("div");
    group.className = "bank-topic-group" + (bankExpandedTopics.has(t) ? "" : " collapsed");
    const heading = document.createElement("h3");
    heading.className = "bank-topic-toggle";
    heading.innerHTML = `<span class="bt-chevron">▶</span> ${TOPIC_NAMES[t]} <span class="hint">(${qs.length})</span>`;
    heading.addEventListener("click", ()=>{
      const collapsed = group.classList.toggle("collapsed");
      if(collapsed) bankExpandedTopics.delete(t); else bankExpandedTopics.add(t);
    });
    group.appendChild(heading);
    const body = document.createElement("div");
    body.className = "bank-topic-body";
    qs.forEach(q=>{
      const item = document.createElement("div");
      item.className = "bank-q";
      const correctText = q.answer.map(i=>String.fromCharCode(65+i)+". "+q.options[i]).join(" | ");
      const originTag = q.official ? '<span class="official-tag">OFFICIAL</span>' : (q.origin ? `<span class="origin-tag">${q.origin}</span>` : '');
      item.innerHTML = `<div class="bq-text">${originTag}${q.question}</div>
        <div class="bq-answer">Answer: ${correctText}<br><br>${q.explanation}</div>`;
      item.addEventListener("click", ()=>item.classList.toggle("open"));
      body.appendChild(item);
    });
    group.appendChild(body);
    wrap.appendChild(group);
  });
}
document.getElementById("bankExpandAllBtn").addEventListener("click", ()=>{
  bankExpandedTopics = new Set(Object.keys(TOPIC_NAMES));
  renderBank();
});
document.getElementById("bankCollapseAllBtn").addEventListener("click", ()=>{
  bankExpandedTopics = new Set();
  renderBank();
});

// ---------------- backup controls ----------------
document.getElementById("exportBtn").addEventListener("click", exportState);
document.getElementById("importInput").addEventListener("change", (e)=>{
  if(e.target.files && e.target.files[0]) importStateFromFile(e.target.files[0]);
});

// ---------------- init ----------------
async function boot(){
  if(!STORAGE_OK){
    document.getElementById("storageWarning").classList.remove("hidden");
  }
  const stored = getStoredUser();
  if(stored){
    const result = await attemptLogin(stored.name, stored.pin);
    if(result.ok){
      enterApp(result.data.name, stored.pin, result.data);
      return;
    }
    clearStoredUser();
    showLoginView(result.error && result.error.includes("PIN") ? stored.name : undefined);
    return;
  }
  showLoginView();
}
boot();
