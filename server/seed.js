// ============================================================
// server/seed.js - Seed the database with sample users & posts
// Run with: node seed.js
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

// ── Sample Users ─────────────────────────────────────────────
const sampleUsers = [
  {
    username: 'alex_dev',
    email: 'alex@campusforum.com',
    password: 'password123',
    bio: 'Full-stack developer. MERN enthusiast. Open source contributor.',
  },
  {
    username: 'priya_codes',
    email: 'priya@campusforum.com',
    password: 'password123',
    bio: 'CS final year student. Loves DSA and competitive programming.',
  },
  {
    username: 'rajan_ml',
    email: 'rajan@campusforum.com',
    password: 'password123',
    bio: 'Python & ML enthusiast. Building cool AI projects.',
  },
];

// ── Sample Posts ─────────────────────────────────────────────
const samplePosts = [
  // ── Python Posts ──────────────────────────────────────────
  {
    authorIndex: 2, // rajan_ml
    category: 'Technology',
    title: '🐍 Python in 2024 – Why It\'s Still the #1 Language for Beginners',
    content: `Python continues to dominate the programming world in 2024, and for good reason. Here's why it's still my top recommendation for anyone starting their coding journey.

**Clean and Readable Syntax**
Python reads almost like plain English. Compare this to Java or C++, where you need semicolons, curly braces, and verbose type declarations. In Python, you just write what you mean.

**Massive Ecosystem**
With libraries like NumPy, Pandas, TensorFlow, Django, and Flask – Python covers everything from data science to web development to automation.

**Huge Community**
Stuck on a bug? There are millions of Python developers worldwide. Stack Overflow, Reddit, and GitHub are flooded with Python answers.

**My Top Tips to Learn Python Fast:**
1. Start with official docs at python.org
2. Build small projects – to-do apps, calculators, web scrapers
3. Practice daily on HackerRank or LeetCode (Python section)
4. Learn OOP concepts once you're comfortable with basics

I went from zero to building a Django REST API in 3 months. You can do it too. Drop your questions in the comments!`,
  },
  {
    authorIndex: 2,
    category: 'Technology',
    title: 'Python List Comprehensions – Write 10 Lines of Code in 1 Line 🔥',
    content: `One of Python's most loved features is list comprehensions. They let you create lists in a single, elegant line of code. Let me break this down.

**The Old Way (Loops):**
squares = []
for i in range(10):
    squares.append(i ** 2)

**The Python Way (List Comprehension):**
squares = [i ** 2 for i in range(10)]

Same result. Half the code. Infinitely more readable.

**With Conditions:**
even_squares = [i ** 2 for i in range(20) if i % 2 == 0]

**Nested List Comprehensions:**
matrix = [[row * col for col in range(5)] for row in range(5)]

**When to Use Them:**
- Transforming lists
- Filtering data
- Creating new lists from existing ones

**When NOT to Use Them:**
- When the logic is too complex (readability > cleverness)
- When the list is huge (use generators instead: (x for x in range(1000000)))

Pro tip: If your comprehension needs more than one condition or nested loop, just use a regular loop. Code is for humans first, machines second.

What's your favorite Python trick? Share below!`,
  },
  {
    authorIndex: 2,
    category: 'Technology',
    title: '🤖 Building Your First Machine Learning Model with Python & Scikit-learn',
    content: `Machine learning sounds intimidating, but with Python's scikit-learn library, you can build your first ML model in under 50 lines of code. Here's how.

**Step 1 – Install the Libraries**
pip install scikit-learn pandas numpy matplotlib

**Step 2 – Load the Dataset**
We'll use the classic Iris flower dataset (it comes built-in!).
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
data = load_iris()
X, y = data.data, data.target

**Step 3 – Split the Data**
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

**Step 4 – Train the Model**
from sklearn.ensemble import RandomForestClassifier
model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

**Step 5 – Evaluate**
accuracy = model.score(X_test, y_test)
print(f"Accuracy: {accuracy * 100:.2f}%")  # Usually ~96-97%

That's it! You just trained a machine learning model!

**Next Steps:**
- Try different algorithms (SVM, KNN, Decision Trees)
- Work with real-world datasets from Kaggle
- Learn about overfitting and cross-validation

Python makes ML accessible to everyone. The hardest part is starting – and you just did!`,
  },

  // ── MERN Stack Posts ──────────────────────────────────────
  {
    authorIndex: 0, // alex_dev
    category: 'Technology',
    title: '🚀 MERN Stack Explained – Build Full-Stack Apps Like a Pro',
    content: `The MERN stack is one of the most popular choices for modern web development. As a developer who's built multiple production apps with it, let me explain why it's so powerful.

**What is MERN?**
- M – MongoDB (NoSQL Database)
- E – Express.js (Backend Framework)
- R – React.js (Frontend Library)
- N – Node.js (JavaScript Runtime)

**Why MERN is Amazing:**
The biggest advantage? JavaScript EVERYWHERE. You write the same language on frontend, backend, and even query your database. No context switching between PHP and HTML or Python and JS.

**The Architecture:**
1. User's browser runs React → makes API calls
2. Express.js receives requests → talks to MongoDB
3. MongoDB stores/returns data → Express sends JSON response
4. React updates UI → user sees fresh data

**My Recommended Learning Order:**
1. Learn JavaScript deeply (ES6+: async/await, destructuring, modules)
2. Node.js basics (npm, event loop, modules)
3. Express.js (routing, middleware, REST APIs)
4. MongoDB + Mongoose (schemas, queries, aggregation)
5. React.js (hooks, state, context, React Router)
6. Connect them all – build a full CRUD app

**Top Resources:**
- Node.js official docs
- Mongoose docs (mongoose.dev)
- React docs (react.dev)
- The Odin Project (free full-stack curriculum)

The MERN stack got me my first internship. Start building projects today!`,
  },
  {
    authorIndex: 0,
    category: 'Technology',
    title: 'JWT Authentication in MERN – Complete Guide with Code Examples',
    content: `Authentication is one of the trickiest parts of building web apps. Here's a complete walkthrough of JWT (JSON Web Token) authentication in a MERN stack app.

**What is JWT?**
JWT is a compact, URL-safe token format used to securely transmit information between parties. When a user logs in, they get a token. Every future request includes this token so the server knows who's making the request.

**How It Works:**
1. User sends email + password to POST /api/auth/login
2. Server verifies credentials → generates JWT (signed with a secret key)
3. Client stores token in localStorage
4. Every subsequent request sends Authorization: Bearer <token>
5. Server verifies token on protected routes

**Backend – Generate Token:**
const jwt = require('jsonwebtoken');
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

**Backend – Verify Middleware:**
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = await User.findById(decoded.id).select('-password');

**Frontend – Store & Use Token:**
localStorage.setItem('token', token);
axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;

**Security Tips:**
- Never store sensitive data in the JWT payload (it's base64 encoded, not encrypted)
- Set short expiry times (7d for normal, 15min for sensitive apps)
- Use HTTPS in production
- Invalidate tokens on logout by maintaining a blacklist or using refresh tokens

JWT is the industry standard for stateless auth. Master it and you'll never struggle with authentication again!`,
  },
  {
    authorIndex: 0,
    category: 'Technology',
    title: '⚡ React Hooks Deep Dive – useState, useEffect, useContext Explained',
    content: `React Hooks transformed how we write React components. No more class components, lifecycle methods, or this keyword confusion. Let's dive deep into the three most important hooks.

**1. useState – Managing Component State**
const [count, setCount] = useState(0);
// count is the state value, setCount updates it

Key rules:
- Never mutate state directly (setCount(count + 1), NOT count++)
- State updates trigger re-renders
- Use functional updates when new state depends on old: setCount(prev => prev + 1)

**2. useEffect – Handling Side Effects**
useEffect(() => {
  // Runs after render
  fetchData();
  
  return () => {
    // Cleanup function (runs on unmount)
    subscription.unsubscribe();
  };
}, [dependency]); // Only re-run when dependency changes

Common use cases:
- Fetching data on component mount (empty dependency array [])
- Setting up event listeners
- Subscribing to WebSocket connections
- Updating document title

**3. useContext – Avoiding Prop Drilling**
const AuthContext = createContext();
// Wrap your app: <AuthContext.Provider value={{ user, login, logout }}>
// Use anywhere: const { user } = useContext(AuthContext);

This is exactly how we built the auth in CampusForum!

**Bonus – Custom Hooks**
You can extract reusable logic into your own hooks:
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch(url).then(r => r.json()).then(setData).finally(() => setLoading(false)); }, [url]);
  return { data, loading };
}

Custom hooks are one of React's most powerful features. Use them to keep your components clean!`,
  },
  {
    authorIndex: 0,
    category: 'Technology',
    title: 'Building a REST API with Node.js + Express in 30 Minutes 🔧',
    content: `Let me show you how to build a proper REST API from scratch. This is the foundation of every MERN backend.

**Setup:**
mkdir my-api && cd my-api
npm init -y
npm install express mongoose dotenv cors

**Project Structure:**
/routes
/controllers
/models
/middleware
index.js

**index.js – The Entry Point:**
const express = require('express');
const app = express();
app.use(express.json());
app.use(cors());
app.use('/api/users', require('./routes/userRoutes'));
app.listen(5000, () => console.log('Server running!'));

**The Model (Mongoose Schema):**
const userSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true } });
module.exports = mongoose.model('User', userSchema);

**The Controller:**
exports.getUsers = async (req, res) => {
  const users = await User.find();
  res.json({ success: true, users });
};

**The Route:**
router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

**Testing with Postman:**
- GET http://localhost:5000/api/users
- POST with body: { "name": "Alex", "email": "alex@test.com" }

REST API conventions to remember:
- GET → fetch data
- POST → create data
- PUT/PATCH → update data
- DELETE → remove data

Master this pattern and you can build any backend!`,
  },

  // ── DSA Posts ─────────────────────────────────────────────
  {
    authorIndex: 1, // priya_codes
    category: 'Technology',
    title: '📊 Data Structures Every CS Student Must Know (with Examples)',
    content: `Data structures are the backbone of computer science. Whether you're preparing for placements or building real software, these are non-negotiable. Here's my complete guide.

**1. Arrays**
The simplest structure. Elements stored in contiguous memory.
- Access: O(1) | Insert/Delete: O(n)
- Use when: random access is needed, size is known

**2. Linked Lists**
Nodes connected by pointers. Memory-efficient for insertions.
- Access: O(n) | Insert/Delete: O(1) at head
- Use when: frequent insertions/deletions, dynamic size

**3. Stack (LIFO)**
Last In, First Out. Think of a stack of plates.
- Operations: push(), pop(), peek() – all O(1)
- Use cases: function call stack, undo operations, bracket matching

**4. Queue (FIFO)**
First In, First Out. Like a line at a ticket counter.
- Operations: enqueue(), dequeue() – O(1)
- Use cases: BFS traversal, task scheduling, print queue

**5. Hash Map / Hash Table**
Key-value pairs with O(1) average lookup.
- Use cases: frequency counting, caching, index building
- JavaScript: Map, Python: dict

**6. Binary Search Tree**
Each node has at most 2 children, left < node < right.
- Search/Insert: O(log n) average
- Use cases: sorted data, range queries

**7. Heap (Priority Queue)**
Complete binary tree. Min-heap: parent ≤ children.
- Extract min/max: O(log n)
- Use cases: Dijkstra's algorithm, task priority

**8. Graph**
Vertices connected by edges. Can be directed or undirected.
- Representations: adjacency list, adjacency matrix
- Use cases: social networks, maps, dependency resolution

My advice: Implement each one from scratch once. Then use built-in ones. You'll understand the trade-offs much better.`,
  },
  {
    authorIndex: 1,
    category: 'Technology',
    title: '🧠 How to Crack Coding Interviews – A Complete DSA Roadmap',
    content: `After cracking interviews at 3 top tech companies, here's the exact DSA roadmap I followed. No fluff, just what works.

**Phase 1: Fundamentals (Week 1-2)**
- Time & Space Complexity (Big O notation)
- Arrays and Strings
- Two Pointer technique
- Sliding Window

**Phase 2: Core Data Structures (Week 3-5)**
- Linked Lists (reverse, detect cycle, merge)
- Stack & Queue problems
- HashMap & HashSet patterns
- Binary Search (master the template!)

**Phase 3: Trees & Graphs (Week 6-8)**
- Binary Trees (DFS, BFS, traversals)
- Binary Search Trees
- Graph representation
- BFS / DFS on graphs
- Topological Sort

**Phase 4: Dynamic Programming (Week 9-12)**
This is where most people struggle. Start with:
- Fibonacci (memoization vs tabulation)
- 0/1 Knapsack
- Longest Common Subsequence
- Coin Change

**Phase 5: Advanced (Week 13+)**
- Greedy algorithms
- Backtracking (N-Queens, Sudoku)
- Trie
- Segment Tree (optional)

**Daily Practice Strategy:**
1. Do 2-3 problems daily (1 easy, 1 medium, 1 hard on good days)
2. Don't look at solutions for at least 30 minutes
3. After solving, read the top 3 solutions – you'll always learn something
4. Review your solutions weekly

**Best Resources:**
- LeetCode (must-do: Blind 75 list)
- NeetCode.io (amazing video explanations)
- Striver's A2Z DSA Sheet

The secret? Consistency beats intensity. 45 minutes every day beats 8 hours on weekends.`,
  },
  {
    authorIndex: 1,
    category: 'Technology',
    title: '⚡ Big O Notation Simplified – Stop Guessing Algorithm Complexity',
    content: `Big O Notation is the language of algorithm efficiency. If you can't speak Big O, you can't ace technical interviews or write efficient code. Here's the clearest explanation you'll find.

**What is Big O?**
Big O describes how your algorithm's performance scales as input size (n) grows. It's not about exact time – it's about the growth rate.

**The Common Complexities (Best to Worst):**

O(1) – Constant
Array access: arr[5], HashMap lookup, math operations
"No matter how big the input, it takes the same time."

O(log n) – Logarithmic
Binary search, balanced BST operations
"Input doubles? Only adds 1 more step." Very fast!

O(n) – Linear
Single loop through array, linear search
"Time grows proportionally with input."

O(n log n) – Log-linear
Merge sort, Heap sort, good sorting algorithms
"The sweet spot for comparison-based sorting."

O(n²) – Quadratic
Nested loops, Bubble sort, Insertion sort
"Input doubles? Time quadruples. Avoid for large inputs."

O(2ⁿ) – Exponential
Recursive fibonacci (naive), power set
"Practically unusable for n > 30."

O(n!) – Factorial
Permutations, Traveling Salesman brute force
"Only for tiny inputs."

**Quick Rules:**
- Drop constants: O(2n) = O(n)
- Drop lower-order terms: O(n² + n) = O(n²)
- Nested loops usually multiply: outer O(n) × inner O(m) = O(n×m)
- Sequential operations add: O(n) + O(m) = O(n+m)

**Space Complexity:**
Same rules apply! A recursive function calling itself n times = O(n) stack space.

Practice identifying Big O for every solution you write. It becomes second nature.`,
  },
];

