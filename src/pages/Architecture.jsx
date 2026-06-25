import { useState } from 'react'

// Layered Node.js architecture, top (your code) to bottom (the OS).
const LAYERS = [
  {
    key: 'app', cls: 'app', title: '🟩 Your Application', sub: 'the JavaScript you write',
    detail: 'Your app code: routes, business logic, Express/Nest handlers. You call Node’s built-in modules and npm packages. This is the only layer you normally touch.',
    bullets: ['app.js, controllers, services', 'npm packages', 'calls require("http"), require("fs")…'],
  },
  {
    key: 'api', cls: 'api', title: '🟦 Node.js Core API', sub: 'built-in modules (written in JavaScript)',
    detail: 'Node’s standard library — the JS-facing API. These modules expose a clean JavaScript interface and internally call down into the C++ bindings.',
    bullets: ['http, fs, path, os, events', 'stream, crypto, net, dns', 'the public "require()" surface'],
  },
  {
    key: 'bindings', cls: 'bindings', title: '🟧 Node Bindings (C++)', sub: 'the bridge: JavaScript ⇄ C/C++',
    detail: 'The glue layer. When JS calls fs.readFile, a C++ binding receives it and forwards the work to the right C library (V8, libuv, OpenSSL…). It converts values between JS and C.',
    bullets: ['connects JS calls to native code', 'uses the V8 API to pass values', 'where "Node APIs" actually live'],
  },
  {
    key: 'engines', cls: 'engines', title: '⚙️ Core C/C++ Libraries', sub: 'the engines that do the real work', columns: [
      { name: '🔴 V8', desc: 'Google’s JS engine. Parses & runs your JavaScript (Ignition interpreter + TurboFan JIT), manages the call stack, heap & garbage collection. Single thread per isolate.' },
      { name: '🟢 libuv', desc: 'The async I/O engine. Provides the EVENT LOOP, the 4-thread THREAD POOL, and cross-platform non-blocking I/O (epoll/kqueue/IOCP). The heart of Node’s concurrency.' },
      { name: '🔵 Helper libs', desc: 'OpenSSL (TLS/crypto), c-ares (async DNS), zlib (compression), llhttp (HTTP parsing). Specialized C libraries Node bundles.' },
    ],
  },
  {
    key: 'os', cls: 'os', title: '🟫 Operating System / Kernel', sub: 'hardware-level services',
    detail: 'The OS does the lowest-level work: real threads, file system access, and network sockets. libuv talks to it using the most efficient async mechanism per platform.',
    bullets: ['CPU threads & scheduling', 'file system & disk', 'network sockets: epoll (Linux) · kqueue (macOS) · IOCP (Windows)'],
  },
]

