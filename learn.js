/* Learn tab — adaptive cram engine.

   Reads live quiz history from app.js's `state.attempts`, so it re-tailors itself
   every time you answer anything anywhere in the app. Nothing here is hardcoded to
   a snapshot.

   Three ideas do the work:

   1. PRIORITY, not accuracy. Raw accuracy lies when n is small — 1/1 on a topic
      reads as "100%" but tells you nothing. We rank by a Wilson 80% lower bound on
      the true score, multiplied by that topic's share of the question bank and a
      penalty for how much of the bank you've never seen. That is an estimate of
      exam points at risk, which is the thing actually worth optimising.

   2. SCHEDULING CLAMPED TO THE EXAM. Day-scale spaced repetition is pointless with
      48 hours left, so intervals are minutes-to-hours and never extend past the
      exam datetime.

   3. HIGH-CONFIDENCE WRONG IS THE GOLD SEAM. Items you were sure about and still
      missed get their own lane. They're where the cheapest points are, and normal
      review buries them.
*/

// ---------------------------------------------------------------- persistence
function learnKey(){
  return "gcpAceLearn:" + (currentUser && currentUser.name ? currentUser.name : "anon");
}
let learnState = { sched:{}, cfg:null, log:[], flags:{} };

function loadLearn(){
  if(!STORAGE_OK) return;
  try{
    const raw = localStorage.getItem(learnKey());
    if(raw){
      const p = JSON.parse(raw);
      learnState = {
        sched: p.sched || {}, cfg: p.cfg || null,
        log: p.log || [], flags: p.flags || {}
      };
    }
  }catch(e){}
}
function saveLearn(){
  if(!STORAGE_OK) return;
  try{ localStorage.setItem(learnKey(), JSON.stringify(learnState)); }catch(e){}
}

function learnCfg(){
  if(!learnState.cfg){
    const end = new Date(Date.now() + 2*24*3600*1000);
    end.setHours(9,0,0,0);
    learnState.cfg = { examTs: end.getTime(), budgetMin: 8*60 };
  }
  return learnState.cfg;
}

// ---------------------------------------------------------------- statistics
// Wilson score lower bound. With n=1 and 1 correct this returns ~0.34, not 1.0 —
// which is the entire point: one right answer is not evidence of mastery.
function wilsonLow(ok, n, z){
  if(!n) return 0;
  z = z || 1.2816; // 80% one-sided
  const p = ok/n, d = 1 + z*z/n;
  const c = (p + z*z/(2*n))/d;
  const m = z*Math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d;
  return Math.max(0, c - m);
}

function bankCounts(){
  const c = {};
  QUESTION_BANK.forEach(q => (q.tags||[]).forEach(t => c[t] = (c[t]||0)+1));
  return c;
}

/* One row per topic:
     acc      raw accuracy (shown, but not used for ranking)
     lo       Wilson lower bound — our honest estimate of what you'd score
     cov      fraction of that topic's questions you've ever attempted
     share    that topic's share of the whole bank
     risk     estimated share of total exam points at risk
     mins     allocated study minutes from your budget                       */
function learnModel(){
  const bank = bankCounts();
  const total = Object.values(bank).reduce((a,b)=>a+b,0);
  const agg = {}, seenQ = {};
  (state.attempts||[]).forEach(a=>{
    if(a.skipped) return;
    (a.tags||[]).forEach(t=>{
      if(!agg[t]) { agg[t] = {n:0, ok:0}; seenQ[t] = new Set(); }
      agg[t].n++; if(a.correct) agg[t].ok++;
      seenQ[t].add(a.qid);
    });
  });

  const rows = Object.keys(TOPIC_NAMES).map(t=>{
    const s = agg[t] || {n:0, ok:0};
    const cnt = bank[t] || 0;
    const cov = cnt ? (seenQ[t] ? seenQ[t].size : 0)/cnt : 0;
    const lo = wilsonLow(s.ok, s.n);
    const share = total ? cnt/total : 0;
    // points at risk, inflated by how much of the topic is still unexplored
    const risk = share * (1-lo) * (1 + 0.5*(1-cov));
    return {
      t, name: TOPIC_NAMES[t], n:s.n, ok:s.ok,
      acc: s.n ? s.ok/s.n : null, lo, cov, share, risk,
      bank: cnt, seen: seenQ[t] ? seenQ[t].size : 0
    };
  });

  const totRisk = rows.reduce((a,r)=>a+r.risk, 0) || 1;
  const budget = learnCfg().budgetMin;
  rows.forEach(r => r.mins = Math.round(budget * r.risk/totRisk));
  rows.sort((a,b)=>b.risk-a.risk);
  return rows;
}

