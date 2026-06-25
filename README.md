# 🛠️ How It Works — *From your code to the cloud, visualized*

An interactive, beginner-friendly web app that **visualizes how the web stack actually works under the hood** — from the JavaScript engine and memory, through the Node.js runtime, up to production infrastructure on the cloud, and across to React internals.

Every concept is an **animated, step-through visualization** with plain-English explanations, a searchable glossary, and FAQs — built for learners and freshers who want to *see* how things work, not just read about them.

Built with **Vite + React**.

---

## ✨ What's inside

The app is organized into sections (left sidebar):

### 🧩 Fundamentals — *how JavaScript runs*
- **🏗️ Architecture** — the layered Node.js architecture (your JS → V8 → libuv → OS), with a `fs.readFile()` trace and a deep-dive on *why libuv exists*.
- **⚙️ JIT & V8** — follow one tiny program through the whole engine: **source → tokens → AST → bytecode → machine code**, with profiling, optimization, and deoptimization. Includes **AOT vs JIT** and a "why each step exists" note.
- **🧠 Stack vs Heap** — where variables, objects, and functions are stored, with **real animated pointer arrows** from the stack to the heap, a function-call example (frames push & pop), and *why there are two memory regions*.

### ⚙️ Node.js Runtime
- **🔄 Event Loop** — the call stack, libuv thread pool, microtask/macrotask queues, and how callbacks flow — step by step.
- **🌊 Streams & Buffers** — what a Buffer is (raw bytes) and how streaming handles huge data with tiny, constant memory.
- **🧵 Single Thread** — one process, one JS thread; watch a heavy CPU task block everything.
- **🧰 Worker Threads** — extra JS threads inside one process for CPU work, including how they communicate (structured clone / transfer / SharedArrayBuffer).
- **⬛ Child Process** — separate OS processes for external programs, with IPC and crash isolation.
- **🍴 Cluster** — many server processes sharing one port, load-balanced across CPU cores.

### 🌐 Systems & Infra
- **🔀 Proxy Servers** — forward vs reverse proxy, with full request/response cycles.
- **🌍 Production (AWS)** — the whole picture: Load Balancer → EC2 servers → cluster workers → and how each request is handled (event loop / worker thread / child process).
- **🪝 Webhooks** — polling vs webhooks, the payload, signature verification, and retries.

### ⚛️ Frontend
- **React Internals** — the render → reconcile → commit cycle, where state lives (Fiber + hooks), the **diffing algorithm** (with a keys demo), and how React surgically updates the **real DOM**.

### 📖 Reference
- **Glossary** — 60+ technical terms explained in plain English, with search.
- **FAQs** — common "why" questions answered on the relevant tabs.

---

## 🚀 Getting started

**Prerequisites:** [Node.js](https://nodejs.org/) (v18+ recommended).

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (opens at http://localhost:5173)
npm run dev
```

### Other commands

```bash
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

---

## 🧱 Tech stack

- **[Vite](https://vitejs.dev/)** — build tool & dev server (hot reload)
- **[React 18](https://react.dev/)** — UI
- Plain CSS (no UI framework) — a single `src/styles.css`

## 📁 Project structure

```
src/
├── main.jsx            # React entry point
├── App.jsx             # app shell (reads the registry — rarely needs editing)
├── registry.jsx        # ⭐ single source of truth: every page + sidebar group
├── Sidebar.jsx         # grouped navigation (built from the registry)
├── Stepper.jsx         # reusable step-through control (Play / Step / Back)
├── Faq.jsx             # reusable FAQ accordion
├── styles.css          # all styling
└── pages/              # one file per visualization
    ├── _Template.jsx   # copy this to start a new page
    ├── Architecture.jsx
    ├── JITEngine.jsx
    ├── Memory.jsx
    ├── EventLoop.jsx
    ├── Streams.jsx
    ├── SingleThread.jsx
    ├── WorkerThreads.jsx
    ├── ChildProcess.jsx
    ├── Cluster.jsx
    ├── Proxy.jsx
    ├── Production.jsx
    ├── Webhook.jsx
    ├── ReactInternals.jsx
    └── Glossary.jsx
```

---

## ➕ Adding a new visualization

The app is driven by a **single registry**, so adding a page takes 3 small steps:

**1. Create the page** — copy the starter template:
```bash
cp src/pages/_Template.jsx src/pages/GarbageCollection.jsx
```
Rename the component inside (`export default function GarbageCollection() {...}`) and build your visualization. Reusable helpers:
- `<Stepper steps={[...]}>{(step) => <YourDiagram step={step} />}</Stepper>` — Play / Step / Back controls
- `<Faq items={[{ q, a }]} />` — collapsible Q&A

**2. Register it** in [`src/registry.jsx`](src/registry.jsx) — import it and add one line to the right group:
```jsx
import GarbageCollection from './pages/GarbageCollection.jsx'

// inside the relevant SECTIONS group:
{ key: 'gc', label: 'Garbage Collection', icon: '🗑️', component: GarbageCollection },
```

**3. Done.** The sidebar tab and routing update automatically — no need to touch `App.jsx` or `Sidebar.jsx`.

> Want a brand-new section? Add another `{ group: '...', pages: [...] }` object to `SECTIONS`.

---

## 💡 Why this exists

Most explanations of these topics are walls of text. This project turns them into **things you can watch happen** — step through an event loop, see a stack frame pop, watch a request travel through a load balancer to a worker. The goal: make the invisible machinery of the web **click**.
