// ==========================================
//  ShadowLearn — Main Application
// ==========================================
import * as DB from './db.js';
import { getAIResponse } from './ai.js';
import { toast, timeAgo, avatarColor, esc, diffBadge, initParticles, renderMarkdown, showModal, speak, listen, copyToClipboard } from './utils.js';

// Seed demo data once
DB.seedDemoData();

// ---- App State ----
let currentUser = JSON.parse(sessionStorage.getItem('sl_user') || 'null');
let currentPage = 'home';
let dsaFilter = 'all';
let shadowModeOn = true;
let chatTyping = false;

// ---- Root Mount ----
const app = document.getElementById('app');

function mount() {
  app.innerHTML = `
    <div id="particles-bg"></div>
    ${renderNavbar()}
    <div id="page-home" class="page active">${renderHome()}</div>
    <div id="page-anon" class="page">${renderAnonPage()}</div>
    <div id="page-dsa" class="page">${renderDSAPage()}</div>
    <div id="page-hackathon" class="page">${renderHackathonPage()}</div>
    <div id="page-ai" class="page">${renderAIPage()}</div>
    <div id="page-doubt" class="page">${renderDoubtPage()}</div>
    <div id="page-auth" class="page">${renderAuthPage()}</div>
  `;
  initParticles();
  bindGlobalEvents();
  updateNavState();
}

// ---- NAVBAR ----
function renderNavbar() {
  return `
  <nav class="navbar" id="main-nav">
    <div class="navbar-brand" onclick="navigate('home')" id="nav-brand">
      <div class="brand-icon">🌑</div>
      <span class="brand-name">ShadowLearn</span>
    </div>
    <ul class="navbar-nav">
      <li><button class="nav-btn" id="nav-home" onclick="navigate('home')">🏠 Home</button></li>
      <li><button class="nav-btn" id="nav-anon" onclick="navigate('anon')">👥 Ask Anonymously</button></li>
      <li><button class="nav-btn" id="nav-dsa" onclick="navigate('dsa')">🔢 DSA Room</button></li>
      <li><button class="nav-btn" id="nav-hackathon" onclick="navigate('hackathon')">🚀 Hackathon</button></li>
      <li><button class="nav-btn" id="nav-ai" onclick="navigate('ai')">🤖 AI Bot</button></li>
      <li><button class="nav-btn" id="nav-doubt" onclick="navigate('doubt')">💬 Doubt Room</button></li>
    </ul>
    <div class="navbar-cta" id="auth-area">${renderAuthArea()}</div>
  </nav>`;
}

function renderAuthArea() {
  if (currentUser) {
    return `<div class="user-chip" id="user-chip-btn" onclick="showUserMenu()">
      <div class="avatar" style="background:${currentUser.avatarColor};color:white;font-size:0.75rem">${esc(currentUser.avatar)}</div>
      <span class="user-chip-name">${esc(currentUser.name.split(' ')[0])}</span>
      <span style="color:var(--text-muted);font-size:0.75rem">▼</span>
    </div>`;
  }
  return `<button class="btn-ghost" onclick="navigate('auth')" id="auth-login-btn">Login</button>
          <button class="btn-primary" onclick="navigate('auth')" id="auth-signup-btn">Sign Up</button>`;
}

// ---- HOME PAGE ----
function renderHome() {
  return `
  <div class="ann-banner">🎉 Welcome to ShadowLearn — Learn freely, question boldly, grow together!</div>
  <section class="hero">
    <div class="hero-orb orb-1"></div>
    <div class="hero-orb orb-2"></div>
    <div class="hero-orb orb-3"></div>
    <span class="hero-badge">🔒 Privacy-First Learning Platform</span>
    <h1>Learn Without Fear.<br><span class="gradient-text">Ask Without Identity.</span></h1>
    <p>ShadowLearn empowers students to ask questions anonymously, collaborate on DSA problems, find hackathon teammates, and get instant AI help — all in one place.</p>
    <div class="hero-actions">
      <button class="btn-hero" onclick="navigate('anon')" id="hero-cta-anon">🌑 Enter Shadow Mode</button>
      <button class="btn-hero-outline" onclick="navigate('ai')" id="hero-cta-ai">🤖 Ask AI Chatbot</button>
    </div>
  </section>

  <div class="stats-strip">
    <div class="stat-item"><div class="stat-number">100%</div><div class="stat-label">Anonymous by default</div></div>
    <div class="stat-item"><div class="stat-number">0₹</div><div class="stat-label">Free forever</div></div>
    <div class="stat-item"><div class="stat-number">5</div><div class="stat-label">Collaboration spaces</div></div>
    <div class="stat-item"><div class="stat-number">24/7</div><div class="stat-label">AI Study Support</div></div>
  </div>

  <section class="features-section">
    <div class="section-header">
      <div class="section-label">What's Inside</div>
      <div class="section-title">Everything a student needs 🚀</div>
      <p class="section-desc">Five powerful rooms, one goal — fearless, free-flowing education.</p>
    </div>
    <div class="features-grid">
      <div class="feature-card" onclick="navigate('anon')" id="fc-anon">
        <div class="feature-icon" style="background:rgba(139,92,246,0.15)">🌑</div>
        <div class="feature-title">Anonymous Q&A</div>
        <div class="feature-desc">Ask teachers and peers questions without revealing your name. Shadow Mode assigns you a temporary alias. All data is securely stored.</div>
        <div class="feature-arrow">Open Room →</div>
      </div>
      <div class="feature-card" onclick="navigate('dsa')" id="fc-dsa">
        <div class="feature-icon" style="background:rgba(34,211,238,0.12)">🔢</div>
        <div class="feature-title">DSA Room</div>
        <div class="feature-desc">Post DSA challenges, share optimized solutions, filter by difficulty. The perfect space to sharpen your algorithmic thinking with peers.</div>
        <div class="feature-arrow">Open Room →</div>
      </div>
      <div class="feature-card" onclick="navigate('hackathon')" id="fc-hack">
        <div class="feature-icon" style="background:rgba(251,146,60,0.12)">🚀</div>
        <div class="feature-title">Hackathon Team Finder</div>
        <div class="feature-desc">Solo at a hackathon? Find teammates with matching skills! Post your team, specify required roles, and collaborate with like-minded builders.</div>
        <div class="feature-arrow">Find Team →</div>
      </div>
      <div class="feature-card" onclick="navigate('ai')" id="fc-ai">
        <div class="feature-icon" style="background:rgba(74,222,128,0.12)">🤖</div>
        <div class="feature-title">AI Chatbot</div>
        <div class="feature-desc">Instant answers to coding and CS doubts — no subscription, no API key, no limits. Free intelligent study companion available 24/7.</div>
        <div class="feature-arrow">Chat Now →</div>
      </div>
      <div class="feature-card" onclick="navigate('doubt')" id="fc-doubt">
        <div class="feature-icon" style="background:rgba(244,114,182,0.12)">💬</div>
        <div class="feature-title">Doubt Room</div>
        <div class="feature-desc">A safe space for students to post doubts, get peer answers, and mark questions solved. Subject-tagged for easy discovery.</div>
        <div class="feature-arrow">Open Room →</div>
      </div>
    </div>
  </section>`;
}