/* Projected exam score = sum over topics of (share x lower-bound score).
   Deliberately pessimistic — it's a floor, not a prediction. */
function projectedScore(rows){
  return rows.reduce((a,r)=> a + r.share*r.lo, 0);
}

// ---------------------------------------------------------------- scheduler
// FSRS-shaped but compressed: stability is measured in minutes and hard-capped at
// the exam, because an interval that lands after the exam teaches you nothing.
const GRADE = { AGAIN:0, HARD:1, GOOD:2, EASY:3 };

function schedFor(id){
  return learnState.sched[id] || { ivl:0, reps:0, lapses:0, due:0, hcw:0 };
}

function gradeCard(id, grade, wasConfident){
  const s = schedFor(id);
  const now = Date.now();
  let ivl;
  if(grade === GRADE.AGAIN){
    ivl = 5; s.lapses++;
    // Confident + wrong: the expensive kind of wrong. Flag it and bring it back fast.
    if(wasConfident) { s.hcw = (s.hcw||0) + 1; ivl = 3; }
  } else if(grade === GRADE.HARD){
    ivl = Math.max(20, Math.round((s.ivl||15) * 1.2));
  } else if(grade === GRADE.GOOD){
    ivl = s.reps === 0 ? 45 : Math.round((s.ivl||45) * 2.4);
  } else {
    ivl = s.reps === 0 ? 150 : Math.round((s.ivl||60) * 3.6);
  }
  const untilExam = Math.max(5, Math.round((learnCfg().examTs - now)/60000));
  // Never schedule past the exam; leave a little margin so it still gets one look.
  ivl = Math.min(ivl, Math.max(5, Math.round(untilExam*0.6)));

  s.ivl = ivl; s.reps++; s.due = now + ivl*60000; s.last = now; s.lastGrade = grade;
  learnState.sched[id] = s;
  learnState.log.push({id, g:grade, c:!!wasConfident, ts:now});
  if(learnState.log.length > 3000) learnState.log = learnState.log.slice(-3000);
  saveLearn();
}

function isDue(id){
  const s = learnState.sched[id];
  return !s || !s.due || s.due <= Date.now();
}
function isHCW(id){
  const s = learnState.sched[id];
  return !!(s && s.hcw);
}

// ---------------------------------------------------------------- queue build
/* A block interleaves three item kinds for one topic. Interleaving beats blocking
   for discrimination, and each kind trains something different:
     atom     — can you retrieve the fact at all
     pair     — can you tell the two confusable things apart
     question — can you do it in exam clothing, under scenario noise            */
