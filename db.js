// ==========================================
//  ShadowLearn — Local Database (localStorage)
//  Simulates backend storage + retrieval
//  Real identity stored; only alias shown publicly
// ==========================================

const DB_KEY = 'shadowlearn_db';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}


function initDB() {
  const defaults = {
    users: [],
    anonQuestions: [],
    dsaPosts: [],
    hackathonTeams: [],
    doubtPosts: [],
    chatHistory: {},
    flaggedContent: []
  };
  const current = localStorage.getItem(DB_KEY);
  if (!current) {
    localStorage.setItem(DB_KEY, JSON.stringify(defaults));
  } else {
    // Ensure all keys exist in current DB
    const db = JSON.parse(current);
    let changed = false;
    for (const key in defaults) {
      if (!db[key]) {
        db[key] = defaults[key];
        changed = true;
      }
    }
    if (changed) saveDB(db);
  }
}

function getDB() {
  return JSON.parse(localStorage.getItem(DB_KEY));
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// ---- Users ----
export function registerUser(name, email, password, role = 'student') {
  initDB();
  const db = getDB();
  if (db.users.find(u => u.email === email)) return { error: 'Email already registered' };
  const user = {
    id: uid(),
    name, email,
    password: btoa(password), // basic encoding (not real hashing – demo only)
    role,
    avatar: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
    avatarColor: ['#8b5cf6','#06b6d4','#f472b6','#4ade80','#fb923c'][Math.floor(Math.random()*5)],
    joinedAt: new Date().toISOString()
  };
  db.users.push(user);
  saveDB(db);
  const { password: _, ...safeUser } = user;
  return { user: safeUser };
}

export function loginUser(email, password) {
  initDB();
  const db = getDB();
  const user = db.users.find(u => u.email === email && u.password === btoa(password));
  if (!user) return { error: 'Invalid email or password' };
  const { password: _, ...safeUser } = user;
  return { user: safeUser };
}

export function getUserById(id) {
  const db = getDB();
  const user = db.users.find(u => u.id === id);
  if (!user) return null;
  const { password: _, ...safeUser } = user;
  return safeUser;
}

// Admin: get full user data including real identity for flagged retrieval
export function getFullUserById(id) {
  const db = getDB();
  return db.users.find(u => u.id === id) || null;
}

// ---- Anonymous Questions ----
const ALIASES = ['ShadowOwl','GhostCoder','PhantomLearner','MysticMind','NocturnalNerd',
  'CrypticScholar','VoidVoyager','AnonymousAce','BlurredBrain','EchoSeeker',
  'SilentSolver','NebulaNerd','StealthStudent','InklessInk','DarkDebugger'];

export function generateAlias() {
  return ALIASES[Math.floor(Math.random() * ALIASES.length)] + '#' + Math.floor(1000 + Math.random() * 9000);
}

export function postAnonQuestion(userId, question, subject, tags, shadowMode = true) {
  const db = getDB();
  const entry = {
    id: uid(),
    realUserId: userId,       // stored privately for admin retrieval
    alias: shadowMode ? generateAlias() : getUserById(userId)?.name || 'Student',
    shadowMode,
    question, subject,
    tags: tags || [],
    answers: [],
    votes: 0,
    timestamp: new Date().toISOString()
  };
  db.anonQuestions.unshift(entry);
  saveDB(db);
  return entry;
}

export function answerAnonQuestion(questionId, responderId, responderAlias, answer, isTeacher = false) {
  const db = getDB();
  const q = db.anonQuestions.find(q => q.id === questionId);
  if (!q) return null;
  q.answers.push({
    id: uid(),
    responderId, responderAlias, answer, isTeacher,
    timestamp: new Date().toISOString()
  });
  saveDB(db);
  return q;
}

export function voteQuestion(questionId, direction) {
  const db = getDB();
  const q = db.anonQuestions.find(q => q.id === questionId);
  if (q) { q.votes += direction === 'up' ? 1 : -1; saveDB(db); }
}

export function getAnonQuestions() {
  initDB();
  return getDB().anonQuestions;
}

// ---- DSA Posts ----
export function postDSA(userId, alias, title, body, code, difficulty, topic) {
  const db = getDB();
  const entry = {
    id: uid(),
    userId, alias,
    title, body, code,
    difficulty, // easy | medium | hard
    topic, // arrays, trees, dp, graphs, strings, sorting
    likes: [],
    solutions: [],
    timestamp: new Date().toISOString()
  };
  db.dsaPosts.unshift(entry);
  saveDB(db);
  return entry;
}

export function solveDSA(postId, userId, alias, solution, code) {
  const db = getDB();
  const p = db.dsaPosts.find(p => p.id === postId);
  if (!p) return null;
  p.solutions.push({ id: uid(), userId, alias, solution, code, timestamp: new Date().toISOString() });
  saveDB(db);
  return p;
}

export function likeDSA(postId, userId) {
  const db = getDB();
  const p = db.dsaPosts.find(p => p.id === postId);
  if (!p) return;
  const idx = p.likes.indexOf(userId);
  if (idx === -1) p.likes.push(userId); else p.likes.splice(idx, 1);
  saveDB(db);
  return p.likes;
}

export function getDSAPosts(filter = 'all') {
  initDB();
  const posts = getDB().dsaPosts;
  if (filter === 'all') return posts;
  return posts.filter(p => p.difficulty === filter);
}

// ---- Hackathon Teams ----
export function createTeam(creatorId, alias, hackName, desc, skills, totalSpots, daysLeft) {
  const db = getDB();
  const team = {
    id: uid(),
    creatorId, alias,
    hackName, desc,
    skills: skills || [],
    totalSpots: parseInt(totalSpots),
    spotsLeft: parseInt(totalSpots) - 1,
    daysLeft: parseInt(daysLeft),
    members: [creatorId],
    timestamp: new Date().toISOString()
  };
  db.hackathonTeams.unshift(team);
  saveDB(db);
  return team;
}

export function joinTeam(teamId, userId) {
  const db = getDB();
  const team = db.hackathonTeams.find(t => t.id === teamId);
  if (!team || team.spotsLeft <= 0) return { error: 'Team is full' };
  if (team.members.includes(userId)) return { error: 'Already joined' };
  team.members.push(userId);
  team.spotsLeft--;
  saveDB(db);
  return { team };
}

export function getTeams() {
  initDB();
  return getDB().hackathonTeams;
}

// ---- Doubt Posts ----
export function postDoubt(userId, alias, question, subject) {
  const db = getDB();
  const entry = {
    id: uid(),
    userId, alias,
    question, subject,
    replies: [],
    solved: false,
    votes: 0,
    timestamp: new Date().toISOString()
  };
  db.doubtPosts.unshift(entry);
  saveDB(db);
  return entry;
}

export function replyDoubt(doubtId, userId, alias, reply) {
  const db = getDB();
  const d = db.doubtPosts.find(d => d.id === doubtId);
  if (!d) return null;
  d.replies.push({ id: uid(), userId, alias, reply, timestamp: new Date().toISOString() });
  saveDB(db);
  return d;
}

export function markDoubtSolved(doubtId) {
  const db = getDB();
  const d = db.doubtPosts.find(d => d.id === doubtId);
  if (d) { d.solved = true; saveDB(db); }
}

export function getDoubts() {
  initDB();
  return getDB().doubtPosts;
}

// ---- Chat History ----
export function saveChatMessage(userId, role, content) {
  const db = getDB();
  if (!db.chatHistory[userId]) db.chatHistory[userId] = [];
  db.chatHistory[userId].push({ role, content, ts: new Date().toISOString() });
  // Keep last 100 messages
  if (db.chatHistory[userId].length > 100) db.chatHistory[userId] = db.chatHistory[userId].slice(-100);
  saveDB(db);
}

export function getChatHistory(userId) {
  initDB();
  return getDB().chatHistory[userId] || [];
}

// ---- Seed demo data ----
export function seedDemoData() {
  const db = getDB();
  if (db.anonQuestions.length > 0) return; // already seeded

  // Seed questions
  const demoQs = [
    { alias: 'ShadowOwl#4521', question: 'What is the difference between stack and heap memory?', subject: 'Computer Science', tags: ['Memory', 'OS', 'Concepts'], votes: 12 },
    { alias: 'GhostCoder#2288', question: 'How does dynamic programming differ from recursion?', subject: 'DSA', tags: ['DP', 'Recursion', 'Algorithms'], votes: 8 },
    { alias: 'PhantomLearner#9034', question: 'Can someone explain Big-O notation with real examples?', subject: 'DSA', tags: ['Big-O', 'Complexity'], votes: 22 },
  ];
  demoQs.forEach(q => {
    db.anonQuestions.push({ id: uid(), realUserId: 'demo', shadowMode: true, answers: [], timestamp: new Date(Date.now() - Math.random()*86400000*3).toISOString(), ...q });
  });

  // Seed DSA
  db.dsaPosts.push(
    { id: uid(), userId: 'demo', alias: 'AlgoAce', title: 'Two Sum — O(n) solution', body: 'Classic problem: find two numbers adding to target.', code: 'def twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target-n], i]\n        seen[n] = i', difficulty: 'easy', topic: 'arrays', likes: ['u1','u2'], solutions: [], timestamp: new Date(Date.now()-86400000).toISOString() },
    { id: uid(), userId: 'demo', alias: 'TreeTraverser', title: 'Binary Tree Level Order Traversal', body: 'BFS approach using a queue for level-order.', code: 'from collections import deque\ndef levelOrder(root):\n    if not root: return []\n    q, res = deque([root]), []\n    while q:\n        level = []\n        for _ in range(len(q)):\n            node = q.popleft()\n            level.append(node.val)\n            if node.left: q.append(node.left)\n            if node.right: q.append(node.right)\n        res.append(level)\n    return res', difficulty: 'medium', topic: 'trees', likes: ['u1'], solutions: [], timestamp: new Date(Date.now()-172800000).toISOString() }
  );

  // Seed Hackathon Teams
  db.hackathonTeams.push(
    { id: uid(), creatorId: 'demo2', alias: 'ByteBuilder', hackName: 'Smart India Hackathon', desc: 'AgriTech solution for crop monitoring using drones + IoT.', skills: ['IoT','Flutter','Node.js'], totalSpots: 3, spotsLeft: 1, daysLeft: 5, members: ['demo2','u3','u4'], timestamp: new Date().toISOString() },
    { id: uid(), creatorId: 'demo3', alias: 'NullPointer', hackName: 'NIT Hackfest', desc: 'Mental health chatbot with NLP and anonymous support.', skills: ['NLP','React','FastAPI'], totalSpots: 5, spotsLeft: 3, daysLeft: 20, members: ['demo3','u5'], timestamp: new Date().toISOString() }
  );

  // Seed Doubts
  db.doubtPosts.push(
    { id: uid(), userId: 'demo', alias: 'CuriousLearner', question: 'What is the difference between TCP and UDP? When to use each?', subject: 'Networks', replies: [{ id: uid(), userId:'demo2', alias:'NetNinja', reply:'TCP is connection-oriented and reliable. UDP is faster but no guarantee. Use TCP for file transfer, UDP for live video/games.', timestamp:new Date().toISOString() }], solved: true, votes: 7, timestamp: new Date(Date.now()-3600000*5).toISOString() },
    { id: uid(), userId: 'demo2', alias: 'Freshman2024', question: 'How do I start preparing for placements in 3rd year?', subject: 'Career', replies: [], solved: false, votes: 15, timestamp: new Date(Date.now()-3600000*2).toISOString() }
  );

  saveDB(db);
}

initDB();
