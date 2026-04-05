// ==========================================
//  ShadowLearn — AI Chatbot (No Subscription API)
//  Uses Wikimedia / free sources + rule-based NLP
// ==========================================

// Comprehensive knowledge base for student queries
const KNOWLEDGE_BASE = [
  // DSA
  { keys: ['big o','time complexity','space complexity','asymptotic'], answer: `📊 **Big-O Notation** — measures algorithm efficiency:\n• **O(1)** — Constant time (array access)\n• **O(log n)** — Logarithmic (binary search)\n• **O(n)** — Linear (loop through array)\n• **O(n log n)** — Linearithmic (merge sort)\n• **O(n²)** — Quadratic (nested loops, bubble sort)\n• **O(2ⁿ)** — Exponential (recursive Fibonacci naive)\n\n💡 *Tip*: Always aim for the smallest Big-O for optimal solutions. Space complexity follows the same notation for memory usage.` },
  { keys: ['array','arrays','list'], answer: `📦 **Arrays** — contiguous memory blocks:\n• Access: O(1) | Search: O(n) | Insert/Delete: O(n)\n• **Static arrays** (fixed size) vs **Dynamic arrays** (ArrayList, Python list)\n• Common patterns: Two Pointers, Sliding Window, Prefix Sum\n\n**Example (Two Pointers):**\n\`\`\`python\ndef pair_sum(arr, target):\n    l, r = 0, len(arr)-1\n    while l < r:\n        s = arr[l] + arr[r]\n        if s == target: return (l, r)\n        elif s < target: l += 1\n        else: r -= 1\n\`\`\`` },
  { keys: ['linked list','linkedlist'], answer: `🔗 **Linked List** — nodes linked via pointers:\n• Singly, Doubly, Circular\n• Access: O(n) | Insert/Delete at head: O(1)\n• Common problems: Reverse, Detect Cycle (Floyd's algo), Merge two lists\n\n**Cycle Detection:**\n\`\`\`python\ndef hasCycle(head):\n    slow, fast = head, head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow == fast: return True\n    return False\n\`\`\`` },
  { keys: ['sorting','sort','bubble sort','merge sort','quick sort'], answer: `🔀 **Sorting Algorithms:**\n| Algorithm | Best | Avg | Worst | Space |\n|-----------|------|-----|-------|-------|\n| Bubble | O(n) | O(n²) | O(n²) | O(1) |\n| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) |\n| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) |\n| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) |\n\n💡 Use **Merge Sort** when stability matters, **Quick Sort** for average-case performance.` },
  { keys: ['dynamic programming','dp','memoization','tabulation'], answer: `🧠 **Dynamic Programming (DP)**:\n• Break problem into overlapping subproblems\n• Store results to avoid recomputation\n\n**Two approaches:**\n• **Top-Down (Memoization)** — Recursion + cache\n• **Bottom-Up (Tabulation)** — Iterative, fill table\n\n**Fibonacci Example (Memoization):**\n\`\`\`python\nfrom functools import lru_cache\n@lru_cache(None)\ndef fib(n):\n    if n <= 1: return n\n    return fib(n-1) + fib(n-2)\n\`\`\`\n\n💡 *Pattern*: If recursive solution has repeated calls with same args → use DP!` },
  { keys: ['tree','binary tree','bst','binary search tree'], answer: `🌳 **Binary Trees:**\n• Each node has at most 2 children (left, right)\n• **BST property**: left < root < right\n\n**Traversals:**\n• Inorder (L-Root-R) → Sorted order in BST\n• Preorder (Root-L-R) → Tree copying\n• Postorder (L-R-Root) → Deletion\n• Level Order → BFS using queue\n\n**Tree Height:**\n\`\`\`python\ndef height(node):\n    if not node: return 0\n    return 1 + max(height(node.left), height(node.right))\n\`\`\`` },
  { keys: ['graph','graphs','bfs','dfs','breadth','depth'], answer: `🕸️ **Graphs** — vertices + edges:\n• **BFS** (queue) — shortest path in unweighted graph\n• **DFS** (stack/recursion) — cycle detection, topological sort\n\n**BFS Template:**\n\`\`\`python\nfrom collections import deque\ndef bfs(graph, start):\n    visited, queue = {start}, deque([start])\n    while queue:\n        node = queue.popleft()\n        for neighbor in graph[node]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                queue.append(neighbor)\n\`\`\`` },
  { keys: ['stack','queue'], answer: `📚 **Stack (LIFO) vs Queue (FIFO):**\n• **Stack** — push/pop from top: call stack, undo operations, balanced parentheses\n• **Queue** — enqueue/dequeue: BFS, scheduling, print queues\n\n\`\`\`python\n# Python Stack using list\nstack = []\nstack.append(1)  # push\nstack.pop()      # pop\n\n# Python Queue using deque\nfrom collections import deque\nqueue = deque()\nqueue.append(1)    # enqueue\nqueue.popleft()    # dequeue\n\`\`\`` },
  { keys: ['hash','hashmap','dictionary','hashtable'], answer: `🗝️ **HashMap / HashTable:**\n• Key-value pairs with O(1) average lookup/insert\n• Handles collisions via chaining or open addressing\n• Python: \`dict\`, Java: \`HashMap\`, JS: \`Map\` or \`{}\`\n\n**Common use cases:**\n• Frequency counting\n• Caching (memoization)\n• Two-sum style problems\n• Anagram detection\n\nWorst case: O(n) due to hash collisions.` },
  // OOP
  { keys: ['oop','object oriented','class','inheritance','polymorphism','encapsulation','abstraction'], answer: `🏗️ **OOP Pillars:**\n1. **Encapsulation** — Bundle data + methods, restrict direct access (private fields)\n2. **Inheritance** — Class inherits properties from parent (\`extends\`)\n3. **Polymorphism** — Same method, different behavior (method overriding)\n4. **Abstraction** — Hide complexity, show only interface\n\n**Analogy:** A Car class (abstraction) has Engine (encapsulation). ElectricCar extends Car (inheritance). Both drive() differently (polymorphism).` },
  // OS
  { keys: ['process','thread','multithreading','concurrency','deadlock'], answer: `⚙️ **OS: Processes & Threads:**\n• **Process** — Independent execution unit with its own memory\n• **Thread** — Lightweight process sharing memory with siblings\n• **Deadlock** — When processes wait for each other indefinitely\n\n**Deadlock conditions (all 4 must hold):**\n1. Mutual Exclusion\n2. Hold & Wait\n3. No Preemption\n4. Circular Wait\n\n**Prevention**: Break any one condition.` },
  { keys: ['tcp','udp','network','protocol','http','https'], answer: `🌐 **Networking Basics:**\n• **TCP** — Connection-oriented, reliable, ordered delivery (HTTP, FTP, email)\n• **UDP** — Connectionless, fast, no guarantee (DNS, video streaming, gaming)\n• **HTTP** — Application layer, stateless (port 80)\n• **HTTPS** — HTTP + TLS encryption (port 443)\n\n**TCP 3-Way Handshake:** SYN → SYN-ACK → ACK` },
  // DBMS
  { keys: ['sql','database','join','query','normalization','acid'], answer: `🗄️ **DBMS Essentials:**\n• **ACID** — Atomicity, Consistency, Isolation, Durability\n• **Normalization** — Reduce redundancy (1NF → 2NF → 3NF → BCNF)\n\n**SQL Joins:**\n\`\`\`sql\nINNER JOIN -- matching rows in both\nLEFT JOIN  -- all from left + matched right\nRIGHT JOIN -- all from right + matched left\nFULL JOIN  -- all rows from both\n\`\`\`\n\n**Index** — Speeds up SELECT, slows INSERT slightly.` },
  // Git
  { keys: ['git','github','version control','commit','branch','merge'], answer: `🔀 **Git Essentials:**\n\`\`\`bash\ngit init          # Initialize repo\ngit clone <url>   # Clone remote\ngit add .         # Stage all changes\ngit commit -m ""  # Commit\ngit push          # Push to remote\ngit pull          # Fetch + merge\ngit branch <name> # Create branch\ngit checkout <b>  # Switch branch\ngit merge <b>     # Merge branch\ngit log --oneline # History\n\`\`\`\n\n💡 **Golden Rule**: Commit early, commit often. Write meaningful commit messages.` },
  // Python
  { keys: ['python','py','list comprehension','lambda','decorator'], answer: `🐍 **Python Tips:**\n\`\`\`python\n# List comprehension\nsquares = [x**2 for x in range(10) if x % 2 == 0]\n\n# Lambda\ndouble = lambda x: x * 2\n\n# Dictionary comprehension\nword_len = {w: len(w) for w in ['hello','world']}\n\n# Enumerate\nfor i, val in enumerate(['a','b','c']):\n    print(i, val)\n\n# Zip\nfor a, b in zip([1,2,3], ['x','y','z']):\n    print(a, b)\n\`\`\`\n\n🐍 Python is beginner-friendly, great for competitive programming and data science!` },
  // Career
  { keys: ['placement','interview','resume','job','internship'], answer: `🎯 **Placement Prep Roadmap:**\n\n**Technical:**\n• **DSA** — LeetCode (Easy → Medium → Hard), 150+ problems\n• **CS Fundamentals** — OS, DBMS, Networks, OOP\n• **Projects** — 2-3 good GitHub projects\n• **Competitive Coding** — Codeforces, HackerRank\n\n**Soft Skills:**\n• HR questions: Strengths, weaknesses, STAR method\n• Communication, teamwork examples\n\n**Timeline:**\n• 3rd year: DSA focus + internships\n• 7th sem: Mock interviews, company research\n\n💡 Quality > Quantity. Understand patterns, not just solutions.` },
  // General
  { keys: ['hello','hi','hey','greet'], answer: `👋 Hey there! I'm **ShadowBot**, your AI study companion!\n\nI can help you with:\n• 📚 DSA concepts and code\n• 💻 Programming (Python, Java, C++)\n• 🗄️ DBMS, OS, Networks\n• 🔀 Git/GitHub\n• 🎯 Placement prep tips\n\nJust ask me anything! I'm here to help 24/7 without any subscription needed 🚀` },
  { keys: ['thanks','thank you','helpful'], answer: `😊 You're welcome! Keep learning, keep growing. Remember — every expert was once a beginner!\n\nFeel free to ask more questions anytime. ShadowLearn is here for you 🌟` },
  { keys: ['what can you do','help','who are you'], answer: `🤖 I'm **ShadowBot** — your free, subscription-free AI study buddy!\n\n**I can answer questions about:**\n• Data Structures & Algorithms (DSA)\n• Programming languages (Python, Java, C++, JS)\n• DBMS, Operating Systems, Computer Networks\n• Git, System Design basics\n• Placement & interview prep\n• General computer science concepts\n\n*Note: I'm a smart rule-based assistant optimized for student doubts. For complex original queries, I'll do my best!*` },
  { keys: ['recursion','recursive'], answer: `🔄 **Recursion** — a function calling itself:\n\n**Three laws of recursion:**\n1. Must have a **base case** (stopping condition)\n2. Must **change state** moving toward base case\n3. Must **call itself** recursively\n\n**Factorial Example:**\n\`\`\`python\ndef factorial(n):\n    if n == 0: return 1  # base case\n    return n * factorial(n - 1)\n\`\`\`\n\n💡 Every recursive solution can be converted to iterative using a stack!\n\n**Call Stack depth** = O(n) — beware of stack overflow for large inputs.` },
  { keys: ['heap','priority queue','min heap','max heap'], answer: `🏔️ **Heap / Priority Queue:**\n• **Min-Heap**: root is smallest element\n• **Max-Heap**: root is largest element\n• Insert: O(log n) | Extract min/max: O(log n) | Peek: O(1)\n\n**Python heapq:**\n\`\`\`python\nimport heapq\nh = []\nheapq.heappush(h, 3)\nheapq.heappush(h, 1)\nheapq.heappush(h, 5)\nprint(heapq.heappop(h))  # 1 (min)\n\`\`\`\n\n**Use cases**: K-th largest, merge K sorted lists, Dijkstra's algorithm.` },
  { keys: ['design pattern','singleton','factory','observer'], answer: `🏗️ **Design Patterns (OOP):**\n\n**Creational:**\n• **Singleton** — Only one instance of a class\n• **Factory** — Create objects without specifying exact class\n• **Builder** — Step-by-step object construction\n\n**Structural:**\n• **Adapter** — Interface compatibility\n• **Decorator** — Add behaviour dynamically\n\n**Behavioral:**\n• **Observer** — Publish-subscribe (event listeners)\n• **Strategy** — Algorithm family, interchangeable\n\n💡 Master these for system design interviews!` },
];

