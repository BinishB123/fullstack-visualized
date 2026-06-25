# 📚 Learning Roadmap — Backend / Full-Stack Engineering

A checklist of concepts to learn, roughly in order. Tick them off as you go.
We'll add a visualization to the **"How It Works"** app for topics as you learn them.

**Legend:** 🎬 = already has a visualization in the app · ⭐ = high priority

---

## Phase 1 — JavaScript & the Engine *(how your code runs)*
- [x] 🎬 How JS becomes machine code (V8, JIT, AOT)
- [x] 🎬 Tokens → AST → Bytecode → Machine code pipeline
- [x] 🎬 Stack vs Heap (where variables/objects live)
- [x] 🎬 Garbage Collection (Mark & Sweep)
- [ ] ⭐ Closures (functions remembering their scope)
- [ ] Scope, hoisting, `var` vs `let` vs `const`, the temporal dead zone
- [ ] `this` binding & execution context
- [ ] Prototypes & the prototype chain
- [ ] Promises & async/await internals (microtask queue)

## Phase 2 — Node.js Runtime
- [x] 🎬 Node.js architecture (V8 + libuv + bindings)
- [x] 🎬 Event loop (phases, microtasks vs macrotasks, nextTick)
- [x] 🎬 Streams & Buffers
- [x] 🎬 Single thread & the blocking problem
- [x] 🎬 Worker Threads (CPU work)
- [x] 🎬 Child Processes (external programs)
- [x] 🎬 Cluster (using all CPU cores)
- [ ] EventEmitter pattern (pub/sub inside Node)
- [ ] CommonJS vs ES Modules (`require` vs `import`)
- [ ] Backpressure in streams
- [ ] Memory leaks — causes & detection

## Phase 3 — Foundations (DSA & complexity)
- [ ] ⭐ Big O notation (talking about speed/scaling)
- [ ] ⭐ Hash tables (the magic behind objects/maps)
- [ ] Arrays vs linked lists
- [ ] Trees & graphs (and when to use them)
- [ ] Sorting & searching basics
- [ ] Recursion & the call stack

## Phase 4 — Databases *(big area)*
- [ ] ⭐ Indexing — how queries get fast (B-trees)
- [ ] ⭐ SQL vs NoSQL — when to use which
- [ ] ACID & Transactions (all-or-nothing)
- [ ] Isolation levels (dirty/phantom reads)
- [ ] Normalization & relationships
- [ ] Sharding & Replication
- [ ] CAP theorem (consistency vs availability)
- [ ] Eventual consistency
- [ ] N+1 query problem
- [ ] Connection pooling

## Phase 5 — Caching
- [ ] ⭐ Cache strategies (cache-aside, write-through, write-back)
- [ ] Cache invalidation
- [ ] Redis / Memcached
- [ ] TTL & eviction policies (LRU)
- [ ] CDN (caching content near users)
- [ ] Cache stampede & how to avoid it

## Phase 6 — Networking
- [x] 🎬 HTTP request lifecycle (DNS → TCP → TLS → HTTP)
- [x] 🎬 Real-time: Polling vs SSE vs WebSockets
- [ ] ⭐ TCP vs UDP
- [ ] HTTP/1.1 vs HTTP/2 vs HTTP/3
- [ ] The OSI / TCP-IP layer model
- [ ] Latency vs throughput vs bandwidth
- [ ] DNS in depth (records, caching)

## Phase 7 — Security
- [ ] ⭐ Authentication vs Authorization
- [ ] ⭐ JWT (header.payload.signature)
- [ ] ⭐ Hashing vs Encryption (bcrypt, salting passwords)
- [ ] Sessions vs Tokens
- [ ] OAuth 2.0 / "Login with Google"
- [ ] XSS, CSRF, SQL Injection (top web attacks)
- [ ] CORS (why requests get "blocked by CORS")
- [ ] HTTPS / TLS in depth
- [ ] Secrets management

## Phase 8 — System Design & Distributed Systems
- [x] 🎬 Reverse vs Forward proxy
- [x] 🎬 Production architecture (Load Balancer → servers → cluster)
- [x] 🎬 Webhooks
- [x] 🎬 Observability (Metrics, Logs, Traces)
- [x] 🎬 Distributed Tracing / Correlation IDs
- [x] 🎬 Circuit Breaker
- [x] 🎬 Retry & Backoff
- [x] 🎬 Rate Limiting (token bucket, leaky bucket, windows)
- [x] 🎬 API Gateway
- [x] 🎬 Service Discovery
- [x] 🎬 Message Queues
- [ ] ⭐ Horizontal vs Vertical scaling
- [ ] Stateless vs Stateful services
- [ ] Idempotency (safe retries)
- [ ] Monolith vs Microservices
- [ ] Saga pattern (distributed transactions)
- [ ] Event Sourcing & CQRS
- [ ] Consistent hashing
- [ ] Leader election

## Phase 9 — Concurrency & OS
- [ ] Processes vs threads *(partly covered)*
- [ ] ⭐ Race conditions & deadlocks
- [ ] Mutex / locks / semaphores
- [ ] Atomic operations
- [ ] Context switching

## Phase 10 — DevOps & Infrastructure
- [ ] ⭐ Docker / Containers (how isolation works)
- [ ] ⭐ Kubernetes (orchestration)
- [ ] CI/CD pipelines (build → test → deploy)
- [ ] Blue-green & canary deployments
- [ ] Infrastructure as Code (Terraform)
- [ ] Load balancing algorithms

## Phase 11 — Frontend (deeper)
- [x] 🎬 React internals (render, reconcile, diff, Fiber)
- [x] 🎬 Browser rendering pipeline (DOM → paint)
- [ ] ⭐ Bundling & tree-shaking (Vite/Webpack)
- [ ] Debounce vs Throttle
- [ ] Web Workers & Service Workers (PWA/offline)
- [ ] State management (Redux/Context flow)
- [ ] Critical rendering path & performance

---

## ✅ Suggested learning order (if starting fresh)

1. **Finish Phase 1** (closures, prototypes, async) — core JS
2. **Phase 3 foundations** (Big O, hash tables) — think about performance
3. **Phase 4 Databases** (indexing, SQL vs NoSQL, transactions) — every backend needs this
4. **Phase 7 Security** (auth, JWT, hashing, common attacks) — non-negotiable
5. **Phase 5 Caching** + **Phase 6 Networking** — make things fast
6. **Phase 10 DevOps** (Docker, CI/CD) — ship it
7. Fill in **Phase 8** distributed concepts as you build bigger systems

---

## 🎬 How we'll update the app

As you learn a topic, we add a tab:
1. Copy `src/pages/_Template.jsx` → `MyTopic.jsx`
2. Build the visualization
3. Register it in `src/registry.jsx` (one line)

Topics with ⭐ are the best candidates to visualize next.