// ── Sample Comments ────────────────────────────────────────
const sampleComments = [
  { postIndex: 0, authorIndex: 1, text: 'Great post! Python was the first language I learned and I still use it daily. The community is unmatched.' },
  { postIndex: 0, authorIndex: 0, text: 'Totally agree. The readability factor is huge – I can onboard new team members so much faster when the codebase is in Python.' },
  { postIndex: 1, authorIndex: 0, text: 'List comprehensions are magic! Don\'t forget dict comprehensions too: {k: v for k, v in items.items() if condition}' },
  { postIndex: 3, authorIndex: 1, text: 'MERN is my go-to stack for hackathons. You can build a full prototype in 24 hours!' },
  { postIndex: 3, authorIndex: 2, text: 'The JavaScript everywhere point is so true. I struggled learning PHP + JS separately before switching to MERN.' },
  { postIndex: 4, authorIndex: 2, text: 'Saved this post! Been confused about JWTs for months and this finally clicked for me. Thanks!' },
  { postIndex: 7, authorIndex: 0, text: 'Best DSA overview I\'ve seen. Pinning this for my revision sessions!' },
  { postIndex: 8, authorIndex: 2, text: 'Following this roadmap right now. On Week 5 – trees are tough but starting to click. Thanks for sharing!' },
  { postIndex: 9, authorIndex: 0, text: 'The "drop constants" rule tripped me up for so long. Now it feels obvious. Great explanation!' },
];