function buildBlock(topic, size){
  size = size || 24;
  const atoms = ATOMS.filter(a => a.t === topic);
  const pairs = PAIRS.filter(p => p.t === topic);
  const qStats = perQuestionStats();

  const items = [];

  // 1. Anything you were confident about and got wrong, first.
  atoms.filter(a => isHCW("a:"+a.i)).forEach(a => items.push({k:"atom", d:a, pri:0}));

  // 2. Due atoms, unseen ones first (generation effect on fresh material).
  atoms.filter(a => isDue("a:"+a.i) && !isHCW("a:"+a.i))
       .forEach(a => items.push({k:"atom", d:a, pri: schedFor("a:"+a.i).reps === 0 ? 1 : 2}));

  // 3. Pair drills.
  pairs.filter(p => isDue("p:"+p.i)).forEach(p => items.push({k:"pair", d:p, pri:1.5}));

  // 4. Real bank questions: never-right first, then never-seen, then the rest.
  const qs = QUESTION_BANK.filter(q => (q.tags||[]).includes(topic));
  const neverRight = qs.filter(q => qStats[q.id] && qStats[q.id].correct === 0);
  const unseen     = qs.filter(q => !qStats[q.id]);
  const rest       = qs.filter(q => qStats[q.id] && qStats[q.id].correct > 0);
  neverRight.forEach(q => items.push({k:"q", d:q, pri:0.5}));
  shuffle(unseen).slice(0, 8).forEach(q => items.push({k:"q", d:q, pri:2.5}));
  shuffle(rest).slice(0, 3).forEach(q => items.push({k:"q", d:q, pri:3.5}));

  items.sort((a,b)=>a.pri-b.pri);

  // Reserve slots for pair drills before truncating, otherwise a topic with lots of
  // never-right questions crowds them out entirely — and discrimination practice is
  // exactly what those misses usually need.
  const reservedPairs = items.filter(i => i.k === "pair").slice(0, 3);
  const others = items.filter(i => i.k !== "pair").slice(0, Math.max(1, size - reservedPairs.length));
  const head = others.concat(reservedPairs);

  // Interleave kinds rather than serving all atoms then all questions.
  const byKind = {atom:[], pair:[], q:[]};
  head.forEach(i => byKind[i.k].push(i));
  const out = [];
  while(byKind.atom.length || byKind.pair.length || byKind.q.length){
    if(byKind.atom.length) out.push(byKind.atom.shift());
    if(byKind.atom.length) out.push(byKind.atom.shift());
    if(byKind.q.length)    out.push(byKind.q.shift());
    if(byKind.pair.length) out.push(byKind.pair.shift());
  }
  return out;
}

// ---------------------------------------------------------------- Learn views
let block = null; // {topic, items, index, revealed, confident, started, right, wrong}

function renderLearn(){
  loadLearn();
  if(block) { renderBlock(); return; }
  renderPlan();
}

function fmtPct(x){ return x===null||x===undefined ? "—" : Math.round(x*100)+"%"; }