function smartSearch(query) {
  const q = query.toLowerCase();
  const words = q.split(/\s+/);
  let best = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const key of entry.keys) {
      if (q.includes(key)) score += key.split(' ').length * 2;
      else for (const word of words) if (key.includes(word) && word.length > 3) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = entry; }
  }
  return bestScore > 0 ? best.answer : null;
}

function generateFallback(query) {
  const q = query.toLowerCase();
  if (q.includes('how') || q.includes('what')) {
    return `🔍 That's a great question! While I don't have a pre-built answer for "${query.slice(0,60)}...", here are some resources I recommend:\n\n• **GeeksforGeeks** — geeksforgeeks.org\n• **CS50 Harvard** — cs50.harvard.edu (free)\n• **MIT OpenCourseWare** — ocw.mit.edu\n• **YouTube** — Search "Striver" for DSA, "Traversy Media" for web dev\n• **LeetCode Discuss** — for coding problem discussions\n\nTry rephrasing with keywords like "array", "tree", "recursion", "OOP", "SQL", etc. and I'll give you a detailed answer! 🚀`;
  }
  return `🤔 I'm still learning about **"${query.slice(0,50)}"**! Try asking about:\n\n• DSA topics (arrays, trees, DP, graphs)\n• Programming (Python, OOP, Git)\n• CS subjects (OS, Networks, DBMS)\n• Placement prep\n\nI'm a free, always-on study buddy — no subscription needed! 💜`;
}

export function getAIResponse(userMessage) {
  return new Promise((resolve) => {
    // Simulate thinking time
    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      const found = smartSearch(userMessage);
      resolve(found || generateFallback(userMessage));
    }, delay);
  });
}