// ---- ANON Q&A PAGE ----
function renderAnonPage() {
  const questions = DB.getAnonQuestions();
  return `
  <div class="room-header">
    <div class="room-title-row">
      <div class="room-icon" style="background:rgba(139,92,246,0.15)">🌑</div>
      <div>
        <div class="room-title">Anonymous Q&A</div>
        <div class="room-desc">Post questions using Shadow Mode — your identity is protected, knowledge is shared.</div>
      </div>
    </div>
    <div class="anon-info-box">
      <span class="anon-info-icon">🔒</span>
      <span><strong>Shadow Mode Active:</strong> Your real name is never shown publicly. A random alias is assigned per session. However, for safety and accountability, your identity is securely stored in the database and can only be retrieved by administrators in case of policy violations.</span>
    </div>
    <div class="compose-box" id="anon-compose">
      <div class="compose-title">🌑 Ask Anonymously</div>
      <div class="form-group"><label>Your Question</label><textarea id="anon-q-input" rows="3" placeholder="What's on your mind? Ask freely..."></textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <div class="form-group"><label>Subject</label>
          <select id="anon-subject">
            <option value="DSA">DSA</option><option value="Computer Science">Computer Science</option>
            <option value="Networks">Networks</option><option value="Database">Database</option>
            <option value="OS">Operating Systems</option><option value="Math">Mathematics</option>
            <option value="Career">Career</option><option value="Web">Web Dev</option><option value="General">General</option>
          </select>
        </div>
        <div class="form-group"><label>Tags (comma separated)</label><input type="text" id="anon-tags" placeholder="e.g. Arrays, Pointers, OOP"></div>
      </div>
      <div class="compose-actions">
        <div class="shadow-mode-toggle" id="shadow-toggle" onclick="toggleShadow()">
          <div class="toggle-switch on" id="shadow-switch"></div>
          <span id="shadow-label">🌑 Shadow Mode ON — posting as <strong id="current-alias">...</strong></span>
        </div>
        <button class="btn-submit" id="anon-submit-btn" onclick="submitAnonQuestion()">✉️ Post Question</button>
      </div>
    </div>
    <div class="search-bar"><span class="search-icon">🔍</span><input type="text" id="anon-search" placeholder="Search questions..." oninput="filterAnonQuestions()"></div>
  </div>
  <div class="container">
    <div class="tabs">
      <button class="tab-btn active" id="anon-tab-all" onclick="setAnonTab('all', this)">All Questions</button>
      <button class="tab-btn" id="anon-tab-mine" onclick="setAnonTab('mine', this)">My Questions</button>
    </div>
    <div class="post-list" id="anon-questions-list">${renderAnonQuestions(questions)}</div>
  </div>`;
}

function renderAnonQuestions(questions) {
  if (!questions.length) return `<div class="empty-state"><div class="empty-state-icon">🌑</div><div class="empty-state-title">No questions yet</div><div class="empty-state-desc">Be the first to ask anonymously!</div></div>`;
  return questions.map(q => `
    <div class="post-card" id="q-${q.id}">
      <div class="post-header">
        <div class="post-author">
          <div class="avatar" style="background:${avatarColor(q.alias)};color:white">${q.alias.slice(0,2).toUpperCase()}</div>
          <div>
            <div class="post-alias">${q.shadowMode ? '🌑 ' + esc(q.alias) : esc(q.alias)}</div>
            <div class="post-time">${timeAgo(q.timestamp)} · ${esc(q.subject)}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          ${q.shadowMode ? '<span class="tag tag-purple">Shadow Mode</span>' : ''}
          <span style="font-size:0.8rem;color:var(--text-muted)">💬 ${q.answers.length}</span>
        </div>
      </div>
      <div class="post-body">${esc(q.question)}</div>
      <div class="post-tags">${(q.tags||[]).map(t=>`<span class="tag tag-purple">${esc(t)}</span>`).join('')}</div>
      <div class="post-actions">
        <button class="action-btn" onclick="voteQ('${q.id}','up')">👍 ${q.votes}</button>
        <button class="action-btn" onclick="toggleAnswers('${q.id}')">💬 ${q.answers.length} Answers</button>
        <button class="action-btn" onclick="openAnswerBox('${q.id}')">✍️ Answer</button>
      </div>
      <div id="answers-${q.id}" style="display:none" class="replies-section">
        ${q.answers.length ? q.answers.map(a=>`
          <div class="reply-card">
            <div class="reply-author">${a.isTeacher ? '👨‍🏫 ' : '🎓 '}${esc(a.responderAlias)} · ${timeAgo(a.timestamp)}</div>
            <div>${esc(a.answer)}</div>
          </div>`).join('') : '<div style="color:var(--text-muted);font-size:0.875rem;padding:0.5rem">No answers yet.</div>'}
        <div id="answer-box-${q.id}" style="display:none;margin-top:0.75rem">
          <div class="form-group"><label>Your Answer</label><textarea id="answer-input-${q.id}" rows="2" placeholder="Share your knowledge..."></textarea></div>
          <button class="btn-submit" style="font-size:0.8rem;padding:0.5rem 1.2rem" onclick="submitAnswer('${q.id}')">Post Answer</button>
        </div>
      </div>
    </div>`).join('');
}