export default function Architecture() {
  const [sel, setSel] = useState('engines')
  const layer = LAYERS.find((l) => l.key === sel)

  return (
    <div>
      <h1><span className="node">Node.js Architecture</span> — the layers</h1>
      <div className="sub">
        Node.js is your JavaScript stacked on top of two C/C++ engines — <b>V8</b> (runs JS) and
        <b> libuv</b> (async I/O + event loop) — bridged by C++ bindings, all sitting on the OS.
        Click any layer to see what it does.
      </div>

      <div className="arch-layout">
        {/* the stack */}
        <div className="arch-stack">
          {LAYERS.map((l) => (
            <div
              key={l.key}
              className={'arch-layer ' + l.cls + (sel === l.key ? ' selected' : '')}
              onClick={() => setSel(l.key)}
            >
              <div className="arch-layer-main">
                <span className="arch-title">{l.title}</span>
                <span className="arch-sub">{l.sub}</span>
              </div>
              {l.columns && (
                <div className="arch-cols">
                  {l.columns.map((c) => (
                    <div key={c.name} className="arch-col">{c.name}</div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* flow arrows on the side */}
          <div className="arch-flow">
            <div>⬇ a call goes down…</div>
            <div>⬆ …the result comes back up</div>
          </div>
        </div>

        {/* detail panel */}
        <div className="arch-detail">
          <h2>{layer.title}</h2>
          <div className="arch-detail-sub">{layer.sub}</div>

          {layer.detail && <p>{layer.detail}</p>}
          {layer.bullets && (
            <ul className="arch-bullets">
              {layer.bullets.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          )}
          {layer.columns && (
            <div className="arch-detail-cols">
              {layer.columns.map((c) => (
                <div key={c.name} className="arch-detail-col">
                  <div className="adc-name">{c.name}</div>
                  <p>{c.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* example trace */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>🔎 Example: what happens on <code>fs.readFile()</code></h2>
      <div className="trace">
        <div className="trace-step"><b>1.</b> Your app calls <code>fs.readFile('a.txt', cb)</code> <span className="dim">(Your Application)</span></div>
        <div className="trace-arrow">▼</div>
        <div className="trace-step"><b>2.</b> The <code>fs</code> JS module forwards it <span className="dim">(Node Core API)</span></div>
        <div className="trace-arrow">▼</div>
        <div className="trace-step"><b>3.</b> A C++ binding receives the call <span className="dim">(Node Bindings)</span></div>
        <div className="trace-arrow">▼</div>
        <div className="trace-step"><b>4.</b> libuv runs the disk read on a <b>thread-pool thread</b> <span className="dim">(libuv → OS)</span></div>
        <div className="trace-arrow">▲</div>
        <div className="trace-step"><b>5.</b> When done, libuv queues your <code>cb</code>; the <b>event loop</b> pushes it onto V8’s call stack <span className="dim">(back up to your JS)</span></div>
      </div>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE TWO ENGINES</span>
          <p><b>V8</b> = runs your JavaScript (one thread). <b>libuv</b> = makes everything else non-blocking (event loop + thread pool). Almost all of Node’s power comes from these two working together.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY LAYERED</span>
          <p>You write simple JS at the top; the heavy, platform-specific work (threads, sockets, crypto) happens in battle-tested C libraries below. The bindings hide all that complexity behind a clean JS API.</p>
        </div>
      </div>

      {/* libuv deep dive */}
      <div className="libuv-note">
        <h2 className="ref-title" style={{ marginTop: 4 }}>🟢 Why libuv? — what actually makes Node.js unique</h2>

        <div className="lv-grid">
          <div className="lv-card">
            <h3>❓ What is libuv</h3>
            <p>A <b>C library</b> that gives Node its superpowers: the <b>event loop</b>, a <b>thread pool</b> (4 threads), and a single <b>cross-platform async I/O</b> API. Originally written <i>for</i> Node, now used by other projects too.</p>
          </div>
          <div className="lv-card">
            <h3>🆚 Node vs plain JS</h3>
            <p>Browser JS can’t open files, listen on a TCP port, or spawn processes. <b>libuv gives JavaScript access to the operating system</b> — files, network, processes, DNS — <b>without blocking</b>. That’s what turns JS into a server language.</p>
          </div>
          <div className="lv-card">
            <h3>⚡ Why it’s non-blocking</h3>
            <p>libuv asks the OS for I/O <b>asynchronously</b> and uses the event loop to collect results later. One thread can wait on thousands of sockets at once — so Node handles huge concurrency with a single JS thread.</p>
          </div>
        </div>

        <div className="lv-block">
          <h3>🛠️ How libuv is built (and why that way)</h3>
          <p>
            Different operating systems expose <b>different, incompatible</b> async-I/O mechanisms. libuv’s whole job is to
            <b> wrap them behind one API</b> so Node behaves the same everywhere:
          </p>
          <div className="lv-os">
            <div className="lv-os-item"><b>Linux</b><span>epoll</span></div>
            <div className="lv-os-item"><b>macOS / BSD</b><span>kqueue</span></div>
            <div className="lv-os-item"><b>Windows</b><span>IOCP</span></div>
            <div className="lv-os-item"><b>Solaris</b><span>event ports</span></div>
          </div>
          <p style={{ marginTop: 10 }}>
            For things the OS <b>can’t</b> do async (file system, DNS lookup, crypto, zlib), libuv falls back to its
            <b> 4-thread pool</b> — running those on real background threads so the main thread never blocks.
          </p>
        </div>

        <div className="lv-why">
          <h3>🤔 Why is libuv written in C (not JavaScript)?</h3>
          <ul>
            <li><b>JavaScript can’t talk to the kernel.</b> epoll/kqueue/IOCP are low-level OS system calls — only a systems language like C can invoke them.</li>
            <li><b>Speed &amp; control.</b> I/O and threading are performance-critical; C gives direct memory and thread control with no garbage-collector pauses.</li>
            <li><b>Portability.</b> C compiles natively on every OS, so one codebase abstracts Windows, Linux, and macOS into one API.</li>
            <li><b>It’s the foundation, not the app.</b> The fast, unsafe, platform-specific plumbing lives in C; your safe, simple logic lives in JS on top.</li>
          </ul>
        </div>

        <div className="lv-foot">
          🔑 <b>In one line:</b> JavaScript alone is just a language. <b>libuv is what lets that language run a non-blocking server</b> —
          it bolts an event loop + thread pool + OS access onto V8. Remove libuv and Node.js stops being Node.js.
        </div>
      </div>
    </div>
  )
}