// ── Seed Function ───────────────────────────────────────────
async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing seed data (only if username matches our seeds)
    const seedUsernames = sampleUsers.map((u) => u.username);
    await User.deleteMany({ username: { $in: seedUsernames } });
    console.log('🗑️  Cleared old seed users');

    // Create users (password will be hashed by pre-save hook)
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.username}`);
    }

    // Delete any posts by seed users
    const seedUserIds = createdUsers.map((u) => u._id);
    const oldPosts = await Post.find({ author: { $in: seedUserIds } });
    const oldPostIds = oldPosts.map((p) => p._id);
    await Comment.deleteMany({ post: { $in: oldPostIds } });
    await Post.deleteMany({ author: { $in: seedUserIds } });
    console.log('🗑️  Cleared old seed posts & comments');

    // Create posts
    const createdPosts = [];
    for (const postData of samplePosts) {
      const { authorIndex, ...rest } = postData;
      const post = await Post.create({
        ...rest,
        author: createdUsers[authorIndex]._id,
        // Add some random upvotes from other users
        upvotes: createdUsers
          .filter((_, i) => i !== authorIndex && Math.random() > 0.4)
          .map((u) => u._id),
      });
      createdPosts.push(post);
      console.log(`📝 Created post: "${post.title.substring(0, 50)}..."`);
    }

    // Create comments
    for (const commentData of sampleComments) {
      const { postIndex, authorIndex, text } = commentData;
      const comment = await Comment.create({
        text,
        user: createdUsers[authorIndex]._id,
        post: createdPosts[postIndex]._id,
      });
      // Add comment ref to post
      await Post.findByIdAndUpdate(createdPosts[postIndex]._id, {
        $push: { comments: comment._id },
      });
    }
    console.log(`💬 Created ${sampleComments.length} comments`);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📌 Sample Login Credentials:');
    sampleUsers.forEach((u) => {
      console.log(`   Email: ${u.email} | Password: ${u.password}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
