/* ========================================
   INTERVUE AI — Interview Questions Module
   Random question generation, categories,
   flip cards, and expandable answers.
   ======================================== */

const QuestionsModule = {
  /** Question bank organized by category */
  bank: {
    DSA: [
      { q: 'What is the time complexity of quicksort in the average case?', a: 'The average time complexity of Quicksort is O(n log n). It uses a divide-and-conquer approach where the array is partitioned around a pivot, with each partition taking O(n) time across O(log n) levels of recursion.', d: 'easy' },
      { q: 'Explain the difference between BFS and DFS traversal.', a: 'BFS (Breadth-First Search) explores nodes level by level using a queue, finding shortest paths in unweighted graphs. DFS (Depth-First Search) explores as deep as possible along each branch using a stack/recursion, useful for topological sorting, cycle detection, and pathfinding.', d: 'easy' },
      { q: 'What is a Hash Map and how does collision handling work?', a: 'A Hash Map stores key-value pairs using a hash function to compute an index. Collisions are handled via: 1) Chaining — storing multiple entries in a linked list at the same index, or 2) Open Addressing — probing for the next available slot (linear, quadratic, or double hashing).', d: 'medium' },
      { q: 'Explain Dynamic Programming and its two approaches.', a: 'DP solves problems by breaking them into overlapping subproblems. Top-Down (Memoization): Solve recursively and cache results. Bottom-Up (Tabulation): Build solution iteratively from base cases. Key properties: Optimal Substructure and Overlapping Subproblems.', d: 'medium' },
      { q: 'How does Dijkstra\'s algorithm work? What are its limitations?', a: 'Dijkstra\'s finds shortest paths from a source in weighted graphs. It uses a priority queue, greedily selecting the closest unvisited node. Limitation: Cannot handle negative edge weights. For that, use Bellman-Ford (O(VE)) instead.', d: 'hard' },
      { q: 'What is the difference between a Stack and a Queue?', a: 'Stack follows LIFO (Last In First Out) — push/pop from top. Queue follows FIFO (First In First Out) — enqueue at rear, dequeue from front. Stacks are used for recursion/undo, queues for BFS/task scheduling.', d: 'easy' },
      { q: 'Explain the concept of balanced BST. Why does it matter?', a: 'A balanced BST maintains height ~O(log n) ensuring O(log n) search, insert, delete. Unbalanced trees degenerate to linked lists (O(n)). AVL trees and Red-Black trees are self-balancing implementations.', d: 'medium' },
      { q: 'What is the Knapsack problem? Explain its variants.', a: '0/1 Knapsack: Each item can be taken or left (DP approach). Fractional Knapsack: Items can be divided (Greedy approach). Unbounded Knapsack: Unlimited copies of each item. 0/1 is NP-hard, solved via DP in O(nW) pseudo-polynomial time.', d: 'hard' },
      { q: 'Explain the sliding window technique with an example.', a: 'Sliding window maintains a window of elements that slides across the array. Example: Find max sum subarray of size k — maintain a running sum, subtract the element leaving and add the element entering the window. O(n) vs O(n*k) brute force.', d: 'easy' },
      { q: 'What are the different types of graph representations?', a: 'Adjacency Matrix: 2D array, O(1) edge lookup, O(V²) space. Adjacency List: Array of lists, O(V+E) space, efficient for sparse graphs. Edge List: List of all edges, simple but slow lookups.', d: 'easy' }
    ],
    DBMS: [
      { q: 'What is normalization? Explain 1NF, 2NF, 3NF.', a: '1NF: Atomic values, no repeating groups. 2NF: 1NF + no partial dependencies (every non-key attribute depends on the entire primary key). 3NF: 2NF + no transitive dependencies (non-key attributes depend only on the primary key, not on other non-key attributes).', d: 'medium' },
      { q: 'What is the difference between SQL and NoSQL databases?', a: 'SQL: Relational, structured schema, ACID compliance, vertical scaling (MySQL, PostgreSQL). NoSQL: Non-relational, flexible schema, BASE compliance, horizontal scaling. Types: Document (MongoDB), Key-Value (Redis), Column (Cassandra), Graph (Neo4j).', d: 'easy' },
      { q: 'Explain ACID properties in database transactions.', a: 'Atomicity: All or nothing. Consistency: Valid state transitions. Isolation: Concurrent transactions don\'t interfere. Durability: Committed changes are permanent. These guarantee reliability in database systems.', d: 'easy' },
      { q: 'What is indexing? How does a B+ tree index work?', a: 'Indexing speeds up data retrieval. B+ tree: Balanced tree where internal nodes store keys for routing, and all data pointers are in leaf nodes linked together. Provides O(log n) search, supports range queries efficiently.', d: 'medium' },
      { q: 'What is database sharding? When would you use it?', a: 'Sharding horizontally partitions data across multiple databases. Used when: Single DB can\'t handle load, data is geographically distributed, need to scale writes. Challenges: Cross-shard queries, rebalancing, distributed transactions.', d: 'hard' },
      { q: 'Explain the difference between clustered and non-clustered index.', a: 'Clustered Index: Determines physical order of data in the table. Only one per table. Non-Clustered: Separate structure with pointers to data. Multiple allowed. Clustered is faster for range queries; non-clustered for specific lookups.', d: 'medium' },
      { q: 'What are database joins? Explain INNER, LEFT, RIGHT, FULL JOIN.', a: 'INNER JOIN: Returns matching rows from both tables. LEFT JOIN: All rows from left + matching right. RIGHT JOIN: All rows from right + matching left. FULL JOIN: All rows from both tables. NULL where no match exists.', d: 'easy' },
      { q: 'What is a deadlock in DBMS? How can it be prevented?', a: 'Deadlock: Two+ transactions waiting for each other\'s locks. Prevention: Lock ordering (always acquire in same order), timeout-based detection, wait-die/wound-wait schemes. Detection: Wait-for graph cycle detection.', d: 'hard' }
    ],
    OOPs: [
      { q: 'Explain the four pillars of OOP.', a: 'Encapsulation: Bundling data and methods, hiding internals. Abstraction: Showing only essential features, hiding complexity. Inheritance: Creating new classes from existing ones. Polymorphism: Same interface, different implementations (method overloading/overriding).', d: 'easy' },
      { q: 'What is the difference between abstract class and interface?', a: 'Abstract class: Can have both abstract and concrete methods, constructors, instance variables. Single inheritance. Interface: Only abstract methods (default methods in Java 8+), no constructors. Multiple inheritance supported. Use interface for "can-do" relationship, abstract class for "is-a".', d: 'medium' },
      { q: 'Explain SOLID principles with examples.', a: 'S: Single Responsibility — one reason to change. O: Open/Closed — open for extension, closed for modification. L: Liskov Substitution — subtypes must be substitutable. I: Interface Segregation — many specific interfaces. D: Dependency Inversion — depend on abstractions.', d: 'hard' },
      { q: 'What are design patterns? Name a few commonly used ones.', a: 'Reusable solutions to common problems. Creational: Singleton, Factory, Builder. Structural: Adapter, Decorator, Facade. Behavioral: Observer, Strategy, Command. They promote loose coupling and code reuse.', d: 'medium' },
      { q: 'What is the difference between overloading and overriding?', a: 'Overloading: Same method name, different parameters (compile-time polymorphism). Overriding: Same method signature in subclass (runtime polymorphism). Overloading is within a class; overriding is across inheritance hierarchy.', d: 'easy' },
      { q: 'Explain the Singleton design pattern and its thread-safe implementation.', a: 'Singleton ensures only one instance exists. Thread-safe: Use double-checked locking with volatile keyword, or Bill Pugh method (static inner class), or enum-based singleton. Lazy vs eager initialization trade-offs.', d: 'hard' }
    ],
    OS: [
      { q: 'What is the difference between a process and a thread?', a: 'Process: Independent execution unit with own memory space, PCB, resources. Thread: Lightweight unit within a process, shares memory/resources. Thread switching is faster than process switching. Threads communicate via shared memory; processes via IPC.', d: 'easy' },
      { q: 'Explain virtual memory and page replacement algorithms.', a: 'Virtual memory maps logical addresses to physical, allowing programs larger than RAM. Page replacement algorithms (when RAM full): FIFO, LRU (Least Recently Used), Optimal (future knowledge). LRU is most practical, often approximated with clock algorithm.', d: 'medium' },
      { q: 'What is a deadlock? What are the necessary conditions?', a: 'Deadlock: Set of processes blocked waiting for resources held by each other. Four conditions (all needed): 1) Mutual Exclusion 2) Hold and Wait 3) No Preemption 4) Circular Wait. Prevention: Break any one condition.', d: 'medium' },
      { q: 'Explain CPU scheduling algorithms: FCFS, SJF, Round Robin.', a: 'FCFS: First Come First Served, simple but convoy effect. SJF: Shortest Job First, optimal average wait time but requires prediction. Round Robin: Time quantum based, fair, good for time-sharing. Preemptive vs non-preemptive variants exist.', d: 'easy' },
      { q: 'What is thrashing? How can it be prevented?', a: 'Thrashing: System spends more time page-swapping than executing. Causes: Too many processes, insufficient frames per process. Prevention: Working set model, page fault frequency control, swap out processes, add RAM.', d: 'hard' },
      { q: 'Explain the difference between paging and segmentation.', a: 'Paging: Fixed-size blocks (pages/frames), eliminates external fragmentation but causes internal fragmentation. Segmentation: Variable-size logical units (code, data, stack), matches program structure but causes external fragmentation.', d: 'medium' }
    ],
    CN: [
      { q: 'Explain the OSI model and its seven layers.', a: 'Physical: Bits transmission. Data Link: Frame delivery (MAC). Network: Routing (IP). Transport: End-to-end delivery (TCP/UDP). Session: Connection management. Presentation: Data format/encryption. Application: User interface (HTTP/FTP). "Please Do Not Throw Sausage Pizza Away"', d: 'easy' },
      { q: 'What is the difference between TCP and UDP?', a: 'TCP: Connection-oriented, reliable, ordered delivery, flow/congestion control, slower (HTTP, FTP, email). UDP: Connectionless, unreliable, no ordering guarantee, faster (DNS, streaming, gaming). TCP uses 3-way handshake; UDP is fire-and-forget.', d: 'easy' },
      { q: 'How does DNS resolution work?', a: 'Browser → Local DNS cache → Recursive resolver → Root nameserver → TLD nameserver (.com) → Authoritative nameserver → IP returned. Caching at each level (TTL-based). Uses UDP port 53. Hierarchical distributed database.', d: 'medium' },
      { q: 'Explain the TCP 3-way handshake process.', a: 'SYN: Client sends SYN (seq=x) to server. SYN-ACK: Server responds with SYN (seq=y), ACK (ack=x+1). ACK: Client sends ACK (ack=y+1). Connection established. Termination uses 4-way handshake (FIN/ACK pairs).', d: 'easy' },
      { q: 'What is HTTPS and how does TLS/SSL work?', a: 'HTTPS = HTTP + TLS encryption. TLS handshake: 1) Client Hello (supported ciphers) 2) Server Hello + certificate 3) Key exchange (asymmetric) 4) Session key derived (symmetric encryption). Provides confidentiality, integrity, and authentication.', d: 'hard' },
      { q: 'What is subnetting? How do you calculate subnet masks?', a: 'Subnetting divides a network into smaller subnetworks. Subnet mask separates network and host portions. CIDR notation: /24 = 255.255.255.0 (256 addresses, 254 usable). /25 = 128 addresses per subnet. Formula: 2^(32-prefix) total addresses.', d: 'medium' }
    ],
    HR: [
      { q: 'Tell me about yourself.', a: 'Structure: Present → Past → Future. Start with current role/education, mention key achievements, relevant experience, and why you\'re interested in this opportunity. Keep it 2-3 minutes, focused, and tailored to the role.', d: 'easy' },
      { q: 'Why should we hire you?', a: 'Highlight: 1) Technical skills matching the role 2) Relevant project experience 3) Problem-solving ability with examples 4) Cultural fit and enthusiasm 5) Unique value you bring. Back claims with specific examples and metrics.', d: 'easy' },
      { q: 'Where do you see yourself in 5 years?', a: 'Show ambition aligned with the company. Example: "I see myself as a senior engineer contributing to architectural decisions, mentoring junior developers, and driving technical innovation. I want to grow with a company that values continuous learning."', d: 'easy' },
      { q: 'Tell me about a challenging project you worked on.', a: 'Use STAR method: Situation (context), Task (your responsibility), Action (what you did), Result (outcome + metrics). Show technical depth, problem-solving, teamwork, and what you learned.', d: 'medium' },
      { q: 'How do you handle disagreements with team members?', a: 'Show maturity: Listen actively, understand their perspective, discuss with data/facts, find common ground, escalate respectfully if needed. Example: "In a code review, I disagreed on architecture. We prototyped both approaches and chose based on benchmarks."', d: 'medium' },
      { q: 'What is your biggest weakness?', a: 'Be genuine but strategic. Pick a real weakness you\'re actively improving. Example: "I sometimes over-engineer solutions. I\'ve learned to start with MVP and iterate. I now ask: Does this complexity provide proportional value?"', d: 'easy' },
      { q: 'How do you handle pressure and tight deadlines?', a: 'Show composure: Prioritize tasks, break down work, communicate early about blockers, focus on high-impact items first. Example: "During a hackathon, I triaged features, delegated tasks, and we delivered core functionality on time."', d: 'medium' },
      { q: 'What questions do you have for us?', a: 'Always ask thoughtful questions: 1) "What does a typical day look like?" 2) "What\'s the team structure?" 3) "How do you measure success?" 4) "What tech stack challenges exist?" 5) "What growth opportunities are available?"', d: 'easy' }
    ]
  },

  categories: [
    { id: 'DSA', name: 'DSA', icon: '⚡', color: '#00d4ff' },
    { id: 'DBMS', name: 'DBMS', icon: '🗄️', color: '#4d7cfe' },
    { id: 'OOPs', name: 'OOPs', icon: '🧱', color: '#7c5cfc' },
    { id: 'OS', name: 'OS', icon: '💻', color: '#00e676' },
    { id: 'CN', name: 'CN', icon: '🌐', color: '#ffab40' },
    { id: 'HR', name: 'HR', icon: '🤝', color: '#ff6b9d' }
  ],

  currentCategory: 'DSA',
  currentDifficulty: 'all',
  generatedCards: [],

  /** Initialize */
  init() {
    this.renderCategories();
    this.generateQuestions();
    this.bindEvents();
  },

  /** Render category cards */
  renderCategories() {
    const container = document.getElementById('question-categories');
    if (!container) return;

    container.innerHTML = this.categories.map(cat => {
      const questions = this.bank[cat.id] || [];
      return `
        <div class="category-card ${cat.id === this.currentCategory ? 'active' : ''}" data-category="${cat.id}">
          <div class="category-card-icon">${cat.icon}</div>
          <div class="category-card-name">${cat.name}</div>
          <div class="category-card-count">${questions.length} questions</div>
        </div>
      `;
    }).join('');
  },

  /** Generate random questions based on current filters */
  generateQuestions() {
    let questions = [...(this.bank[this.currentCategory] || [])];

    if (this.currentDifficulty !== 'all') {
      questions = questions.filter(q => q.d === this.currentDifficulty);
    }

    // Shuffle
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    this.generatedCards = questions.slice(0, 6);
    this.renderCards();
    this.updateCounter();
  },

  /** Render flip cards */
  renderCards() {
    const container = document.getElementById('flip-cards-grid');
    if (!container) return;

    if (this.generatedCards.length === 0) {
      container.innerHTML = '<div class="task-empty"><div class="task-empty-icon">🔍</div>No questions found for this filter. Try a different category or difficulty.</div>';
      return;
    }

    container.innerHTML = this.generatedCards.map((q, i) => `
      <div class="flip-card animate-fade-in-up" style="animation-delay: ${i * 0.08}s" data-index="${i}">
        <div class="flip-card-inner">
          <div class="flip-card-front">
            <div class="flip-card-front-header">
              <span class="flip-card-category">${this.currentCategory}</span>
              <span class="flip-card-difficulty ${q.d}">${q.d}</span>
            </div>
            <div class="flip-card-question">${q.q}</div>
            <div class="flip-card-hint">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/></svg>
              Click to reveal answer
            </div>
          </div>
          <div class="flip-card-back">
            <div class="flip-card-back-header">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="22 4 12 14.01 9 11.01"/></svg>
              ANSWER
            </div>
            <div class="flip-card-answer">${q.a}</div>
            <div class="flip-card-back-footer">Click to flip back</div>
          </div>
        </div>
      </div>
    `).join('');
  },

  /** Update question counter */
  updateCounter() {
    const el = document.getElementById('question-counter-value');
    if (el) {
      const answered = StorageManager.get('questionsAnswered', 0);
      el.textContent = answered;
    }
  },

  /** Bind events */
  bindEvents() {
    // Category selection
    document.getElementById('question-categories')?.addEventListener('click', (e) => {
      const card = e.target.closest('.category-card');
      if (!card) return;
      this.currentCategory = card.dataset.category;
      this.renderCategories();
      this.generateQuestions();
    });

    // Difficulty filter
    document.querySelectorAll('#question-difficulty .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#question-difficulty .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.currentDifficulty = pill.dataset.filter;
        this.generateQuestions();
      });
    });

    // Generate button
    document.getElementById('generate-questions-btn')?.addEventListener('click', () => {
      this.generateQuestions();
      Toast.info('New questions generated!', 2000);
    });

    // Flip card interaction (delegated)
    document.getElementById('flip-cards-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('.flip-card');
      if (!card) return;
      card.classList.toggle('flipped');

      // Track answered
      if (card.classList.contains('flipped')) {
        StorageManager.update('questionsAnswered', (n) => (n || 0) + 1, 0);
        StorageManager.recordActivity('study', 1);
        this.updateCounter();
      }
    });
  }
};