// ---- DSA ROOM PAGE ----
function renderDSAPage() {
  const posts = DB.getDSAPosts('all');
  return `
  <div class="room-header">
    <div class="room-title-row">
      <div class="room-icon" style="background:rgba(34,211,238,0.12)">🔢</div>
      <div><div class="room-title">DSA Room</div><div class="room-desc">Share DSA questions, solutions, and code. Filter by difficulty. Upvote the best solutions.</div></div>
    </div>
  </div>
  <div class="dsa-grid">
    <div>
      <div class="compose-box" id="dsa-compose">
        <div class="compose-title">🔢 Share a DSA Problem</div>
        <div class="form-group"><label>Problem Title</label><input type="text" id="dsa-title" placeholder="e.g. Longest Substring Without Repeating Characters"></div>
        <div class="form-group"><label>Description / Approach</label><textarea id="dsa-body" rows="3" placeholder="Explain the problem and your approach..."></textarea></div>
        <div class="form-group"><label>Code Solution</label><textarea id="dsa-code" rows="5" placeholder="Paste your code here..." style="font-family:monospace;font-size:0.83rem"></textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
          <div class="form-group"><label>Difficulty</label>
            <select id="dsa-difficulty">
              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
          </div>
          <div class="form-group"><label>Topic</label>
            <select id="dsa-topic">
              <option value="arrays">Arrays</option><option value="strings">Strings</option>
              <option value="trees">Trees</option><option value="graphs">Graphs</option>
              <option value="dp">Dynamic Programming</option><option value="sorting">Sorting</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <button class="btn-submit" onclick="submitDSA()" id="dsa-submit-btn">📤 Share Problem</button>
      </div>
    </div>
    <div>
      <div class="difficulty-tabs">
        <button class="diff-tab easy active" id="dsa-f-all" onclick="setDSAFilter('all', this)">All</button>
        <button class="diff-tab easy" id="dsa-f-easy" onclick="setDSAFilter('easy', this)">🟢 Easy</button>
        <button class="diff-tab medium" id="dsa-f-medium" onclick="setDSAFilter('medium', this)">🟡 Medium</button>
        <button class="diff-tab hard" id="dsa-f-hard" onclick="setDSAFilter('hard', this)">🔴 Hard</button>
      </div>
      <div class="post-list" id="dsa-list">${renderDSAPosts(posts)}</div>
    </div>
  </div>`;
}

function renderDSAPosts(posts) {
  if (!posts.length) return `<div class="empty-state"><div class="empty-state-icon">🔢</div><div class="empty-state-title">No problems yet</div><div class="empty-state-desc">Share the first DSA problem!</div></div>`;
  return posts.map(p => `
    <div class="post-card" id="dsa-${p.id}">
      <div class="post-header">
        <div class="post-author">
          <div class="avatar" style="background:${avatarColor(p.alias)};color:white">${p.alias.slice(0,2).toUpperCase()}</div>
          <div>
            <div class="post-alias">${esc(p.alias)}</div>
            <div class="post-time">${timeAgo(p.timestamp)}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px">${diffBadge(p.difficulty)}<span class="tag tag-cyan">${esc(p.topic)}</span></div>
      </div>
      <div class="post-alias" style="font-size:1rem;margin-bottom:0.5rem">${esc(p.title)}</div>
      <div class="post-body">${esc(p.body)}</div>
      ${p.code ? `<div class="code-block" style="position:relative">${esc(p.code)}<button class="action-btn" style="position:absolute;top:5px;right:5px;padding:3px;font-size:0.7rem;background:rgba(255,255,255,0.05)" onclick="copyToClipboard(\`${esc(p.code).replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`)">📋 Copy</button></div>` : ''}
      <div class="post-actions" style="margin-top:1rem">
        <button class="action-btn ${(p.likes||[]).includes(currentUser?.id) ? 'liked' : ''}" onclick="likeDSA('${p.id}')">❤️ ${(p.likes||[]).length}</button>
        <button class="action-btn" onclick="toggleDSASolutions('${p.id}')">💡 ${p.solutions.length} Solutions</button>
        <button class="action-btn" onclick="openDSASolveBox('${p.id}')">✍️ Solution</button>
      </div>
      <div id="dsa-sols-${p.id}" style="display:none" class="replies-section">
        ${p.solutions.map(s=>`<div class="reply-card"><div class="reply-author">🎓 ${esc(s.alias)} · ${timeAgo(s.timestamp)}</div><div>${esc(s.solution)}</div>${s.code?`<div class="code-block">${esc(s.code)}</div>`:''}</div>`).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;padding:0.5rem">No solutions yet.</div>'}
        <div id="dsa-solve-box-${p.id}" style="display:none;margin-top:0.75rem">
          <div class="form-group"><label>Explain your solution</label><textarea id="dsa-sol-text-${p.id}" rows="2" placeholder="Your approach..."></textarea></div>
          <div class="form-group"><label>Code (optional)</label><textarea id="dsa-sol-code-${p.id}" rows="3" placeholder="Your code..." style="font-family:monospace;font-size:0.82rem"></textarea></div>
          <button class="btn-submit" style="font-size:0.8rem;padding:0.5rem 1.2rem" onclick="submitDSASolution('${p.id}')">Post Solution</button>
        </div>
      </div>
    </div>`).join('');
}

