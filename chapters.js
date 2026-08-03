/* Reading tab — renders the GCP ACE chapter notes (chapters/*.md) as HTML via marked.js,
   resolving [[wikilink]]-style cross-references into in-app navigation. Files are fetched
   at runtime (not embedded), so editing a .md file and pushing is all that's needed to update it. */

const CHAPTERS = [
  { slug:"00-Executive-Summary", title:"Executive Summary" },
  { slug:"01-Course-and-Exam-Overview", title:"Chapter 1 — Course & Exam Overview" },
  { slug:"02-Resource-Hierarchy", title:"Chapter 2 — Resources, Projects & Resource Hierarchy" },
  { slug:"03-IAM-Fundamentals", title:"Chapter 3 — Cloud IAM Fundamentals" },
  { slug:"04-APIs-and-Quotas", title:"Chapter 4 — Enabling APIs & Quota Limits" },
  { slug:"05-Service-Accounts", title:"Chapter 5 — Service Accounts Deep Dive" },
  { slug:"06-Billing", title:"Chapter 6 — Cloud Billing" },
  { slug:"07-GCP-Interfaces", title:"Chapter 7 — Ways to Interact with GCP" },
  { slug:"08-App-Engine", title:"Chapter 8 — App Engine" },
  { slug:"09-Cloud-Run-and-Functions", title:"Chapter 9 — Cloud Run & Cloud Functions" },
  { slug:"10-Managed-Databases", title:"Chapter 10 — Managed Databases: Cloud SQL, Spanner, Firestore" },
  { slug:"11-AlloyDB-Bigtable-FileStorage", title:"Chapter 11 — AlloyDB, Bigtable & Managed File Storage" },
  { slug:"12-BigQuery-Firebase-PubSub", title:"Chapter 12 — BigQuery, Firebase & Pub/Sub" },
  { slug:"13-Block-Storage", title:"Chapter 13 — Durable Block Storage: Hyperdisk & Persistent Disk" },
  { slug:"14-Compute-Engine-VM-Config", title:"Chapter 14 — Compute Engine: VM Creation Walkthrough" },
  { slug:"15-Instance-Templates-and-Groups", title:"Chapter 15 — Instance Templates & Managed Instance Groups" },
  { slug:"16-Load-Balancing", title:"Chapter 16 — Cloud Load Balancing" },
  { slug:"17-VM-Manager", title:"Chapter 17 — VM Manager" },
  { slug:"18-GKE-Fundamentals", title:"Chapter 18 — Google Kubernetes Engine (GKE) Fundamentals" },
  { slug:"19-Kubernetes-Core-Concepts", title:"Chapter 19 — Kubernetes Core Concepts (Primer)" },
  { slug:"20-VPC-Networking", title:"Chapter 20 — VPC Networking Fundamentals" },
  { slug:"21-Infrastructure-as-Code", title:"Chapter 21 — Infrastructure as Code on GCP" },
  { slug:"22-Compute-Access-and-Disk-Management", title:"Chapter 22 — VM Access Methods & Disk Lifecycle Management" },
  { slug:"23-Cloud-Storage", title:"Chapter 23 — Cloud Storage (Object Storage)" },
  { slug:"24-Cloud-Operations-Suite", title:"Chapter 24 — Cloud Monitoring, Logging & Error Reporting" },
  { slug:"25-Cloud-Identity-and-IAM-Operations", title:"Chapter 25 — Cloud Identity & IAM Operational Details" },
  { slug:"26-Data-Analytics-and-ETL-Services", title:"Chapter 26 — Data Analytics & ETL Pipeline Services" },
  { slug:"27-Advanced-Networking-and-Connectivity", title:"Chapter 27 — Advanced Networking & Connectivity Services" },
  { slug:"28-Compute-Hardening-and-Specialized-Instances", title:"Chapter 28 — Compute Hardening & Specialized Instances" },
  { slug:"29-Specialized-Platform-Services", title:"Chapter 29 — Specialized Platform Services" },
  { slug:"30-Predefined-IAM-Role-Reference", title:"Chapter 30 — Predefined IAM Role Reference" },
  { slug:"31-gcloud-CLI-and-Command-Reference", title:"Chapter 31 — gcloud, kubectl & CLI Command Reference" },
  { slug:"32-Reliability-DR-and-Deployment-Strategies", title:"Chapter 32 — Reliability, DR & Deployment Strategies" },
  { slug:"33-Security-and-Governance-Services", title:"Chapter 33 — Security & Governance Services" }
];
const CHAPTER_SLUGS = new Set(CHAPTERS.map(c => c.slug));
// Short titles (prefix like "Chapter 12 — " trimmed) for inline wikilink display text.
const CHAPTER_SHORT_TITLES = {};
CHAPTERS.forEach(c => { CHAPTER_SHORT_TITLES[c.slug] = c.title.replace(/^Chapter \d+\s*—\s*/, ""); });

