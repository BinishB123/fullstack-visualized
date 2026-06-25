import Stepper from '../Stepper.jsx'

// Narrated story: a CPU-heavy request would freeze the single thread →
// offload it to a worker thread (same process, shared memory) so main stays free.
const STEPS = [
  { narrator: '📨 A request arrives that needs HEAVY CPU work — e.g. hash a password 1,000,000× or resize a 4K image.',
    main: 'idle', worker: null, task: 'main', others: 0 },

  { narrator: "❌ Naive way: do the heavy work directly on the MAIN thread. It starts crunching…", bad: true,
    main: 'blocked', worker: null, task: 'main', others: 0 },

  { narrator: '❌ …and now the single JS thread is BLOCKED. Requests #2 and #3 arrive but are completely FROZEN — the whole server is unresponsive until the work finishes.', bad: true,
    main: 'blocked', worker: null, task: 'main', others: 0, frozen: 2 },

  { narrator: '✅ Better: the main thread creates a Worker — a SECOND JavaScript thread inside the SAME process (its own V8 + event loop).', good: true,
    main: 'free', worker: 'created', task: 'main', others: 0 },

  { narrator: '➡️ The main thread sends the task + data to the worker via postMessage (or a shared buffer). The main thread is now FREE again.',
    main: 'free', worker: 'created', task: 'to-worker', others: 0 },

  { narrator: '⚙️ The worker runs the heavy computation on ANOTHER CPU core — completely independent of the main thread.',
    main: 'free', worker: 'computing', task: 'in-worker', others: 0 },

  { narrator: '✅ Meanwhile the main thread keeps serving other requests instantly — #2 and #3 handled, no freeze at all!', good: true,
    main: 'busy', worker: 'computing', task: 'in-worker', others: 2 },

  { narrator: '⬅️ The worker finishes and posts the RESULT back to the main thread.',
    main: 'busy', worker: 'done', task: 'to-main', others: 2 },

  { narrator: '🎉 The main thread receives the result and replies to the original request. Heavy CPU work done — WITHOUT ever blocking the server.', good: true,
    main: 'free', worker: 'done', task: 'delivered', others: 2 },
]

function mainLabel(m) {
  if (m === 'blocked') return '🛑 BLOCKED — crunching heavy task'
  if (m === 'busy') return '✅ free — serving requests #2, #3'
  return '✅ free'
}

