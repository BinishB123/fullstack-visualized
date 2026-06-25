import { useState } from 'react'

// Every deep term used anywhere in the app, explained in plain English.
const TERMS = [
  // --- Engine / how JS runs ---
  { g: 'How JS runs', t: 'V8', s: 'The "engine" that runs JavaScript (it lives inside Node.js and Chrome). It reads your JS and turns it into instructions the computer can actually run.' },
  { g: 'How JS runs', t: 'JIT (Just-In-Time)', s: 'A smart trick: start running your code quickly by interpreting it, then, while it’s running, compile the busy parts into super-fast machine code. "Just in time" = compiled as it runs, not before.' },
  { g: 'How JS runs', t: 'AOT (Ahead-Of-Time)', s: 'The opposite of JIT: compile the WHOLE program into machine code BEFORE it runs. Starts instantly (no compiling at launch) but can’t adapt while running. Used by C, C++, Rust, Go.' },
  { g: 'How JS runs', t: 'Build time', s: 'When your code is prepared/compiled BEFORE running — e.g. during "npm run build". Work done here means less work when the app actually runs.' },
  { g: 'How JS runs', t: 'Run time', s: 'When your program is actually running. Things that happen "at runtime" happen live, while users are using the app.' },
  { g: 'How JS runs', t: 'Compile', s: 'Translate code from one form to another — usually from human-readable text into something the computer runs faster.' },
  { g: 'How JS runs', t: 'Interpret', s: 'Run code line by line, translating each line as you go. Quick to start, but slower than fully compiled code.' },
  { g: 'How JS runs', t: 'Tokens', s: 'Your code text chopped into the smallest meaningful pieces (keywords, names, symbols) — like splitting a sentence into words.' },
  { g: 'How JS runs', t: 'AST (Abstract Syntax Tree)', s: 'A tree-shaped map of what your code MEANS. "a + b" becomes a "+" with two branches (a and b). The engine works with this tree, not the raw text.' },
  { g: 'How JS runs', t: 'Bytecode', s: 'Simple, numbered step-by-step instructions the engine makes from your code. Faster to produce than full machine code, so your program starts quickly.' },
  { g: 'How JS runs', t: 'Machine code', s: 'The raw instructions a CPU understands directly (basically 1s and 0s). The fastest form — no more translating needed.' },
  { g: 'How JS runs', t: 'Ignition', s: 'V8’s interpreter. It makes bytecode and runs it immediately so your app starts fast.' },
  { g: 'How JS runs', t: 'TurboFan', s: 'V8’s optimizing compiler. It takes "hot" (often-used) functions and turns them into fast machine code.' },
  { g: 'How JS runs', t: 'Deoptimization', s: 'When the engine’s speed assumption breaks (e.g. it expected numbers but got strings), it throws away the fast machine code and goes back to slower bytecode.' },
  { g: 'How JS runs', t: 'Garbage collection', s: 'The engine automatically finding and freeing memory your program no longer uses, so you don’t have to manage memory by hand.' },

  // --- Node core ---
  { g: 'Node.js core', t: 'libuv', s: 'A C library that gives Node its powers: the event loop, a small pool of helper threads, and the ability to talk to the operating system (files, network) without freezing.' },
  { g: 'Node.js core', t: 'Event loop', s: 'Node’s “to-do list manager.” It runs your code, hands slow jobs to the system, and runs your callbacks when those jobs finish — all on one thread without blocking.' },
  { g: 'Node.js core', t: 'Call stack', s: 'A pile of the functions currently running. The newest goes on top; when a function finishes it’s removed. JavaScript runs one thing at a time here.' },
  { g: 'Node.js core', t: 'Thread', s: 'A single line of execution — one worker doing one thing at a time. Node runs your JavaScript on just one main thread.' },
  { g: 'Node.js core', t: 'Process', s: 'A running program with its own private memory. Node is one process by default. (See PID.)' },
  { g: 'Node.js core', t: 'Thread pool', s: 'A small set of background helper threads (4 by default) that libuv uses for jobs the system can’t do asynchronously — like reading files or encryption.' },
  { g: 'Node.js core', t: 'Blocking', s: 'Doing slow work directly on the main thread so nothing else can run until it finishes. The thing to avoid in Node.' },
  { g: 'Node.js core', t: 'Non-blocking', s: 'Handing slow work off and continuing immediately, then dealing with the result later. This is how Node stays fast with one thread.' },
  { g: 'Node.js core', t: 'I/O (Input/Output)', s: 'Talking to things outside your program: reading files, calling a database, sending network requests. Usually the slow part, so Node does it without blocking.' },
  { g: 'Node.js core', t: 'Asynchronous (async)', s: 'Start a task now, get the result later via a callback/promise — without waiting around. The opposite of doing things one-after-another and waiting.' },
  { g: 'Node.js core', t: 'Callback', s: 'A function you hand to Node to be called later, once some work finishes (e.g. "when the file is read, run this").' },

  // --- Queues / ordering ---
  { g: 'Task ordering', t: 'Microtask', s: 'A tiny, high-priority job (like a resolved Promise). Node empties ALL microtasks before moving on — they jump ahead of normal tasks.' },
  { g: 'Task ordering', t: 'Macrotask', s: 'A bigger scheduled job (like setTimeout or an I/O callback). The event loop runs these one phase at a time, after microtasks.' },
  { g: 'Task ordering', t: 'process.nextTick', s: 'The highest-priority "do this right after the current bit of code" queue — runs even before Promises. (Despite the name, it’s NOT the next loop iteration.)' },
  { g: 'Task ordering', t: 'Promise', s: 'An object representing a future result ("I’ll have your answer later"). Its .then() callback runs as a microtask.' },
  { g: 'Task ordering', t: 'Batching', s: 'Grouping several updates together and doing them in one go, instead of one at a time — faster and avoids extra work.' },

  // --- Concurrency / scaling ---
  { g: 'Doing more at once', t: 'Worker thread', s: 'An EXTRA JavaScript thread you create inside the same process to run heavy calculations, so the main thread stays free. It’s your code running in parallel.' },
  { g: 'Doing more at once', t: 'Child process', s: 'A whole separate program you launch from your app (its own memory). Good for running external tools like ffmpeg, or isolating risky work.' },
  { g: 'Doing more at once', t: 'Cluster', s: 'Running several copies of your server (one per CPU core) that share one port, so all cores handle traffic instead of just one.' },
  { g: 'Doing more at once', t: 'CPU core', s: 'One "brain" inside your processor. More cores = more things truly happening at the same time. One Node process uses one core.' },
  { g: 'Doing more at once', t: 'CPU-bound', s: 'Work limited by raw computation (math, image processing). It hogs a core — the case where worker threads help.' },
  { g: 'Doing more at once', t: 'I/O-bound', s: 'Work limited by waiting on outside things (database, network). Node handles tons of this easily on one thread.' },
  { g: 'Doing more at once', t: 'IPC (Inter-Process Communication)', s: 'How separate processes talk to each other — by passing messages, since they don’t share memory.' },
  { g: 'Doing more at once', t: 'postMessage', s: 'The method used to send data between a main thread and a worker thread (or between processes).' },
  { g: 'Doing more at once', t: 'Structured clone', s: 'How data is copied when sent between threads — real JS values are deep-copied automatically. You do NOT turn them into JSON text.' },
  { g: 'Doing more at once', t: 'SharedArrayBuffer', s: 'A special block of memory that two threads can both read and write at the same time — the only thing that’s truly shared, not copied.' },
  { g: 'Doing more at once', t: 'PID (Process ID)', s: 'A unique number the operating system gives every running process, so it can be identified, tracked, or stopped.' },

  // --- Networking / web ---
  { g: 'Networking', t: 'Reverse proxy', s: 'A "front desk" that sits in front of your servers. Clients talk to it, and it routes them to the right backend — handling load balancing, security, and HTTPS.' },
  { g: 'Networking', t: 'Forward proxy', s: 'A middleman that sits in front of CLIENTS. It sends their requests out to the internet on their behalf — used for filtering, caching, or hiding the client.' },
  { g: 'Networking', t: 'Load balancing', s: 'Spreading incoming requests across multiple servers so no single one gets overwhelmed. Done by the reverse proxy / load balancer.' },
  { g: 'Networking', t: 'SSL / TLS termination', s: 'Decrypting incoming HTTPS traffic at the proxy, so your backend servers don’t each have to handle encryption.' },
  { g: 'Networking', t: 'Webhook', s: 'A "reverse API call." Instead of you repeatedly asking a service for updates, the service sends an HTTP request to YOUR URL the moment something happens.' },
  { g: 'Networking', t: 'Polling', s: 'Repeatedly asking a server "any update yet?" on a timer. Simple but wasteful — most answers are "nothing new."' },
  { g: 'Networking', t: 'HMAC signature', s: 'A secret-based fingerprint attached to a webhook so you can verify it really came from the sender and wasn’t faked.' },
  { g: 'Networking', t: 'Idempotent', s: 'Safe to do more than once with the same result. Important for webhooks, which may deliver the same event twice.' },
  { g: 'Networking', t: 'API', s: 'A defined way for programs to talk to each other — you send a request, you get a response back.' },
  { g: 'Networking', t: 'HTTP', s: 'The language of the web — the request/response rules browsers and servers use to exchange data.' },
  { g: 'Networking', t: 'JSON', s: 'A simple text format for data (objects, lists, numbers, strings). The common way web apps send data around.' },

  // --- React ---
  { g: 'React', t: 'DOM', s: 'The live tree of elements that makes up a web page in the browser. Changing the DOM is what updates what you see.' },
  { g: 'React', t: 'Virtual DOM', s: 'A lightweight copy of the UI kept in memory as plain JS objects. React updates this first, then figures out the smallest real-DOM change needed.' },
  { g: 'React', t: 'Reconciliation', s: 'React comparing the new virtual DOM to the old one to find exactly what changed — so it only updates those bits.' },
  { g: 'React', t: 'Diffing', s: 'The comparison step itself: matching old vs new elements using simple rules (same type → reuse; different type → replace; lists → match by key).' },
  { g: 'React', t: 'Fiber', s: 'React’s internal object for each component — it stores the component’s state and links to other components, and lets React pause/resume rendering work.' },
  { g: 'React', t: 'Hook', s: 'A function like useState or useEffect that lets a component "remember" things and run side effects. React stores hook data on the component’s Fiber.' },
  { g: 'React', t: 'State', s: 'Data a component remembers between renders (like a counter’s value). Changing it tells React to re-render.' },
  { g: 'React', t: 'Render', s: 'React running your component function to produce the new virtual DOM. (It does NOT touch the screen yet.)' },
  { g: 'React', t: 'Commit', s: 'The step where React applies the computed changes to the real DOM — the moment the screen actually updates.' },
  { g: 'React', t: 'Key', s: 'A unique id you give each item in a list so React can tell items apart across renders and reuse them instead of rebuilding everything.' },
  { g: 'React', t: 'Hydration', s: 'Taking server-rendered HTML and attaching React’s event handlers to it in the browser, making the static page interactive.' },
  { g: 'React', t: 'Double buffering', s: 'React builds the new UI tree off-screen, then swaps it in all at once — so a half-finished update is never shown.' },
]

const GROUPS = ['How JS runs', 'Node.js core', 'Task ordering', 'Doing more at once', 'Networking', 'React']

export default function Glossary() {
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const match = (x) => !query || x.t.toLowerCase().includes(query) || x.s.toLowerCase().includes(query)
  const visible = TERMS.filter(match)

  return (
    <div>
      <h1><span className="node">Glossary</span> — every term in plain English</h1>
      <div className="sub">
        Hit a word you don’t know anywhere in the app? It’s explained here in simple language — no jargon,
        with a quick everyday meaning. {TERMS.length} terms.
      </div>

      <input
        className="glossary-search"
        placeholder="🔍 Search a term… (e.g. libuv, hydration, AST)"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {visible.length === 0 && <div className="empty" style={{ padding: 20 }}>No term matches “{q}”.</div>}

      {GROUPS.map((group) => {
        const items = visible.filter((x) => x.g === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="gloss-group">
            <h2 className="ref-title">{group}</h2>
            <div className="gloss-grid">
              {items.map((x) => (
                <div key={x.t} className="gloss-card">
                  <div className="gloss-term">{x.t}</div>
                  <div className="gloss-def">{x.s}</div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