// ---- HACKATHON PAGE ----
function renderHackathonPage() {
  const teams = DB.getTeams();
  return `
  <div class="room-header">
    <div class="room-title-row">
      <div class="room-icon" style="background:rgba(251,146,60,0.12)">🚀</div>
      <div><div class="room-title">Hackathon Team Finder</div><div class="room-desc">Flying solo? Find your dream team. Post your hackathon, define skills needed, connect with builders.</div></div>
    </div>
    <button class="btn-submit" onclick="openCreateTeamModal()" id="create-team-btn" style="margin-bottom:1.5rem">+ Create Team Listing</button>
    <div class="search-bar"><span class="search-icon">🔍</span><input type="text" id="hack-search" placeholder="Search hackathons, skills..." oninput="filterTeams()"></div>
    <div class="tabs">
      <button class="tab-btn active" onclick="setHackTab('all',this)">All Teams</button>
      <button class="tab-btn" onclick="setHackTab('open',this)">Open Spots</button>
      <button class="tab-btn" onclick="setHackTab('mine',this)">My Teams</button>
    </div>
  </div>
  <div class="team-cards-grid" id="team-grid">${renderTeamCards(teams)}</div>`;
}

const CARD_VARIANTS = ['purple','cyan','pink','green'];
function renderTeamCards(teams) {
  if (!teams.length) return `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">🚀</div><div class="empty-state-title">No teams listed yet</div><div class="empty-state-desc">Be the first to post a hackathon team!</div></div>`;
  return teams.map((t, i) => {
    const variant = CARD_VARIANTS[i % 4];
    const isMember = currentUser && t.members.includes(currentUser.id);
    const full = t.spotsLeft <= 0;
    return `
    <div class="team-card ${variant}" id="team-${t.id}">
      <div class="team-card-header">
        <div>
          <div class="hackathon-name">${esc(t.hackName)}</div>
          <div class="team-owner">by ${esc(t.alias)}</div>
        </div>
        <span class="spots-badge ${full ? 'spots-full' : 'spots-open'}">${full ? '🔴 Full' : `🟢 ${t.spotsLeft} spots`}</span>
      </div>
      <div style="font-size:0.875rem;color:var(--text-secondary);line-height:1.5">${esc(t.desc)}</div>
      <div class="skills-wanted">${(t.skills||[]).map(s=>`<span class="tag tag-cyan">${esc(s)}</span>`).join('')}</div>
      <div class="team-meta">
        <span>👥 ${t.members.length}/${t.totalSpots}</span>
        <span>⏳ ${t.daysLeft}d left</span>
      </div>
      <button class="join-btn" ${isMember||full?'disabled':''} onclick="joinTeam('${t.id}')">
        ${isMember ? '✅ Joined' : full ? 'Team Full' : '🤝 Request to Join'}
      </button>
    </div>`;
  }).join('');
}

// ---- AI CHATBOT PAGE ----
function renderAIPage() {
  return `
  <div class="room-header" style="padding-bottom:0">
    <div class="room-title-row">
      <div class="room-icon" style="background:rgba(74,222,128,0.12)">🤖</div>
      <div><div class="room-title">ShadowBot — AI Study Assistant</div><div class="room-desc">Free, subscription-free AI chatbot for CS doubts, DSA help, and study guidance.</div></div>
    </div>
  </div>
  <div class="chat-layout">
    <div class="chat-messages" id="chat-messages">
      <div class="chat-bubble ai">
        <div class="bubble-avatar">🤖</div>
        <div class="bubble-content">
          <strong>ShadowBot</strong><br>
          ${renderMarkdown("👋 Hello! I'm **ShadowBot**, your free AI study buddy!\n\nI can help with DSA questions, programming concepts, placement prep, and general CS topics — all without any subscription.\n\nWhat would you like to learn today? 🚀")}
        </div>
      </div>
    </div>
    <div class="chat-input-bar">
      <button class="action-btn" id="voice-btn" onclick="startVoiceInput()" title="Voice Input" style="border:none;background:transparent;font-size:1.2rem">🎤</button>
      <input type="text" id="chat-input" placeholder="Ask me anything — DSA, Python, Networks, Career..." onkeydown="if(event.key==='Enter')sendChat()">
      <button class="send-btn" onclick="sendChat()" id="send-chat-btn" title="Send">➤</button>
    </div>
    <div style="text-align:center;font-size:0.75rem;color:var(--text-muted);margin-top:0.5rem">
      Free AI · No subscription · No data sent to external servers
    </div>
  </div>`;
}

