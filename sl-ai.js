// ShadowLearn — AI Chatbot (no subscription API)
var KB = [
  {k:['big o','time complexity','asymptotic','complexity'], a:'📊 **Big-O Notation**:\n• O(1) — Constant (array access)\n• O(log n) — Logarithmic (binary search)\n• O(n) — Linear (single loop)\n• O(n log n) — Merge/quick sort\n• O(n²) — Nested loops (bubble sort)\n• O(2ⁿ) — Exponential (naive recursion)\n\n💡 Always aim for the lowest Big-O. Space complexity uses the same notation for memory!'},
  {k:['array','two pointer','sliding window'], a:'📦 **Arrays**:\n• Access O(1) | Search O(n) | Insert/Delete O(n)\n\n**Two Pointers pattern:**\n```\ndef pair_sum(arr, target):\n    l, r = 0, len(arr)-1\n    while l < r:\n        s = arr[l]+arr[r]\n        if s==target: return (l,r)\n        elif s<target: l+=1\n        else: r-=1\n```\nUsed in: Two Sum, Container with Most Water, 3Sum'},
  {k:['linked list','cycle','reverse list'], a:'🔗 **Linked List**:\n• Access O(n) | Insert/Delete at head O(1)\n\n**Floyd\'s Cycle Detection:**\n```\ndef hasCycle(head):\n    slow=fast=head\n    while fast and fast.next:\n        slow=slow.next\n        fast=fast.next.next\n        if slow==fast: return True\n    return False\n```'},
  {k:['dynamic programming','dp','memoization','tabulation','knapsack'], a:'🧠 **Dynamic Programming**:\nBreak into overlapping subproblems, store results.\n\n• **Top-Down** = Recursion + Cache (memoization)\n• **Bottom-Up** = Fill table iteratively\n\n```\nfrom functools import lru_cache\n@lru_cache(None)\ndef fib(n):\n    if n<=1: return n\n    return fib(n-1)+fib(n-2)\n```\n\n💡 If recursive solution recomputes same args → use DP!'},
  {k:['tree','binary tree','bst','traversal','inorder','preorder'], a:'🌳 **Binary Trees**:\n• BST: left < root < right\n• Inorder (L→Root→R) = sorted in BST\n• Preorder (Root→L→R) = copy tree\n• Postorder (L→R→Root) = delete tree\n\n```\ndef height(node):\n    if not node: return 0\n    return 1+max(height(node.left),height(node.right))\n```'},
  {k:['graph','bfs','dfs','breadth','depth','shortest path'], a:'🕸️ **Graphs — BFS template:**\n```\nfrom collections import deque\ndef bfs(graph, start):\n    visited={start}\n    q=deque([start])\n    while q:\n        node=q.popleft()\n        for nb in graph[node]:\n            if nb not in visited:\n                visited.add(nb)\n                q.append(nb)\n```\nBFS = shortest path (unweighted) | DFS = cycle detection, topological sort'},
  {k:['stack','queue','deque'], a:'📚 **Stack (LIFO) vs Queue (FIFO)**:\n```\n# Stack\nstack=[]\nstack.append(x)  # push\nstack.pop()      # pop\n\n# Queue (use deque!)\nfrom collections import deque\nq=deque()\nq.append(x)   # enqueue\nq.popleft()   # dequeue\n```\nStack uses: Undo, balanced parentheses, call stack\nQueue uses: BFS, scheduling, print queues'},
  {k:['sorting','merge sort','quick sort','bubble sort','heap sort'], a:'🔀 **Sorting Comparison**:\n| Algorithm | Avg | Worst | Space |\n|-----------|-----|-------|-------|\n| Bubble | O(n²) | O(n²) | O(1) |\n| Merge | O(n log n) | O(n log n) | O(n) |\n| Quick | O(n log n) | O(n²) | O(log n) |\n| Heap | O(n log n) | O(n log n) | O(1) |\n\n💡 Use Merge Sort for stability, Quick Sort for avg performance.'},
  {k:['hashmap','dictionary','hash table','hash'], a:'🗝️ **HashMap**: O(1) avg lookup/insert\n```\n# Frequency count\nfrom collections import Counter\nfreq = Counter(array)\n\n# Two Sum with hashmap\ndef twoSum(nums, target):\n    seen={}\n    for i,n in enumerate(nums):\n        if target-n in seen: return [seen[target-n],i]\n        seen[n]=i\n```\nUse cases: caching, frequency count, anagram detection'},
  {k:['recursion','recursive','base case'], a:'🔄 **Recursion** — 3 laws:\n1. Must have a **base case**\n2. Must move toward base case\n3. Must call itself\n\n```\ndef factorial(n):\n    if n==0: return 1   # base case\n    return n*factorial(n-1)\n```\n\n⚠️ Each call uses stack memory → O(n) space. For large n, use iteration!'},
  {k:['oop','object oriented','class','inheritance','polymorphism','encapsulation'], a:'🏗️ **OOP 4 Pillars**:\n1. **Encapsulation** — Bundle data+methods, hide internals\n2. **Inheritance** — Child class gets parent properties\n3. **Polymorphism** — Same method, different behavior\n4. **Abstraction** — Hide complexity, show interface only\n\nAnalogy: Car (abstraction) → Engine hidden (encapsulation) → ElectricCar extends Car (inheritance) → Both drive() differently (polymorphism)'},
  {k:['tcp','udp','http','https','network','protocol'], a:'🌐 **Networking**:\n• **TCP** — reliable, ordered, connection-oriented (HTTP, FTP, email)\n• **UDP** — fast, no guarantee (DNS, streaming, gaming)\n• **HTTP** — port 80, stateless\n• **HTTPS** — HTTP + TLS, port 443\n\nTCP Handshake: SYN → SYN-ACK → ACK\n\nHTTP Methods: GET(read) POST(create) PUT(update) DELETE(remove)'},
  {k:['sql','database','join','normalization','acid','index'], a:'🗄️ **DBMS Cheatsheet**:\n• **ACID** = Atomicity, Consistency, Isolation, Durability\n• **Normalization**: 1NF→2NF→3NF (reduce redundancy)\n```\nINNER JOIN -- only matching rows\nLEFT JOIN  -- all left + matched right\nRIGHT JOIN -- all right + matched left\nFULL JOIN  -- all rows from both\n```\n**Index** → speeds SELECT, slightly slows INSERT'},
  {k:['git','github','commit','branch','merge','version control'], a:'🔀 **Git Commands**:\n```\ngit init          # new repo\ngit clone <url>   # copy remote repo\ngit add .         # stage all\ngit commit -m ""  # save snapshot\ngit push          # send to remote\ngit pull          # fetch + merge\ngit branch <name> # create branch\ngit checkout <b>  # switch branch\ngit merge <b>     # merge branch\ngit log --oneline # history\n```\n💡 Rule: commit often, write clear messages!'},
  {k:['python','list comprehension','lambda','enumerate','zip'], a:'🐍 **Python Quick Tips**:\n```\n# List comprehension\nstrs = [x**2 for x in range(10) if x%2==0]\n\n# Lambda\ndouble = lambda x: x*2\n\n# Enumerate\nfor i,val in enumerate([\'a\',\'b\',\'c\']):\n    print(i, val)\n\n# Dict comprehension\nword_len = {w:len(w) for w in [\'hello\',\'world\']}\n\n# Zip\nfor a,b in zip([1,2],[\'x\',\'y\']):\n    print(a,b)\n```'},
  {k:['placement','interview','resume','internship','job'], a:'🎯 **Placement Roadmap**:\n\n**Technical (6-12 months):**\n• DSA: LeetCode 150+ (Easy→Medium→Hard)\n• CS Subjects: OS, DBMS, Networks, OOP\n• Projects: 2-3 strong GitHub projects\n• Competitive Coding: Codeforces, HackerRank\n\n**Soft Skills:**\n• STAR method for behavioral questions\n• Communication + teamwork stories ready\n\n💡 3rd Year: DSA + internships | 7th Sem: Mock interviews'},
  {k:['heap','priority queue','min heap','max heap'], a:'🏔️ **Heap / Priority Queue**:\n• Min-Heap: root = smallest | Max-Heap: root = largest\n• Insert: O(log n) | Extract: O(log n) | Peek: O(1)\n```\nimport heapq\nh=[]\nheapq.heappush(h,3)\nheapq.heappush(h,1)\nprint(heapq.heappop(h))  # 1\n```\nUse cases: Kth largest, merge K sorted lists, Dijkstra'},
  {k:['hello','hi','hey','greet','start'], a:'👋 Hi! I\'m **ShadowBot** — your free AI study buddy!\n\nI can help with:\n• 🔢 DSA (arrays, trees, DP, graphs, sorting)\n• 💻 Python, OOP, Git, System Design\n• 🌐 Networks, OS, DBMS\n• 🎯 Placement & interview prep\n\nNo subscription needed — ask me anything! 🚀'},
  {k:['thanks','thank you','helpful','great'], a:'😊 You\'re welcome! Every expert was once a beginner.\n\nKeep practicing and you\'ll get there! Feel free to ask more anytime 💜'},
  {k:['operating system','os','process','thread','deadlock','scheduling'], a:'⚙️ **Operating Systems**:\n• **Process** = independent execution + own memory\n• **Thread** = lightweight, shares process memory\n• **Deadlock** = circular wait for resources\n\nDeadlock conditions (ALL must hold):\n1. Mutual Exclusion\n2. Hold & Wait\n3. No Preemption\n4. Circular Wait\n\nPrevention: Break any one condition!'},
  {k:['system design','scalability','load balancer','cache','microservice'], a:'🏗️ **System Design Basics**:\n• **Load Balancer** — distribute traffic across servers\n• **Cache (Redis)** — store frequent data in memory\n• **CDN** — serve static assets closer to users\n• **Database Sharding** — split DB horizontally\n• **Message Queue (Kafka)** — async communication\n\nApproach: Understand requirements → Estimate scale → Choose components → Deep dive → Optimize'}
];

function aiSearch(q){
  q=q.toLowerCase();
  var best=null, bestScore=0;
  KB.forEach(function(entry){
    var score=0;
    entry.k.forEach(function(key){
      if(q.indexOf(key)!==-1) score+=key.split(' ').length*2;
      else { key.split(' ').forEach(function(w){ if(w.length>3&&q.indexOf(w)!==-1) score+=1; }); }
    });
    if(score>bestScore){bestScore=score;best=entry;}
  });
  return bestScore>0?best.a:null;
}

function aiFallback(q){
  return '🔍 Great question about "'+q.slice(0,40)+(q.length>40?'...':'')+'"!\n\nTry asking about specific topics like:\n• Arrays, Trees, DP, Graphs, Sorting\n• Python, Git, OOP, SQL\n• OS, Networks, System Design\n• Placement prep\n\nOr check: **GeeksforGeeks**, **CS50 Harvard** (free), **LeetCode Discuss** 🚀';
}

SL.askAI = function(msg){
  return new Promise(function(resolve){
    setTimeout(function(){
      resolve(aiSearch(msg)||aiFallback(msg));
    }, 700+Math.random()*1000);
  });
};
