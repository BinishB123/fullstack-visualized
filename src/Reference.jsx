// A detailed, scrollable reference covering the full Node.js architecture,
// every libuv phase, the thread pool, and the micro/macro rules.

function Card({ title, children, accent }) {
  return (
    <div className="ref-card" style={accent ? { borderTopColor: accent } : null}>
      <h3>{title}</h3>
      {children}
    </div>
  )
}

export default function Reference() {
  return (
    <div className="reference">
      <h2 className="ref-title">📖 Full Reference — how it all fits together</h2>

      <div className="ref-grid">
        {/* Architecture */}
        <Card title="🏗️ The Architecture" accent="#3fb950">
          <p>Node.js bolts two C/C++ engines under your JavaScript:</p>
          <ul>
            <li><b>V8</b> — Google's engine. Compiles &amp; runs your JS on <b>one thread</b> (the call stack lives here).</li>
            <li><b>libuv</b> — C library providing the <b>event loop</b>, the <b>thread pool</b>, and cross-platform async I/O.</li>
            <li><b>C++ bindings</b> — the bridge that lets JS calls (<code>fs</code>, <code>net</code>…) reach libuv.</li>
          </ul>
          <pre className="ref-pre">{`Your JS  →  Node C++ bindings  →  libuv
   (V8)                          (event loop
                                  + thread pool)`}</pre>
        </Card>

        {/* Call stack */}
        <Card title="📚 Call Stack" accent="#d29922">
          <p>A LIFO stack of function frames. V8 runs <b>one thing at a time</b> here.</p>
          <ul>
            <li>A call <b>pushes</b> a frame; a return <b>pops</b> it.</li>
            <li>Async functions push, hand work to Node APIs, then pop <b>immediately</b> — they don't wait.</li>
            <li>The event loop can only run a queued callback when the stack is <b>empty</b>.</li>
            <li>Heavy synchronous work here <b>blocks everything</b> (the infamous "blocked event loop").</li>
          </ul>
        </Card>

        {/* Node APIs / libuv */}
        <Card title="⚙️ Node APIs (libuv) &amp; the Thread Pool" accent="#388bfd">
          <p>Where async work actually happens, off the JS thread. Three routes:</p>
          <ul>
            <li><b>🧵 Thread Pool</b> (default <b>4</b> threads, <code>UV_THREADPOOL_SIZE</code>): file system (<code>fs</code>), <code>crypto</code> (pbkdf2, bcrypt), <code>zlib</code>, <code>dns.lookup</code>. These can't be done async by the OS, so libuv runs them on real background threads.</li>
            <li><b>🌐 OS async I/O</b>: network/sockets use the kernel directly (epoll/kqueue/IOCP) — <b>no</b> thread pool needed.</li>
            <li><b>⏱ Timers heap</b>: tracks <code>setTimeout</code>/<code>setInterval</code> expiry.</li>
          </ul>
          <p className="note">⚠️ Only 4 thread-pool slots → 5 simultaneous big <code>crypto</code> calls means the 5th waits. Raise via <code>process.env.UV_THREADPOOL_SIZE</code>.</p>
        </Card>

        {/* The 6 phases */}
        <Card title="🔄 The Event Loop — all 6 phases" accent="#a371f7">
          <p>Each loop iteration ("tick") walks these phases in order; each has its own callback queue:</p>
          <ol className="phases-list">
            <li><b>timers</b> — <code>setTimeout</code> / <code>setInterval</code> callbacks whose time is due.</li>
            <li><b>pending callbacks</b> — a few deferred system callbacks (e.g. some TCP errors).</li>
            <li><b>idle, prepare</b> — internal only (Node housekeeping).</li>
            <li><b>poll</b> ⭐ — retrieve new I/O events &amp; run their callbacks; may <b>block here</b> waiting for I/O.</li>
            <li><b>check</b> — <code>setImmediate</code> callbacks.</li>
            <li><b>close</b> — <code>'close'</code> events (e.g. <code>socket.on('close')</code>).</li>
          </ol>
          <p className="note">The visualizer above shows the 4 you actually use: timers · poll · check · close.</p>
        </Card>

        {/* micro vs macro */}
        <Card title="⚡ Microtasks vs Macrotasks" accent="#f0883e">
          <table className="ref-table">
            <thead><tr><th></th><th>Microtask</th><th>Macrotask</th></tr></thead>
            <tbody>
              <tr><td>Examples</td><td><code>nextTick</code>, Promises, <code>queueMicrotask</code></td><td><code>setTimeout</code>, <code>setImmediate</code>, I/O</td></tr>
              <tr><td>When</td><td>Entire queue drained after <b>each</b> task</td><td>One phase's worth per loop lap</td></tr>
              <tr><td>Priority</td><td>Highest — always first</td><td>After all microtasks</td></tr>
            </tbody>
          </table>
          <p className="note">Within microtasks: <code>process.nextTick</code> beats Promise callbacks. Recursively scheduling <code>nextTick</code> can <b>starve</b> the loop.</p>
        </Card>

        {/* the rules */}
        <Card title="✅ The Golden Rules" accent="#56d364">
          <ol className="rules">
            <li>Run all <b>synchronous</b> code first (fills the stack, empties it).</li>
            <li>When the stack is <b>empty</b>, drain the <b>entire</b> microtask queue (nextTick → promises).</li>
            <li>Run <b>one</b> macrotask from the current phase.</li>
            <li>Drain microtasks <b>again</b> (after every single macrotask).</li>
            <li>Move to the next phase; repeat until no work remains, then exit.</li>
          </ol>
        </Card>
      </div>

      {/* the order recap */}
      <div className="order-recap">
        <b>Output order for the demo above:</b>
        <span className="task t-sync">1: sync start</span> →
        <span className="task t-sync">2: sync end</span> →
        <span className="task t-nexttick">nextTick</span> →
        <span className="task t-promise">promise</span> →
        <span className="task t-timeout">timer</span> →
        <span className="task t-io">file read (I/O)</span> →
        <span className="task t-immediate">immediate</span>
      </div>
    </div>
  )
}