// ---- DOUBT ROOM PAGE ----
function renderDoubtPage() {
  const doubts = DB.getDoubts();
  return `
  <div class="room-header">
    <div class="room-title-row">
      <div class="room-icon" style="background:rgba(244,114,182,0.12)">💬</div>
      <div><div class="room-title">Doubt Room</div><div class="room-desc">Ask doubts, get peer answers, and grow together. Toggle solved when your doubt is cleared.</div></div>
    </div>
    <div class="compose-box" id="doubt-compose">
      <div class="compose-title">💬 Post a Doubt</div>
      <div class="form-group"><label>Your Doubt</label><textarea id="doubt-input" rows="3" placeholder="Describe your doubt clearly..."></textarea></div>
      <div class="form-group"><label>Subject</label>
        <select id="doubt-subject">
          <option>DSA</option><option>Computer Science</option><option>Networks</option>
          <option>Database</option><option>OS</option><option>Math</option>
          <option>Career</option><option>Web</option><option>General</option>
        </select>
      </div>
      <button class="btn-submit" onclick="submitDoubt()" id="doubt-submit-btn">📮 Post Doubt</button>
    </div>
    <div class="search-bar"><span class="search-icon">🔍</span><input type="text" id="doubt-search" placeholder="Search doubts..." oninput="filterDoubts()"></div>
    <div class="tabs">
      <button class="tab-btn active" onclick="setDoubtTab('all',this)">All</button>
      <button class="tab-btn" onclick="setDoubtTab('unsolved',this)">Unsolved</button>
      <button class="tab-btn" onclick="setDoubtTab('solved',this)">✅ Solved</button>
    </div>
  </div>
  <div class="container">
    <div class="post-list" id="doubt-list">${renderDoubtPosts(doubts)}</div>
  </div>`;
}

function renderDoubtPosts(doubts) {
  if (!doubts.length) return `<div class="empty-state"><div class="empty-state-icon">💬</div><div class="empty-state-title">No doubts yet</div><div class="empty-state-desc">Post the first doubt!</div></div>`;
  return doubts.map(d => `
    <div class="post-card" id="doubt-${d.id}">
      <div class="post-header">
        <div class="post-author">
          <div class="avatar" style="background:${avatarColor(d.alias)};color:white">${d.alias.slice(0,2).toUpperCase()}</div>
          <div>
            <div class="post-alias">${esc(d.alias)}</div>
            <div class="post-time">${timeAgo(d.timestamp)} · ${esc(d.subject)}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          ${d.solved ? '<span class="tag tag-green">✅ Solved</span>' : '<span class="tag tag-orange">⏳ Unsolved</span>'}
        </div>
      </div>
      <div class="post-body">${esc(d.question)}</div>
      <div class="post-actions">
        <button class="action-btn" onclick="toggleDoubtReplies('${d.id}')">💬 ${d.replies.length} Replies</button>
        <button class="action-btn" onclick="openDoubtReplyBox('${d.id}')">✍️ Reply</button>
        ${!d.solved && currentUser?.id === d.userId ? `<button class="action-btn" onclick="markSolved('${d.id}')">✅ Mark Solved</button>` : ''}
      </div>
      <div id="doubt-replies-${d.id}" style="display:none" class="replies-section">
        ${d.replies.map(r=>`<div class="reply-card"><div class="reply-author">🎓 ${esc(r.alias)} · ${timeAgo(r.timestamp)}</div><div>${esc(r.reply)}</div></div>`).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;padding:0.5rem">No replies yet.</div>'}
        <div id="doubt-reply-box-${d.id}" style="display:none;margin-top:0.75rem">
          <div class="form-group"><label>Your Reply</label><textarea id="doubt-reply-input-${d.id}" rows="2" placeholder="Help them out!"></textarea></div>
          <button class="btn-submit" style="font-size:0.8rem;padding:0.5rem 1.2rem" onclick="submitDoubtReply('${d.id}')">Post Reply</button>
        </div>
      </div>
    </div>`).join('');
}

// ---- AUTH PAGE ----
function renderAuthPage() {
  return `
  <div class="auth-page">
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%, rgba(139,92,246,0.15) 0%, transparent 70%);pointer-events:none"></div>
    <div class="auth-card">
      <div class="auth-logo">
        <div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:0.5rem">
          <div class="brand-icon">🌑</div>
          <span class="brand-name">ShadowLearn</span>
        </div>
      </div>
      <div id="auth-form-container">${renderLoginForm()}</div>
    </div>
  </div>`;
}

function renderLoginForm() {
  return `
  <div class="auth-title">Welcome back 👋</div>
  <p class="auth-sub">Sign in to your ShadowLearn account</p>
  <div class="form-group"><label>Email</label><input type="email" id="login-email" placeholder="you@college.edu"></div>
  <div class="form-group"><label>Password</label><input type="password" id="login-password" placeholder="••••••••" onkeydown="if(event.key==='Enter')doLogin()"></div>
  <button class="btn-submit" style="width:100%;justify-content:center;margin-top:0.5rem" onclick="doLogin()" id="do-login-btn">Sign In</button>
  <div class="auth-toggle">Don't have an account? <a onclick="switchToRegister()" id="switch-to-register">Sign Up</a></div>`;
}

function renderRegisterForm() {
  return `
  <div class="auth-title">Join ShadowLearn 🚀</div>
  <p class="auth-sub">Create your free privacy-first account</p>
  <div class="form-group"><label>Full Name</label><input type="text" id="reg-name" placeholder="Your name"></div>
  <div class="form-group"><label>Email</label><input type="email" id="reg-email" placeholder="you@college.edu"></div>
  <div class="form-group"><label>Password</label><input type="password" id="reg-password" placeholder="Min 6 characters" onkeydown="if(event.key==='Enter')doRegister()"></div>
  <div class="form-group"><label>Role</label>
    <select id="reg-role"><option value="student">🎓 Student</option><option value="teacher">👨‍🏫 Teacher / TA</option></select>
  </div>
  <button class="btn-submit" style="width:100%;justify-content:center;margin-top:0.5rem" onclick="doRegister()" id="do-register-btn">Create Account</button>
  <div class="auth-toggle">Already have an account? <a onclick="switchToLogin()" id="switch-to-login">Sign In</a></div>`;
}

