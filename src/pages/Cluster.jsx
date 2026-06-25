import { useState, useRef, useEffect } from 'react'

// Demonstrates cluster: a primary process forks N worker processes that SHARE
// one listening port; incoming connections are load-balanced across workers.
export default function Cluster() {
  const CORES = 4
  const [workers, setWorkers] = useState([]) // {id, handled}
  const [reqs, setReqs] = useState([])        // {id, worker}
  const [rr, setRr] = useState(0)
  const idRef = useRef(0)
  const tRef = useRef(null)
  useEffect(() => () => clearTimeout(tRef.current), [])

  const forkAll = () => {
    setWorkers(Array.from({ length: CORES }, (_, i) => ({ id: i + 1, handled: 0 })))
  }

  const sendReq = () => {
    if (workers.length === 0) return
    const target = workers[rr % workers.length].id
    const id = ++idRef.current
    setReqs((r) => [...r, { id, worker: target }].slice(-10))
    setWorkers((w) => w.map((x) => x.id === target ? { ...x, handled: x.handled + 1 } : x))
    setRr((v) => v + 1)
  }

  const burst = () => {
    if (workers.length === 0) return
    let n = 0
    const fire = () => { sendReq(); if (++n < 8) tRef.current = setTimeout(fire, 180) }
    fire()
  }

  const reset = () => { setWorkers([]); setReqs([]); setRr(0); idRef.current = 0; clearTimeout(tRef.current) }

  return (
    <div>
      <h1><span className="node">Cluster</span> — Many Server Processes, One Port</h1>
      <div className="sub">
        The <code>cluster</code> module forks your server into <b>N worker processes</b> (one per CPU core),
        all <b>sharing the same port</b>. The primary + OS <b>load-balance</b> incoming connections across them —
        so a single-threaded server can use <b>every core</b>. Built on <code>child_process.fork()</code>.
      </div>

      <div className="controls">
        <button className="primary" onClick={forkAll} disabled={workers.length > 0}>🍴 Fork {CORES} workers (1 per core)</button>
        <button onClick={sendReq} disabled={workers.length === 0}>＋ Incoming request</button>
        <button onClick={burst} disabled={workers.length === 0}>⚡ Burst of 8 requests</button>
        <button onClick={reset}>↺ Reset</button>
      </div>

      <div className="cluster-stage">
        <div className="lb-bar">🌐 Port 3000 → Primary process (load balancer, round-robin)</div>

        <div className="incoming-row">
          {reqs.length === 0 ? <span className="empty">requests appear here →</span>
            : reqs.map((r) => <div key={r.id} className="req req-served">#{r.id} → W{r.worker}</div>)}
        </div>

        <div className="workers-grid">
          {workers.length === 0 ? <span className="empty" style={{ padding: 20 }}>fork workers to start →</span>
            : workers.map((w) => {
                const isLast = reqs.length && reqs[reqs.length - 1].worker === w.id
                return (
                  <div key={w.id} className={'process-box cworker' + (isLast ? ' hit' : '')}>
                    <div className="process-head small">⬛ Worker {w.id} <span className="kind-tag">PID {2000 + w.id}</span></div>
                    <div className="cworker-body">
                      <div className="jsthread-state">full copy of your server</div>
                      <div className="handled">handled: <b>{w.handled}</b></div>
                    </div>
                  </div>
                )
              })}
        </div>
      </div>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">WHY</span>
          <p>One Node process = one core. Cluster runs <b>N independent event loops</b> (one per process), multiplying throughput for a busy <b>web server</b>. In production, <b>PM2</b> does this: <code>pm2 start app.js -i max</code>.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">VS WORKER THREADS</span>
          <p>Cluster = <b>separate processes</b> for <b>scaling I/O/HTTP across cores</b>. Worker threads = <b>threads in one process</b> for <b>CPU work</b>. Different jobs.</p>
        </div>
      </div>

      <pre className="code big-code">
{`const cluster = require('cluster');
const os = require('os');
if (cluster.isPrimary) {
  for (let i = 0; i < os.cpus().length; i++) cluster.fork();  // one per core
} else {
  require('http').createServer((req, res) => res.end('pid ' + process.pid))
    .listen(3000);   // all workers share port 3000
}`}
      </pre>
    </div>
  )
}
