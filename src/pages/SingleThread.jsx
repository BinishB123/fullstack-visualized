import { useState, useRef, useEffect } from 'react'

// Demonstrates: Node runs as ONE process with ONE JS thread (event loop) + a
// libuv thread pool. A heavy CPU task BLOCKS the single JS thread.
export default function SingleThread() {
  const [requests, setRequests] = useState([]) // {id, status: 'served'|'waiting'}
  const [blocked, setBlocked] = useState(false)
  const idRef = useRef(0)
  const tRef = useRef(null)

  useEffect(() => () => clearTimeout(tRef.current), [])

  const sendNormal = () => {
    const id = ++idRef.current
    setRequests((r) => [...r, { id, status: 'served' }].slice(-8))
  }

  const sendHeavy = () => {
    if (blocked) return
    setBlocked(true)
    const id = ++idRef.current
    setRequests((r) => [...r, { id, status: 'heavy' }].slice(-8))
    // simulate: while heavy CPU runs, new requests would be stuck
    tRef.current = setTimeout(() => {
      setBlocked(false)
      setRequests((r) => r.map((x) => (x.status === 'waiting' ? { ...x, status: 'served' } : x)))
    }, 2600)
  }

  const sendWhileBlocked = () => {
    const id = ++idRef.current
    setRequests((r) => [...r, { id, status: blocked ? 'waiting' : 'served' }].slice(-8))
  }

  const reset = () => { setRequests([]); setBlocked(false); idRef.current = 0; clearTimeout(tRef.current) }

  return (
    <div>
      <h1><span className="node">Single Thread</span> — One Process, One JS Thread</h1>
      <div className="sub">
        By default a Node app is <b>one OS process</b> running your JavaScript on <b>one thread</b>
        (the event loop). libuv adds a small background thread pool for I/O — but <b>your JS</b> only
        ever runs on that single main thread. Heavy CPU work there freezes everything.
      </div>

      <div className="controls">
        <button className="primary" onClick={sendNormal}>＋ Normal request (fast I/O)</button>
        <button onClick={sendHeavy} disabled={blocked}>🔥 Heavy CPU task</button>
        <button onClick={sendWhileBlocked}>＋ Request during heavy task</button>
        <button onClick={reset}>↺ Reset</button>
      </div>

      {blocked && <div className="warn-bar">🛑 The single JS thread is BLOCKED by the heavy CPU task — every new request must wait!</div>}

      <div className="proc-stage">
        <div className={'process-box' + (blocked ? ' blocked' : '')}>
          <div className="process-head">🟦 Node.js Process (one OS process · one PID)</div>

          <div className="proc-inner">
            <div className={'jsthread' + (blocked ? ' blocked' : '')}>
              <div className="jsthread-title">
                🧵 Main JS Thread <span className="dim">(V8 + Event Loop)</span>
              </div>
              <div className="jsthread-state">
                {blocked ? '⏳ busy: heavy CPU loop (everything else frozen)' : '✅ free: serving requests'}
              </div>
            </div>

            <div className="pool-box">
              <div className="subsys-label">🧵 libuv Thread Pool <span className="dim">(4 threads — only for fs/crypto/dns)</span></div>
              <div className="pool">
                {[1, 2, 3, 4].map((t) => (
                  <div key={t} className="thread"><span className="thread-id">T{t}</span><span className="thread-job">free</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="req-stream">
          <div className="subsys-label">Incoming requests</div>
          <div className="req-list">
            {requests.length === 0 ? <span className="empty">click a button above →</span>
              : requests.map((r) => (
                  <div key={r.id} className={'req req-' + r.status}>
                    #{r.id} {r.status === 'served' ? '✓ served' : r.status === 'waiting' ? '⏳ waiting' : '🔥 heavy'}
                  </div>
                ))}
          </div>
        </div>
      </div>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">GOOD AT</span>
          <p><b>I/O-bound work</b> — DB queries, API calls, file/network. The thread hands these to libuv/OS and stays free, so one thread serves thousands of concurrent connections.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">BAD AT</span>
          <p><b>CPU-bound work</b> — big loops, image processing, encryption in JS. These run <b>on the main thread</b> and block the event loop. This is exactly why <b>Worker Threads</b> exist (next tab).</p>
        </div>
      </div>
    </div>
  )
}
