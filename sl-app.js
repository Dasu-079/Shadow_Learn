// ShadowLearn — Database (localStorage)
var SL = window.SL = {};

var DB_KEY = 'shadowlearn_db';
function getDB(){
  var d = localStorage.getItem(DB_KEY);
  if(!d){
    var empty = {users:[],anonQs:[],dsaPosts:[],teams:[],doubts:[],chatHistory:{}};
    localStorage.setItem(DB_KEY, JSON.stringify(empty));
    return empty;
  }
  return JSON.parse(d);
}
function saveDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2); }

var COLORS=['#8b5cf6','#06b6d4','#f472b6','#4ade80','#fb923c'];
var ALIASES=['ShadowOwl','GhostCoder','PhantomLearner','MysticMind','VoidVoyager','AnonymousAce','EchoSeeker','StealthStudent','NebulaNerd','DarkDebugger'];

SL.generateAlias = function(){ return ALIASES[Math.floor(Math.random()*ALIASES.length)]+'#'+Math.floor(1000+Math.random()*9000); };

SL.registerUser = function(name,email,password,role){
  var db=getDB();
  if(db.users.find(function(u){return u.email===email;})) return {error:'Email already registered'};
  var u={id:uid(),name:name,email:email,password:btoa(password),role:role||'student',
    avatar:name.split(' ').map(function(w){return w[0];}).join('').toUpperCase().slice(0,2),
    avatarColor:COLORS[Math.floor(Math.random()*COLORS.length)],joinedAt:new Date().toISOString()};
  db.users.push(u); saveDB(db);
  return {user:{id:u.id,name:u.name,email:u.email,role:u.role,avatar:u.avatar,avatarColor:u.avatarColor}};
};

SL.loginUser = function(email,password){
  var db=getDB();
  var u=db.users.find(function(u){return u.email===email&&u.password===btoa(password);});
  if(!u) return {error:'Invalid email or password'};
  return {user:{id:u.id,name:u.name,email:u.email,role:u.role,avatar:u.avatar,avatarColor:u.avatarColor}};
};

SL.postAnonQ = function(userId,question,subject,tags,shadowMode,alias){
  var db=getDB();
  var e={id:uid(),realUserId:userId,alias:alias,shadowMode:shadowMode,question:question,
    subject:subject,tags:tags||[],answers:[],votes:0,timestamp:new Date().toISOString()};
  db.anonQs.unshift(e); saveDB(db); return e;
};

SL.answerAnonQ = function(qid,userId,alias,answer,isTeacher){
  var db=getDB();
  var q=db.anonQs.find(function(x){return x.id===qid;});
  if(!q) return null;
  q.answers.push({id:uid(),userId:userId,alias:alias,answer:answer,isTeacher:!!isTeacher,timestamp:new Date().toISOString()});
  saveDB(db); return q;
};

SL.voteAnonQ = function(id,dir){
  var db=getDB();
  var q=db.anonQs.find(function(x){return x.id===id;});
  if(q){q.votes+=(dir==='up'?1:-1); saveDB(db);}
};

SL.getAnonQs = function(){ return getDB().anonQs; };

SL.postDSA = function(userId,alias,title,body,code,difficulty,topic){
  var db=getDB();
  var e={id:uid(),userId:userId,alias:alias,title:title,body:body,code:code,
    difficulty:difficulty,topic:topic,likes:[],solutions:[],timestamp:new Date().toISOString()};
  db.dsaPosts.unshift(e); saveDB(db); return e;
};

SL.likeDSA = function(id,userId){
  var db=getDB();
  var p=db.dsaPosts.find(function(x){return x.id===id;});
  if(!p) return;
  var i=p.likes.indexOf(userId);
  if(i===-1) p.likes.push(userId); else p.likes.splice(i,1);
  saveDB(db);
};

SL.solveDSA = function(pid,userId,alias,solution,code){
  var db=getDB();
  var p=db.dsaPosts.find(function(x){return x.id===pid;});
  if(!p) return null;
  p.solutions.push({id:uid(),userId:userId,alias:alias,solution:solution,code:code,timestamp:new Date().toISOString()});
  saveDB(db); return p;
};

SL.getDSA = function(filter){
  var posts=getDB().dsaPosts;
  return filter&&filter!=='all' ? posts.filter(function(p){return p.difficulty===filter;}) : posts;
};

SL.createTeam = function(creatorId,alias,hackName,desc,skills,totalSpots,daysLeft){
  var db=getDB();
  var t={id:uid(),creatorId:creatorId,alias:alias,hackName:hackName,desc:desc,
    skills:skills||[],totalSpots:+totalSpots,spotsLeft:+totalSpots-1,daysLeft:+daysLeft,
    members:[creatorId],timestamp:new Date().toISOString()};
  db.teams.unshift(t); saveDB(db); return t;
};

SL.joinTeam = function(id,userId){
  var db=getDB();
  var t=db.teams.find(function(x){return x.id===id;});
  if(!t||t.spotsLeft<=0) return {error:'Team is full'};
  if(t.members.indexOf(userId)!==-1) return {error:'Already joined'};
  t.members.push(userId); t.spotsLeft--; saveDB(db); return {team:t};
};

SL.getTeams = function(){ return getDB().teams; };

SL.postDoubt = function(userId,alias,question,subject){
  var db=getDB();
  var e={id:uid(),userId:userId,alias:alias,question:question,subject:subject,
    replies:[],solved:false,votes:0,timestamp:new Date().toISOString()};
  db.doubts.unshift(e); saveDB(db); return e;
};