// ==========================================
//  EVENT HANDLERS — Global (window-attached)
// ==========================================

window.navigate = function(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const target = document.getElementById(`page-${page}`);
  if (target) {
    currentPage = page;
    target.classList.add('active');
    // Refresh content when navigating
    if (page === 'anon') target.innerHTML = renderAnonPage(), bindAnonAlias();
    if (page === 'dsa') target.innerHTML = renderDSAPage();
    if (page === 'hackathon') target.innerHTML = renderHackathonPage();
    if (page === 'doubt') target.innerHTML = renderDoubtPage();
    if (page === 'ai') target.innerHTML = renderAIPage(), bindChatHistory();
    const navBtn = document.getElementById(`nav-${page}`);
    if (navBtn) navBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

function updateNavState() {
  const navBtn = document.getElementById(`nav-${currentPage}`);
  if (navBtn) navBtn.classList.add('active');
}

function requireLogin(action) {
  if (!currentUser) {
    toast('Please sign in to ' + action, 'info');
    navigate('auth');
    return false;
  }
  return true;
}

// ---- Shadow Mode ----
let _currentAlias = DB.generateAlias();
function bindAnonAlias() {
  const el = document.getElementById('current-alias');
  if (el) el.textContent = _currentAlias;
  const sw = document.getElementById('shadow-switch');
  if (sw) sw.className = 'toggle-switch ' + (shadowModeOn ? 'on' : '');
}

window.toggleShadow = function() {
  shadowModeOn = !shadowModeOn;
  const sw = document.getElementById('shadow-switch');
  const lbl = document.getElementById('shadow-label');
  if (sw) sw.className = 'toggle-switch ' + (shadowModeOn ? 'on' : '');
  if (lbl) lbl.innerHTML = shadowModeOn
    ? `🌑 Shadow Mode ON — posting as <strong>${_currentAlias}</strong>`
    : `👤 Shadow Mode OFF — posting as <strong>${currentUser?.name || 'your name'}</strong>`;
};

// ---- Anon Q&A ----
window.submitAnonQuestion = function() {
  if (!requireLogin('post a question')) return;
  const q = document.getElementById('anon-q-input').value.trim();
  const subject = document.getElementById('anon-subject').value;
  const tags = document.getElementById('anon-tags').value.split(',').map(t=>t.trim()).filter(Boolean);
  if (!q) return toast('Please write your question', 'error');
  DB.postAnonQuestion(currentUser.id, q, subject, tags, shadowModeOn);
  toast('Question posted anonymously! 🌑', 'success');
  document.getElementById('anon-q-input').value = '';
  document.getElementById('anon-tags').value = '';
  _currentAlias = DB.generateAlias();
  document.getElementById('anon-questions-list').innerHTML = renderAnonQuestions(DB.getAnonQuestions());
  bindAnonAlias();
};

window.voteQ = function(id, dir) {
  DB.voteQuestion(id, dir);
  navigate('anon');
};

window.toggleAnswers = function(id) {
  const el = document.getElementById(`answers-${id}`);
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
};

window.openAnswerBox = function(id) {
  if (!requireLogin('answer a question')) return;
  toggleAnswers(id);
  const box = document.getElementById(`answer-box-${id}`);
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
};

window.submitAnswer = function(qid) {
  if (!requireLogin('answer')) return;
  const input = document.getElementById(`answer-input-${qid}`);
  const ans = input?.value.trim();
  if (!ans) return toast('Write an answer first', 'error');
  const isTeacher = currentUser.role === 'teacher';
  const alias = isTeacher ? `${currentUser.name} (Teacher)` : (shadowModeOn ? _currentAlias : currentUser.name);
  DB.answerAnonQuestion(qid, currentUser.id, alias, ans, isTeacher);
  toast('Answer posted! ✅', 'success');
  navigate('anon');
};

window.setAnonTab = function(tab, btn) {
  document.querySelectorAll('#page-anon .tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  let q = DB.getAnonQuestions();
  if (tab === 'mine' && currentUser) q = q.filter(x => x.realUserId === currentUser.id);
  document.getElementById('anon-questions-list').innerHTML = renderAnonQuestions(q);
};

window.filterAnonQuestions = function() {
  const term = document.getElementById('anon-search').value.toLowerCase();
  const q = DB.getAnonQuestions().filter(x =>
    x.question.toLowerCase().includes(term) ||
    x.subject.toLowerCase().includes(term) ||
    (x.tags||[]).some(t => t.toLowerCase().includes(term))
  );
  document.getElementById('anon-questions-list').innerHTML = renderAnonQuestions(q);
};

// ---- DSA ----
window.submitDSA = function() {
  if (!requireLogin('share a problem')) return;
  const title = document.getElementById('dsa-title').value.trim();
  const body = document.getElementById('dsa-body').value.trim();
  const code = document.getElementById('dsa-code').value.trim();
  const difficulty = document.getElementById('dsa-difficulty').value;
  const topic = document.getElementById('dsa-topic').value;
  if (!title || !body) return toast('Please fill title and description', 'error');
  const alias = shadowModeOn ? _currentAlias : currentUser.name;
  DB.postDSA(currentUser.id, alias, title, body, code, difficulty, topic);
  toast('DSA problem shared! 🔢', 'success');
  navigate('dsa');
};

window.likeDSA = function(id) {
  if (!requireLogin('like')) return;
  DB.likeDSA(id, currentUser.id);
  navigate('dsa');
};

window.toggleDSASolutions = function(id) {
  const el = document.getElementById(`dsa-sols-${id}`);
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
};

window.openDSASolveBox = function(id) {
  if (!requireLogin('submit a solution')) return;
  toggleDSASolutions(id);
  const box = document.getElementById(`dsa-solve-box-${id}`);
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
};

window.submitDSASolution = function(pid) {
  if (!requireLogin('submit solution')) return;
  const sol = document.getElementById(`dsa-sol-text-${pid}`)?.value.trim();
  const code = document.getElementById(`dsa-sol-code-${pid}`)?.value.trim();
  if (!sol) return toast('Write your solution explanation', 'error');
  const alias = shadowModeOn ? _currentAlias : currentUser.name;
  DB.solveDSA(pid, currentUser.id, alias, sol, code);
  toast('Solution posted! 💡', 'success');
  navigate('dsa');
};

window.setDSAFilter = function(f, btn) {
  document.querySelectorAll('.diff-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('dsa-list').innerHTML = renderDSAPosts(DB.getDSAPosts(f));
};

// ---- Hackathon ----
window.openCreateTeamModal = function() {
  if (!requireLogin('create a team listing')) return;
  const overlay = showModal({
    title: '🚀 Create Team Listing',
    subtitle: 'Let others know you need teammates!',
    content: `
      <div class="form-group"><label>Hackathon Name</label><input type="text" id="m-hack-name" placeholder="e.g. Smart India Hackathon 2025"></div>
      <div class="form-group"><label>Team Description</label><textarea id="m-hack-desc" rows="3" placeholder="What are you building? What skills do you need?"></textarea></div>
      <div class="form-group"><label>Skills Needed (comma separated)</label><input type="text" id="m-hack-skills" placeholder="React, Python, ML, UI/UX"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <div class="form-group"><label>Total Spots</label><input type="number" id="m-hack-spots" min="2" max="10" value="4"></div>
        <div class="form-group"><label>Days Until Deadline</label><input type="number" id="m-hack-days" min="1" value="14"></div>
      </div>`,
    actions: `
      <button class="btn-ghost" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
      <button class="btn-submit" id="modal-create-team-btn" onclick="submitCreateTeam(this)">🚀 Create Listing</button>`
  });
};

window.submitCreateTeam = function(btn) {
  const name = document.getElementById('m-hack-name').value.trim();
  const desc = document.getElementById('m-hack-desc').value.trim();
  const skills = document.getElementById('m-hack-skills').value.split(',').map(s=>s.trim()).filter(Boolean);
  const spots = document.getElementById('m-hack-spots').value;
  const days = document.getElementById('m-hack-days').value;
  if (!name || !desc) return toast('Please fill in the required fields', 'error');
  const alias = shadowModeOn ? _currentAlias : currentUser.name;
  DB.createTeam(currentUser.id, alias, name, desc, skills, spots, days);
  btn.closest('.modal-overlay').remove();
  toast('Team listing created! 🚀', 'success');
  navigate('hackathon');
};

window.joinTeam = function(id) {
  if (!requireLogin('join a team')) return;
  const result = DB.joinTeam(id, currentUser.id);
  if (result.error) return toast(result.error, 'error');
  toast('Successfully joined the team! 🤝', 'success');
  navigate('hackathon');
};

window.setHackTab = function(tab, btn) {
  document.querySelectorAll('#page-hackathon .tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  let teams = DB.getTeams();
  if (tab === 'open') teams = teams.filter(t => t.spotsLeft > 0);
  if (tab === 'mine' && currentUser) teams = teams.filter(t => t.members.includes(currentUser.id));
  document.getElementById('team-grid').innerHTML = renderTeamCards(teams);
};

window.filterTeams = function() {
  const term = document.getElementById('hack-search').value.toLowerCase();
  const teams = DB.getTeams().filter(t =>
    t.hackName.toLowerCase().includes(term) ||
    t.desc.toLowerCase().includes(term) ||
    (t.skills||[]).some(s => s.toLowerCase().includes(term))
  );
  document.getElementById('team-grid').innerHTML = renderTeamCards(teams);
};

// ---- AI Chat ----
function bindChatHistory() {
  if (!currentUser) return;
  const history = DB.getChatHistory(currentUser.id);
  const container = document.getElementById('chat-messages');
  if (!container || history.length === 0) return;
  history.slice(-20).forEach(msg => appendChatBubble(msg.role, msg.content, false));
  container.scrollTop = container.scrollHeight;
}

function appendChatBubble(role, content, save = true) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const isUser = role === 'user';
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${isUser ? 'user' : 'ai'}`;
  bubble.innerHTML = `
    <div class="bubble-avatar">${isUser ? (currentUser?.avatar || '👤') : '🤖'}</div>
    <div class="bubble-content">${isUser ? esc(content) : renderMarkdown(content)}</div>`;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  if (save && currentUser) DB.saveChatMessage(currentUser.id, role, content);
}

window.sendChat = async function() {
  if (chatTyping) return;
  const input = document.getElementById('chat-input');
  const msg = input?.value.trim();
  if (!msg) return;
  input.value = '';
  appendChatBubble('user', msg);

  // Typing indicator
  chatTyping = true;
  const container = document.getElementById('chat-messages');
  const typingEl = document.createElement('div');
  typingEl.className = 'chat-bubble ai';
  typingEl.id = 'typing-indicator';
  typingEl.innerHTML = `<div class="bubble-avatar">🤖</div><div class="bubble-content"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  container?.appendChild(typingEl);
  container.scrollTop = container.scrollHeight;

  const response = await getAIResponse(msg);
  typingEl.remove();
  chatTyping = false;
  appendChatBubble('ai', response);
  if (voiceEnabled) speak(response.replace(/<[^>]*>/g, '').replace(/[\*\#\`]/g, ''));
};

let voiceEnabled = false;
window.startVoiceInput = function() {
  const btn = document.getElementById('voice-btn');
  if (btn) btn.innerHTML = '🔴';
  voiceEnabled = true;
  listen(
    (text) => {
      document.getElementById('chat-input').value = text;
      sendChat();
    },
    () => { if (btn) btn.innerHTML = '🎤'; }
  );
};


// ---- Doubt Room ----
window.submitDoubt = function() {
  if (!requireLogin('post a doubt')) return;
  const q = document.getElementById('doubt-input').value.trim();
  const subject = document.getElementById('doubt-subject').value;
  if (!q) return toast('Please write your doubt', 'error');
  const alias = shadowModeOn ? _currentAlias : currentUser.name;
  DB.postDoubt(currentUser.id, alias, q, subject);
  toast('Doubt posted! 💬', 'success');
  navigate('doubt');
};

window.toggleDoubtReplies = function(id) {
  const el = document.getElementById(`doubt-replies-${id}`);
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
};

window.openDoubtReplyBox = function(id) {
  if (!requireLogin('reply')) return;
  toggleDoubtReplies(id);
  const box = document.getElementById(`doubt-reply-box-${id}`);
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
};

window.submitDoubtReply = function(did) {
  if (!requireLogin('reply')) return;
  const reply = document.getElementById(`doubt-reply-input-${did}`)?.value.trim();
  if (!reply) return toast('Write a reply first', 'error');
  const alias = shadowModeOn ? _currentAlias : currentUser.name;
  DB.replyDoubt(did, currentUser.id, alias, reply);
  toast('Reply posted! ✅', 'success');
  navigate('doubt');
};

window.markSolved = function(id) {
  DB.markDoubtSolved(id);
  toast('Marked as solved! ✅', 'success');
  navigate('doubt');
};

window.setDoubtTab = function(tab, btn) {
  document.querySelectorAll('#page-doubt .tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  let d = DB.getDoubts();
  if (tab === 'unsolved') d = d.filter(x => !x.solved);
  if (tab === 'solved') d = d.filter(x => x.solved);
  document.getElementById('doubt-list').innerHTML = renderDoubtPosts(d);
};

window.filterDoubts = function() {
  const term = document.getElementById('doubt-search').value.toLowerCase();
  const d = DB.getDoubts().filter(x =>
    x.question.toLowerCase().includes(term) ||
    x.subject.toLowerCase().includes(term)
  );
  document.getElementById('doubt-list').innerHTML = renderDoubtPosts(d);
};

// ---- Auth ----
window.switchToRegister = function() {
  document.getElementById('auth-form-container').innerHTML = renderRegisterForm();
};
window.switchToLogin = function() {
  document.getElementById('auth-form-container').innerHTML = renderLoginForm();
};

window.doLogin = function() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  if (!email || !pass) return toast('Please fill all fields', 'error');
  const result = DB.loginUser(email, pass);
  if (result.error) return toast(result.error, 'error');
  currentUser = result.user;
  sessionStorage.setItem('sl_user', JSON.stringify(currentUser));
  toast(`Welcome back, ${currentUser.name}! 👋`, 'success');
  document.getElementById('auth-area').innerHTML = renderAuthArea();
  navigate('home');
};

window.doRegister = function() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;
  if (!name || !email || !pass) return toast('Please fill all fields', 'error');
  if (pass.length < 6) return toast('Password must be at least 6 characters', 'error');
  const result = DB.registerUser(name, email, pass, role);
  if (result.error) return toast(result.error, 'error');
  currentUser = result.user;
  sessionStorage.setItem('sl_user', JSON.stringify(currentUser));
  toast(`Account created! Welcome, ${currentUser.name}! 🎉`, 'success');
  document.getElementById('auth-area').innerHTML = renderAuthArea();
  navigate('home');
};

window.showUserMenu = function() {
  const existing = document.getElementById('user-menu-popup');
  if (existing) { existing.remove(); return; }
  const menu = document.createElement('div');
  menu.id = 'user-menu-popup';
  menu.style.cssText = `position:fixed;top:75px;right:1.5rem;background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius);padding:0.75rem;z-index:5000;min-width:200px;box-shadow:var(--shadow-card)`;
  menu.innerHTML = `
    <div style="padding:0.5rem 0.75rem;font-weight:600;font-size:0.9rem">${esc(currentUser.name)}</div>
    <div style="padding:0 0.75rem;font-size:0.78rem;color:var(--text-muted);margin-bottom:0.75rem">${esc(currentUser.email)}</div>
    <div style="border-top:1px solid var(--border);padding-top:0.5rem">
      <button onclick="doLogout()" style="width:100%;text-align:left;padding:0.5rem 0.75rem;background:transparent;border:none;color:var(--text-secondary);cursor:pointer;border-radius:8px;font-family:Inter,sans-serif;font-size:0.875rem;transition:0.2s">🚪 Sign Out</button>
    </div>`;
  document.body.appendChild(menu);
  setTimeout(() => document.addEventListener('click', () => menu.remove(), { once: true }), 100);
};

window.doLogout = function() {
  currentUser = null;
  sessionStorage.removeItem('sl_user');
  toast('Signed out successfully', 'info');
  document.getElementById('auth-area').innerHTML = renderAuthArea();
  navigate('home');
};

// ---- Global events ----
function bindGlobalEvents() {
  bindAnonAlias();
  // Close menus on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.getElementById('user-menu-popup')?.remove();
  });
}

// ---- INIT ----
mount();