function Diagram(s) {
  return (
    <>
      <div className={'process-box' + (s.main === 'blocked' ? ' blocked' : '')} style={{ marginTop: 4 }}>
        <div className="process-head">🟦 ONE Node.js Process — shared memory space</div>

        <div className="wt-grid">
          {/* main thread */}
          <div className={'tcard main' + (s.main === 'blocked' ? ' bad' : '')}>
            <div className="tcard-title">🧵 Main Thread</div>
            <div className="tcard-sub">V8 + Event Loop</div>
            <div className={'tcard-state ' + (s.main === 'blocked' ? 'bad' : 'ok')}>{mainLabel(s.main)}</div>
            {s.task === 'main' && <div className="task-chip heavy">🎯 heavy task here</div>}
          </div>

          {/* channel */}
          <div className="wt-channel">
            {s.task === 'to-worker' && <div className="moving right">📦 data →</div>}
            {s.task === 'to-main' && <div className="moving left">← 📤 result</div>}
            {s.worker && <div className="channel-label">postMessage / SharedArrayBuffer</div>}
          </div>

          {/* worker thread */}
          {s.worker ? (
            <div className={'tcard worker' + (s.worker === 'computing' ? ' busy' : '')}>
              <div className="tcard-title">🧵 Worker Thread</div>
              <div className="tcard-sub">its OWN V8 + event loop</div>
              <div className={'tcard-state ' + (s.worker === 'computing' ? 'work' : 'idle')}>
                {s.worker === 'computing' ? '⚙️ computing on another core…' : s.worker === 'done' ? '✓ finished' : 'created — ready'}
              </div>
              {(s.task === 'in-worker') && <div className="task-chip heavy">🎯 heavy task here</div>}
            </div>
          ) : (
            <div className="tcard ghost">no worker yet</div>
          )}
        </div>

        <div className="shared-mem">🧠 Shared Memory — both threads can read/write the SAME data cheaply (no copying)</div>
      </div>

      {/* other requests */}
      <div className="req-stream" style={{ marginTop: 14 }}>
        <div className="subsys-label">Other incoming requests (#2, #3)</div>
        <div className="req-list">
          {s.frozen
            ? Array.from({ length: s.frozen }).map((_, i) => <div key={i} className="req req-heavy">#{i + 2} 🧊 FROZEN</div>)
            : s.others
              ? Array.from({ length: s.others }).map((_, i) => <div key={i} className="req req-served">#{i + 2} ✓ served instantly</div>)
              : <span className="empty">none yet</span>}
        </div>
      </div>
    </>
  )
}

export default function WorkerThreads() {
  return (
    <div>
      <h1><span className="node">Worker Threads</span> — Extra JS Threads in ONE Process</h1>
      <div className="sub">
        The problem: one heavy CPU task freezes Node's single thread. The fix: <code>worker_threads</code> —
        run that task on a <b>second thread inside the same process</b>, so the main thread stays free.
        Step through to see it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 18 }}>
        <div className="def">
          <span className="qtype micro-badge">THE IDEA</span>
          <p>Same process, <b>multiple threads</b>. Each worker has its own V8 &amp; event loop but they <b>share memory</b>, so passing data is cheap. Main thread offloads CPU work and stays responsive.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">USE FOR</span>
          <p>CPU-heavy work in JS: image/video processing, parsing huge files, encryption, ML inference, big calculations. <b>Not</b> for I/O — the event loop already handles that.</p>
        </div>
      </div>

      <pre className="code big-code">
{`// main.js
const { Worker } = require('worker_threads');
const worker = new Worker('./heavy.js', { workerData: { rounds: 1e6 } });
worker.postMessage('start');
worker.on('message', (result) => console.log('got result:', result)); // main stays free

// heavy.js  (runs on its own thread)
const { parentPort, workerData } = require('worker_threads');
let hash = 0;
for (let i = 0; i < workerData.rounds; i++) hash = (hash + i) % 9973; // heavy CPU
parentPort.postMessage(hash);`}
      </pre>

      <div className="comm-note">
        <h3>📡 How a Worker talks to the Main thread</h3>
        <p>
          They communicate by <b>passing messages</b> through a built-in channel — the main side uses
          <code>worker.postMessage(data)</code> / <code>worker.on('message', …)</code>, and the worker side uses
          <code>parentPort.postMessage(data)</code> / <code>parentPort.on('message', …)</code>. It’s event-based and
          asynchronous, just like the event loop.
        </p>

        <div className="comm-grid">
          <div className="comm-card">
            <span className="comm-tag copy">① COPIED — Structured Clone</span>
            <p>By default the data is <b>deep-copied</b> using the <b>structured clone algorithm</b> (the same one <code>postMessage</code> uses in browsers). You send <b>real JS values</b> — objects, arrays, numbers, strings, <code>Map</code>, <code>Set</code>, <code>Date</code>, <code>ArrayBuffer</code> — <b>not</b> JSON strings. Limit: no functions, no DOM nodes, no class instances/methods (they lose their prototype).</p>
          </div>
          <div className="comm-card">
            <span className="comm-tag transfer">② TRANSFERRED — zero-copy</span>
            <p>For big binary data, pass an <code>ArrayBuffer</code> in the <b>transfer list</b>: <code>postMessage(buf, [buf])</code>. Ownership <b>moves</b> to the other side (no copy — fast), but the sender can no longer use it.</p>
          </div>
          <div className="comm-card">
            <span className="comm-tag shared">③ SHARED — SharedArrayBuffer</span>
            <p>A <code>SharedArrayBuffer</code> is <b>not</b> copied — both threads read/write the <b>same memory</b> simultaneously. No message needed for the data itself; use <code>Atomics</code> for safe coordination.</p>
          </div>
        </div>

        <p className="comm-foot">
          🔑 Key point: <b>messages carry structured-cloned copies, not JSON text</b> — you don’t <code>JSON.stringify</code> anything.
          Use <b>transfer</b> for large buffers you’re done with, and <b>SharedArrayBuffer</b> when both threads must see live changes.
        </p>
      </div>
    </div>
  )
}