function renderPlan(){
  const rows = learnModel();
  const cfg = learnCfg();
  const el = document.getElementById("learnBody");
  const proj = projectedScore(rows);
  const hoursLeft = Math.max(0, (cfg.examTs - Date.now())/3600000);

  const answered = (state.attempts||[]).filter(a=>!a.skipped);
  const rawAcc = answered.length ? answered.filter(a=>a.correct).length/answered.length : 0;
  const seenIds = new Set(answered.map(a=>a.qid));
  const coverage = seenIds.size / QUESTION_BANK.length;

  const hcwCount = Object.keys(learnState.sched).filter(k=>learnState.sched[k].hcw).length;

  el.innerHTML = `
    <div class="learn-hero">
      <div class="lh-item">
        <div class="lh-label">Projected floor</div>
        <div class="lh-value ${proj<0.7?'bad':proj<0.8?'warn':'good'}">${fmtPct(proj)}</div>
        <div class="lh-sub">raw accuracy ${fmtPct(rawAcc)}</div>
      </div>
      <div class="lh-item">
        <div class="lh-label">Bank covered</div>
        <div class="lh-value ${coverage<0.6?'bad':coverage<0.8?'warn':'good'}">${fmtPct(coverage)}</div>
        <div class="lh-sub">${seenIds.size} / ${QUESTION_BANK.length} questions</div>
      </div>
      <div class="lh-item">
        <div class="lh-label">Confident &amp; wrong</div>
        <div class="lh-value ${hcwCount>0?'bad':'good'}">${hcwCount}</div>
        <div class="lh-sub">items in the priority lane</div>
      </div>
      <div class="lh-item">
        <div class="lh-label">Time to exam</div>
        <div class="lh-value">${hoursLeft>=1?Math.round(hoursLeft)+"h":"—"}</div>
        <div class="lh-sub">${cfg.budgetMin} min budgeted</div>
      </div>
    </div>

    <div class="learn-note">
      Ranking is by <b>estimated exam points at risk</b>, not raw accuracy. A topic you've
      answered once correctly still ranks high — one right answer isn't evidence.
      The <b>floor</b> above is a pessimistic Wilson bound, so treat it as the score you'd
      get on a bad day.
    </div>

    <div class="learn-cfg">
      <label>Exam <input type="datetime-local" id="learnExam"></label>
      <label>Budget (min) <input type="number" id="learnBudget" min="30" step="30" value="${cfg.budgetMin}"></label>
      <button class="secondary-btn small-btn" id="learnCfgSave">Update plan</button>
      <button class="secondary-btn small-btn" id="learnReset">Reset scheduling</button>
    </div>

    <h3 class="learn-h3">Your 8 hours, allocated</h3>
    <div class="learn-plan" id="learnPlanList"></div>
  `;

  const dt = new Date(cfg.examTs);
  const pad = n => String(n).padStart(2,"0");
  document.getElementById("learnExam").value =
    `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;

  document.getElementById("learnCfgSave").addEventListener("click", ()=>{
    const v = document.getElementById("learnExam").value;
    const b = parseInt(document.getElementById("learnBudget").value, 10);
    if(v) learnState.cfg.examTs = new Date(v).getTime();
    if(b && b>0) learnState.cfg.budgetMin = b;
    saveLearn(); renderPlan();
  });
  document.getElementById("learnReset").addEventListener("click", ()=>{
    if(confirm("Clear all Learn scheduling and confidence flags? Your quiz history is untouched.")){
      learnState.sched = {}; learnState.log = []; saveLearn(); renderPlan();
    }
  });

  const list = document.getElementById("learnPlanList");
  rows.forEach((r, idx)=>{
    if(r.mins < 4 && idx > 11) return; // hide the long tail of near-zero allocations
    const atomsN = ATOMS.filter(a=>a.t===r.t).length;
    const pairsN = PAIRS.filter(p=>p.t===r.t).length;
    const dueN = ATOMS.filter(a=>a.t===r.t && isDue("a:"+a.i)).length
               + PAIRS.filter(p=>p.t===r.t && isDue("p:"+p.i)).length;
    const hcw = ATOMS.filter(a=>a.t===r.t && isHCW("a:"+a.i)).length;
    const col = r.lo<0.5 ? "bad" : r.lo<0.7 ? "warn" : "good";
    const row = document.createElement("div");
    row.className = "lp-row" + (idx===0 ? " lp-first" : "");
    row.innerHTML = `
      <div class="lp-rank">${idx+1}</div>
      <div class="lp-main">
        <div class="lp-name">${r.name}${hcw?` <span class="lp-hcw">${hcw} confident-wrong</span>`:""}</div>
        <div class="lp-meta">
          floor <b class="${col}">${fmtPct(r.lo)}</b>
          <span class="lp-dim">· raw ${r.n?fmtPct(r.acc):"never tried"} over ${r.n} tries</span>
          <span class="lp-dim">· seen ${r.seen}/${r.bank} of bank</span>
          <span class="lp-dim">· ${atomsN} cards, ${pairsN} pair drills, ${dueN} due</span>
        </div>
        <div class="lp-bar"><div class="lp-fill ${col}" style="width:${Math.round(r.lo*100)}%"></div></div>
      </div>
      <div class="lp-mins">${r.mins}<span>min</span></div>
      <div class="lp-actions">
        <button class="primary-btn small-btn lp-go" data-topic="${r.t}">Drill</button>
        <button class="secondary-btn small-btn lp-ref" data-topic="${r.t}">Sheet</button>
      </div>`;
    list.appendChild(row);
  });

  list.querySelectorAll(".lp-go").forEach(b=>
    b.addEventListener("click", ()=>startBlock(b.dataset.topic)));
  list.querySelectorAll(".lp-ref").forEach(b=>
    b.addEventListener("click", ()=>showRefs(b.dataset.topic)));
}

// ---------------------------------------------------------------- drill block
function startBlock(topic){
  const items = buildBlock(topic);
  if(!items.length){
    alert("Nothing due in this topic right now — everything here is scheduled for later. Pick another topic, or reset scheduling.");
    return;
  }
  block = { topic, items, index:0, revealed:false, confident:null,
            started:Date.now(), right:0, wrong:0 };
  renderBlock();
}

function endBlock(){
  block = null;
  renderPlan();
}

function renderBlock(){
  const el = document.getElementById("learnBody");
  if(block.index >= block.items.length){ renderBlockDone(); return; }
  const it = block.items[block.index];
  const mins = Math.round((Date.now()-block.started)/60000);

  const head = `
    <div class="drill-head">
      <button class="secondary-btn small-btn" id="drillExit">← Plan</button>
      <div class="drill-prog">
        <div class="drill-bar"><div class="drill-fill" style="width:${(block.index/block.items.length)*100}%"></div></div>
        <span>${block.index+1} / ${block.items.length} · ${TOPIC_NAMES[block.topic]} · ${mins}m · ✓${block.right} ✗${block.wrong}</span>
      </div>
    </div>`;

  if(it.k === "atom")      el.innerHTML = head + atomHTML(it.d);
  else if(it.k === "pair") el.innerHTML = head + pairHTML(it.d);
  else                     el.innerHTML = head + qHTML(it.d);

  document.getElementById("drillExit").addEventListener("click", endBlock);
  if(it.k === "atom") wireAtom(it.d);
  else if(it.k === "pair") wirePair(it.d);
  else wireQ(it.d);
}

/* ---- atom: recall, self-graded, with a confidence call made BEFORE reveal ---- */
function atomHTML(a){
  const hcw = isHCW("a:"+a.i);
  return `
    <div class="card-wrap">
      ${hcw ? '<div class="hcw-banner">You were sure about this one and got it wrong. That is why it is first.</div>' : ''}
      <div class="card-kind">Recall · ${TOPIC_NAMES[a.t]}</div>
      <div class="card-q">${a.q}</div>
      <div class="conf-row" id="confRow">
        <span class="conf-label">Before you look — how sure are you?</span>
        <button class="conf-btn" data-c="1">I know this</button>
        <button class="conf-btn" data-c="0">Not sure</button>
      </div>
      <div class="card-a hidden" id="cardA">
        <div class="ca-answer">${a.a}</div>
        ${a.w ? `<div class="ca-why">${a.w}</div>` : ""}
        ${a.c ? `<a class="ca-ref" href="#/chapters/${a.c}" data-chap="${a.c}">Read the section →</a>` : ""}
      </div>
      <div class="grade-row hidden" id="gradeRow">
        <button class="grade-btn g-again" data-g="0">Missed it <kbd>1</kbd></button>
        <button class="grade-btn g-hard"  data-g="1">Shaky <kbd>2</kbd></button>
        <button class="grade-btn g-good"  data-g="2">Got it <kbd>3</kbd></button>
        <button class="grade-btn g-easy"  data-g="3">Instant <kbd>4</kbd></button>
      </div>
    </div>`;
}

function wireAtom(a){
  const reveal = ()=>{
    document.getElementById("cardA").classList.remove("hidden");
    document.getElementById("gradeRow").classList.remove("hidden");
    document.getElementById("confRow").classList.add("hidden");
  };
  document.querySelectorAll(".conf-btn").forEach(b=>
    b.addEventListener("click", ()=>{ block.confident = b.dataset.c === "1"; reveal(); }));

  document.querySelectorAll(".grade-btn").forEach(b=>
    b.addEventListener("click", ()=>{
      const g = parseInt(b.dataset.g,10);
      gradeCard("a:"+a.i, g, block.confident);
      if(g === GRADE.AGAIN) block.wrong++; else block.right++;
      // Missed items come back at the end of this same block, not just "later".
      if(g === GRADE.AGAIN) block.items.push(block.items[block.index]);
      block.index++; block.confident = null; renderBlock();
    }));

  const chap = document.querySelector(".ca-ref");
  if(chap) chap.addEventListener("click", e=>{
    e.preventDefault(); showView("chapters"); openChapter(chap.dataset.chap);
  });
}

/* ---- pair: sort stems into A or B, immediate per-stem feedback ---- */
function pairHTML(p){
  return `
    <div class="card-wrap">
      <div class="card-kind">Tell apart · ${TOPIC_NAMES[p.t]}</div>
      <div class="pair-title">${p.title}</div>
      <div class="pair-legend">
        <span class="pl-a">A · ${p.a}</span>
        <span class="pl-b">B · ${p.b}</span>
      </div>
      <div class="pair-items" id="pairItems"></div>
      <div class="pair-tell hidden" id="pairTell"><b>The tell:</b> ${p.tell}</div>
      <div class="pair-next hidden" id="pairNext">
        <button class="primary-btn" id="pairContinue">Continue</button>
      </div>
    </div>`;
}

function wirePair(p){
  const host = document.getElementById("pairItems");
  let answered = 0, missed = 0;
  p.items.forEach((item, i)=>{
    const row = document.createElement("div");
    row.className = "pi-row";
    row.innerHTML = `
      <div class="pi-stem">${item.s}</div>
      <div class="pi-btns">
        <button class="pi-btn" data-k="a" data-i="${i}">A</button>
        <button class="pi-btn" data-k="b" data-i="${i}">B</button>
      </div>`;
    host.appendChild(row);
  });
  host.querySelectorAll(".pi-btn").forEach(b=>{
    b.addEventListener("click", ()=>{
      const i = parseInt(b.dataset.i,10);
      const row = b.closest(".pi-row");
      if(row.classList.contains("done")) return;
      row.classList.add("done");
      const ok = p.items[i].k === b.dataset.k;
      if(!ok) missed++;
      row.classList.add(ok ? "ok" : "no");
      row.querySelectorAll(".pi-btn").forEach(x=>{
        x.disabled = true;
        if(x.dataset.k === p.items[i].k) x.classList.add("truth");
      });
      answered++;
      if(answered === p.items.length){
        document.getElementById("pairTell").classList.remove("hidden");
        document.getElementById("pairNext").classList.remove("hidden");
        const g = missed === 0 ? GRADE.GOOD : missed <= 1 ? GRADE.HARD : GRADE.AGAIN;
        gradeCard("p:"+p.i, g, false);
        if(missed) block.wrong++; else block.right++;
        document.getElementById("pairContinue").addEventListener("click", ()=>{
          block.index++; renderBlock();
        });
      }
    });
  });
}

/* ---- q: a real bank question, scored into the normal history ---- */
function qHTML(q){
  const multi = q.type === "multi";
  return `
    <div class="card-wrap">
      <div class="card-kind">Exam question · ${multi?"select all that apply":"one answer"}${q.official?" · official Google sample":""}</div>
      <div class="card-q qtext"></div>
      <div class="q-opts" id="qOpts"></div>
      <div class="q-actions"><button class="primary-btn" id="qCheck" disabled>Check</button></div>
      <div class="q-fb hidden" id="qFb"></div>
    </div>`;
}

function wireQ(q){
  document.querySelector(".qtext").textContent = q.question;
  const host = document.getElementById("qOpts");
  const multi = q.type === "multi";
  let sel = [];
  q.options.forEach((o,i)=>{
    const b = document.createElement("button");
    b.className = "q-opt"; b.textContent = o; b.dataset.i = i;
    b.addEventListener("click", ()=>{
      if(host.classList.contains("locked")) return;
      if(multi){
        const at = sel.indexOf(i);
        if(at>=0) sel.splice(at,1); else sel.push(i);
      } else sel = [i];
      host.querySelectorAll(".q-opt").forEach(x=>
        x.classList.toggle("sel", sel.includes(parseInt(x.dataset.i,10))));
      document.getElementById("qCheck").disabled = sel.length === 0;
    });
    host.appendChild(b);
  });

  document.getElementById("qCheck").addEventListener("click", ()=>{
    host.classList.add("locked");
    const correct = q.answer.slice().sort().join(",") === sel.slice().sort().join(",");
    host.querySelectorAll(".q-opt").forEach(x=>{
      const i = parseInt(x.dataset.i,10);
      if(q.answer.includes(i)) x.classList.add("correct");
      else if(sel.includes(i)) x.classList.add("incorrect");
      x.disabled = true;
    });
    if(correct) block.right++; else block.wrong++;

    // Feed it back into the app's own history so Stats and every mode stay in sync.
    const rec = {qid:q.id, tags:q.tags, correct, skipped:false, ts:Date.now()};
    state.attempts.push(rec);
    saveEvent("attempt", rec);

    const fb = document.getElementById("qFb");
    fb.className = "q-fb " + (correct ? "ok" : "no");
    fb.innerHTML = `<div class="qfb-verdict">${correct?"Correct":"Not quite"}</div>
      <div class="qfb-exp">${q.explanation ? q.explanation.replace(/</g,"&lt;") : ""}</div>
      <button class="primary-btn small-btn" id="qNext">Continue</button>`;
    fb.classList.remove("hidden");
    document.getElementById("qNext").addEventListener("click", ()=>{
      if(!correct) block.items.push(block.items[block.index]);
      block.index++; renderBlock();
    });
  });
}

function renderBlockDone(){
  const mins = Math.max(1, Math.round((Date.now()-block.started)/60000));
  const tot = block.right + block.wrong;
  const pct = tot ? Math.round(block.right/tot*100) : 0;
  const topic = block.topic;
  document.getElementById("learnBody").innerHTML = `
    <div class="block-done">
      <div class="bd-pct ${pct<60?'bad':pct<85?'warn':'good'}">${pct}%</div>
      <div class="bd-sub">${block.right} right · ${block.wrong} missed · ${mins} min on ${TOPIC_NAMES[topic]}</div>
      <div class="bd-actions">
        <button class="primary-btn" id="bdAgain">Another block on this topic</button>
        <button class="secondary-btn" id="bdRef">Open the cheat sheet</button>
        <button class="secondary-btn" id="bdPlan">Back to plan</button>
      </div>
    </div>`;
  document.getElementById("bdAgain").addEventListener("click", ()=>startBlock(topic));
  document.getElementById("bdRef").addEventListener("click", ()=>{ block=null; showRefs(topic); });
  document.getElementById("bdPlan").addEventListener("click", endBlock);
}

// ---------------------------------------------------------------- cheat sheets
function showRefs(topic){
  block = null;
  const tables = REF_TABLES.filter(r => r.t === topic);
  const atoms  = ATOMS.filter(a => a.t === topic);
  const el = document.getElementById("learnBody");
  el.innerHTML = `
    <div class="drill-head">
      <button class="secondary-btn small-btn" id="refBack">← Plan</button>
      <div class="drill-prog"><span>${TOPIC_NAMES[topic]} · cheat sheet</span></div>
    </div>
    <div class="ref-wrap">
      <div class="ref-facts">
        <h4>Every fact in one pass</h4>
        ${atoms.map(a=>`<div class="rf-row"><div class="rf-q">${a.q}</div><div class="rf-a">${a.a}</div>${a.w?`<div class="rf-w">${a.w}</div>`:""}</div>`).join("")}
      </div>
      ${tables.length ? `<div class="ref-tables"><h4>Tables</h4>${
        tables.map(t=>`<div class="rt-block"><div class="rt-cap">${t.s}</div>${t.h}</div>`).join("")
      }</div>` : ""}
      <div class="ref-foot">
        <button class="primary-btn" id="refDrill">Drill this topic</button>
      </div>
    </div>`;
  document.getElementById("refBack").addEventListener("click", ()=>renderPlan());
  document.getElementById("refDrill").addEventListener("click", ()=>startBlock(topic));
}

// ---------------------------------------------------------------- keyboard
document.addEventListener("keydown", e=>{
  if(document.getElementById("view-learn").classList.contains("hidden")) return;
  if(!block) return;
  if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const conf = document.getElementById("confRow");
  const grades = document.getElementById("gradeRow");
  if(conf && !conf.classList.contains("hidden")){
    if(e.key === "1" || e.key.toLowerCase() === "k"){ conf.querySelector('[data-c="1"]').click(); e.preventDefault(); }
    if(e.key === "2" || e.key === " " || e.key.toLowerCase() === "n"){ conf.querySelector('[data-c="0"]').click(); e.preventDefault(); }
    return;
  }
  if(grades && !grades.classList.contains("hidden")){
    const b = grades.querySelector(`[data-g="${parseInt(e.key,10)-1}"]`);
    if(b){ b.click(); e.preventDefault(); }
    return;
  }
  const next = document.getElementById("qNext") || document.getElementById("pairContinue");
  if(next && e.key === "Enter"){ next.click(); e.preventDefault(); }
});