const chapterTextCache = {}; // slug -> raw .md text, fetched once per page load
let currentChapterSlug = null;

function hashChapterSlug(){
  const m = location.hash.match(/^#\/chapters\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

function stripFrontmatter(md){
  if(md.slice(0,4) === "---\n"){
    const end = md.indexOf("\n---\n", 4);
    if(end !== -1) return md.slice(end + 5);
  }
  return md;
}

// Converts Obsidian-style [[Target]] / [[Target|Display text]] into either an in-app
// chapter link (if Target is one of the chapters we ship) or plain text (e.g. links to
// cheatsheets/mindmap notes that live outside this app aren't broken dead links).
function resolveWikilinks(md){
  return md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (match, target, display) => {
    const slug = target.trim();
    const label = (display || CHAPTER_SHORT_TITLES[slug] || slug).trim();
    return CHAPTER_SLUGS.has(slug) ? `[${label}](#/chapters/${slug})` : label;
  });
}

async function fetchChapterText(slug){
  if(chapterTextCache[slug]) return chapterTextCache[slug];
  const res = await fetch(`chapters/${slug}.md`);
  if(!res.ok) throw new Error("fetch failed: " + res.status);
  const text = await res.text();
  chapterTextCache[slug] = text;
  return text;
}

function renderChapterList(){
  const list = document.getElementById("chapterList");
  list.innerHTML = "";
  CHAPTERS.forEach(c=>{
    const btn = document.createElement("button");
    btn.className = "chapter-list-item" + (c.slug === currentChapterSlug ? " active" : "");
    btn.textContent = c.title;
    btn.addEventListener("click", ()=> openChapter(c.slug));
    list.appendChild(btn);
  });
}

function renderChapterNav(slug){
  const idx = CHAPTERS.findIndex(c => c.slug === slug);
  const nav = document.getElementById("chapterNav");
  nav.innerHTML = "";
  if(idx > 0){
    const prev = document.createElement("button");
    prev.className = "secondary-btn small-btn";
    prev.textContent = "← " + CHAPTERS[idx-1].title;
    prev.addEventListener("click", ()=> openChapter(CHAPTERS[idx-1].slug));
    nav.appendChild(prev);
  }
  if(idx < CHAPTERS.length - 1){
    const next = document.createElement("button");
    next.className = "primary-btn small-btn";
    next.textContent = CHAPTERS[idx+1].title + " →";
    next.addEventListener("click", ()=> openChapter(CHAPTERS[idx+1].slug));
    nav.appendChild(next);
  }
}

async function openChapter(slug){
  if(!CHAPTER_SLUGS.has(slug)) slug = CHAPTERS[0].slug;
  currentChapterSlug = slug;
  const targetHash = "#/chapters/" + slug;
  if(location.hash !== targetHash) history.pushState(null, "", targetHash);
  renderChapterList();

  const content = document.getElementById("chapterContent");
  content.innerHTML = '<p class="muted">Loading…</p>';
  try{
    const raw = await fetchChapterText(slug);
    const body = resolveWikilinks(stripFrontmatter(raw));
    content.innerHTML = marked.parse(body);
  }catch(e){
    content.innerHTML = '<p class="error-msg">Couldn\'t load this chapter. Check your connection and try again.</p>';
  }
  renderChapterNav(slug);
  const pane = document.getElementById("chapterContentPane");
  if(pane) pane.scrollTop = 0;
}

function renderChapters(){
  if(!document.getElementById("chapterList").childElementCount) renderChapterList();
  const wanted = hashChapterSlug();
  if(wanted && CHAPTER_SLUGS.has(wanted) && wanted !== currentChapterSlug){
    openChapter(wanted);
  }else if(!currentChapterSlug){
    openChapter(wanted && CHAPTER_SLUGS.has(wanted) ? wanted : CHAPTERS[0].slug);
  }
}

// Deep links: pasting/opening a #/chapters/<slug> URL jumps straight to that chapter
// (once logged in — enterApp() checks hashChapterSlug() on entry for the first-load case).
window.addEventListener("hashchange", ()=>{
  const slug = hashChapterSlug();
  if(slug && CHAPTER_SLUGS.has(slug) && document.body.classList.contains("authed")){
    showView("chapters");
  }
});
window.addEventListener("popstate", ()=>{
  if(document.body.classList.contains("authed") && !document.getElementById("view-chapters").classList.contains("hidden")){
    renderChapters();
  }
});