SL.replyDoubt = function(did,userId,alias,reply){
  var db=getDB();
  var d=db.doubts.find(function(x){return x.id===did;});
  if(!d) return null;
  d.replies.push({id:uid(),userId:userId,alias:alias,reply:reply,timestamp:new Date().toISOString()});
  saveDB(db); return d;
};

SL.markSolved = function(id){
  var db=getDB(); var d=db.doubts.find(function(x){return x.id===id;});
  if(d){d.solved=true; saveDB(db);}
};

SL.getDoubts = function(){ return getDB().doubts; };

SL.saveChat = function(userId,role,content){
  var db=getDB();
  if(!db.chatHistory[userId]) db.chatHistory[userId]=[];
  db.chatHistory[userId].push({role:role,content:content,ts:new Date().toISOString()});
  if(db.chatHistory[userId].length>60) db.chatHistory[userId]=db.chatHistory[userId].slice(-60);
  saveDB(db);
};

SL.getChat = function(userId){ return (getDB().chatHistory[userId])||[]; };

// Seed demo data
SL.seed = function(){
  var db=getDB();
  if(db.anonQs.length>0) return;
  db.anonQs.push(
    {id:uid(),realUserId:'demo',alias:'ShadowOwl#4521',shadowMode:true,question:'What is the difference between stack and heap memory?',subject:'Computer Science',tags:['Memory','OS'],answers:[],votes:12,timestamp:new Date(Date.now()-86400000*2).toISOString()},
    {id:uid(),realUserId:'demo',alias:'GhostCoder#2288',shadowMode:true,question:'How does dynamic programming differ from recursion?',subject:'DSA',tags:['DP','Recursion'],answers:[],votes:8,timestamp:new Date(Date.now()-86400000).toISOString()},
    {id:uid(),realUserId:'demo',alias:'PhantomLearner#9034',shadowMode:true,question:'Can someone explain Big-O notation with real examples?',subject:'DSA',tags:['Big-O'],answers:[{id:uid(),userId:'demo2',alias:'Prof. Rajan (Teacher)',answer:'Big-O measures worst-case time complexity. O(1)=constant, O(n)=linear, O(n²)=quadratic. Binary search is O(log n) — halves input each step!',isTeacher:true,timestamp:new Date().toISOString()}],votes:22,timestamp:new Date(Date.now()-3600000*5).toISOString()}
  );
  db.dsaPosts.push(
    {id:uid(),userId:'demo',alias:'AlgoAce',title:'Two Sum — O(n) HashMap solution',body:'Use a hashmap to store seen values. For each number, check if its complement exists.',code:'def twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target-n], i]\n        seen[n] = i',difficulty:'easy',topic:'arrays',likes:['u1','u2'],solutions:[],timestamp:new Date(Date.now()-86400000).toISOString()},
    {id:uid(),userId:'demo',alias:'TreeTraverser',title:'Binary Tree Level Order Traversal',body:'BFS using a queue. Process nodes level by level.',code:'from collections import deque\ndef levelOrder(root):\n    if not root: return []\n    q, res = deque([root]), []\n    while q:\n        level = []\n        for _ in range(len(q)):\n            node = q.popleft()\n            level.append(node.val)\n            if node.left: q.append(node.left)\n            if node.right: q.append(node.right)\n        res.append(level)\n    return res',difficulty:'medium',topic:'trees',likes:['u1'],solutions:[],timestamp:new Date(Date.now()-172800000).toISOString()}
  );
  db.teams.push(
    {id:uid(),creatorId:'demo',alias:'CodeCrusader',hackName:'HackIndia 2025',desc:'Building an AI-powered traffic management system. Need ML engineers and React devs!',skills:['Python','TensorFlow','React'],totalSpots:4,spotsLeft:2,daysLeft:12,members:['demo','u2'],timestamp:new Date().toISOString()},
    {id:uid(),creatorId:'demo2',alias:'ByteBuilder',hackName:'Smart India Hackathon',desc:'AgriTech solution for crop monitoring using drones + IoT.',skills:['IoT','Flutter','Node.js'],totalSpots:3,spotsLeft:1,daysLeft:5,members:['demo2','u3','u4'],timestamp:new Date().toISOString()},
    {id:uid(),creatorId:'demo3',alias:'NullPointer',hackName:'NIT Hackfest',desc:'Mental health chatbot with NLP and anonymous peer support.',skills:['NLP','React','FastAPI'],totalSpots:5,spotsLeft:3,daysLeft:20,members:['demo3'],timestamp:new Date().toISOString()}
  );
  db.doubts.push(
    {id:uid(),userId:'demo',alias:'CuriousLearner',question:'What is the difference between TCP and UDP? When should I use each?',subject:'Networks',replies:[{id:uid(),userId:'demo2',alias:'NetNinja',reply:'TCP is connection-oriented and reliable (file transfer, web). UDP is faster but no guarantee (video streaming, gaming, DNS).',timestamp:new Date().toISOString()}],solved:true,votes:7,timestamp:new Date(Date.now()-3600000*5).toISOString()},
    {id:uid(),userId:'demo2',alias:'Freshman2024',question:'How do I start preparing for placements in 3rd year CS?',subject:'Career',replies:[],solved:false,votes:15,timestamp:new Date(Date.now()-3600000*2).toISOString()}
  );
  saveDB(db);
};
SL.seed();
