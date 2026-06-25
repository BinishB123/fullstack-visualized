import { useState, useRef, useEffect } from 'react'

// Full production picture + how a worker handles different REQUEST TYPES:
//  - I/O request  → event loop handles it directly (libuv/OS)
//  - CPU-heavy    → worker offloads to a worker_thread (another core)
//  - External job → worker spawns a child_process (separate program)
const TYPES = {
  io:  { label: '📄 Normal (DB / API)', color: '#3fb950', short: 'I/O' },
  cpu: { label: '🔥 CPU-heavy (hash/resize)', color: '#a371f7', short: 'CPU' },
  ext: { label: '🎬 External (ffmpeg/PDF)', color: '#f0883e', short: 'EXT' },
}

function InsideWorker({ path, type }) {
  if (!path) return null
  const t = TYPES[type]
  return (
    <div className="inside-worker">
      <div className="iw-head">
        🔬 Inside <b>EC2 #{path.s + 1} → Worker W{path.w + 1}</b> — handling a
        <span className="iw-badge" style={{ background: t.color }}>{t.label}</span> request
      </div>

      <div className="iw-flow">
        <div className="iw-box req">📨 Request</div>
        <div className="iw-wire"><span className="packet right">→</span></div>

        <div className="iw-box loop on">
          🧵 Worker’s<br />Event Loop
          <div className="iw-sub">single thread</div>
        </div>

        {type === 'io' && (
          <>
            <div className="iw-wire"><span className="packet right good">async</span></div>
            <div className="iw-box libuv">⚙️ libuv / OS<br /><span className="iw-sub">DB · API · file</span></div>
          </>
        )}
        {type === 'cpu' && (
          <>
            <div className="iw-wire"><span className="packet right" style={{ borderColor: '#a371f7', color: '#c297ff' }}>offload</span></div>
            <div className="iw-box wt">⚙️ worker_thread<br /><span className="iw-sub">another core · same process</span></div>
          </>
        )}
        {type === 'ext' && (
          <>
            <div className="iw-wire"><span className="packet right" style={{ borderColor: '#f0883e', color: '#ffa657' }}>spawn</span></div>
            <div className="iw-box cp">⬛ child_process<br /><span className="iw-sub">ffmpeg · separate process</span></div>
          </>
        )}

        <div className="iw-wire"><span className="packet left good">result</span></div>
        <div className="iw-box resp">📤 Response</div>
      </div>

      <div className="iw-note" style={{ borderColor: t.color + '66' }}>
        {type === 'io' && '✅ The event loop handles it WITHOUT extra threads — it hands the DB/API/file call to libuv/OS and stays free. This is 95% of web requests.'}
        {type === 'cpu' && '🔥 CPU-heavy work would BLOCK the worker’s event loop, so it offloads to a worker_thread (extra JS thread, same process, shared memory). The event loop stays responsive; the thread returns the result.'}
        {type === 'ext' && '🎬 Needs an external program (not JS), so the worker spawns a child_process — a fully separate OS process running ffmpeg. It streams output back over IPC, crash-isolated from the app.'}
      </div>
    </div>
  )
}

export default function Production() {
  const [servers, setServers] = useState(3)
  const [workersPer, setWorkersPer] = useState(4)
  const [counts, setCounts] = useState({})
  const [path, setPath] = useState(null)
  const [lastType, setLastType] = useState(null)
  const [total, setTotal] = useState(0)
  const albRR = useRef(0)
  const workerRR = useRef({})
  const tRef = useRef(null)
  useEffect(() => () => clearTimeout(tRef.current), [])

  const reset = () => {
    setCounts({}); setPath(null); setLastType(null); setTotal(0)
    albRR.current = 0; workerRR.current = {}; clearTimeout(tRef.current)
  }

  const sendOne = (type = 'io') => {
    const s = albRR.current % servers
    albRR.current++
    const w = (workerRR.current[s] || 0) % workersPer
    workerRR.current[s] = (workerRR.current[s] || 0) + 1
    const key = `${s}-${w}`
    setCounts((c) => ({ ...c, [key]: (c[key] || 0) + 1 }))
    setPath({ s, w }); setLastType(type); setTotal((t) => t + 1)
  }

  const capacity = servers * workersPer

  return (
    <div>
      <h1><span className="node">Production on AWS</span> — Full Request Handling</h1>
      <div className="sub">
        Everything together: <b>Load Balancer → {servers} EC2 servers → cluster workers</b>, and then how each
        worker handles a request — directly on its <b>event loop</b>, or by offloading to a <b>worker thread</b>
        (CPU work) or a <b>child process</b> (external programs). Pick a request type and watch the whole path.
      </div>

      <div className="controls">
        <button className="primary" onClick={() => sendOne('io')}>📄 Normal request</button>
        <button onClick={() => sendOne('cpu')} style={{ borderColor: '#a371f7' }}>🔥 CPU-heavy request</button>
        <button onClick={() => sendOne('ext')} style={{ borderColor: '#f0883e' }}>🎬 External-program request</button>
        <button onClick={reset}>↺ Reset</button>
        <span style={{ fontSize: 13, color: '#8b949e' }}>Handled: <b style={{ color: '#56d364' }}>{total}</b> · Capacity {servers}×{workersPer}=<b>{capacity}</b></span>
      </div>

      <div className="prod-sliders">
        <label>EC2 servers: <b>{servers}</b>
          <input type="range" min="1" max="5" value={servers} onChange={(e) => { setServers(+e.target.value); reset() }} />
        </label>
        <label>Workers / server (≈ cores): <b>{workersPer}</b>
          <input type="range" min="1" max="6" value={workersPer} onChange={(e) => { setWorkersPer(+e.target.value); reset() }} />
        </label>
      </div>

      {/* Stack diagram */}
      <div className="prod-stack">
        <div className="prod-tier users">🌍 Users / Internet — incoming requests</div>
        <div className="prod-arrow">▼</div>
        <div className={'prod-tier alb' + (path ? ' active' : '')}>
          🔀 AWS Load Balancer <span className="dim">(reverse proxy · round-robin across servers)</span>
        </div>
        <div className="prod-arrow">▼ &nbsp; level 1: pick a server</div>

        <div className="ec2-row" style={{ gridTemplateColumns: `repeat(${servers}, 1fr)` }}>
          {Array.from({ length: servers }).map((_, s) => {
            const hitServer = path && path.s === s
            const serverTotal = Object.entries(counts).reduce((sum, [k, v]) => k.startsWith(s + '-') ? sum + v : sum, 0)
            return (
              <div key={s} className={'ec2' + (hitServer ? ' hit' : '')}>
                <div className="ec2-head">🖥️ EC2 #{s + 1} <span className="dim">· {serverTotal} reqs</span></div>
                <div className="cluster-primary">🍴 Cluster Primary</div>
                <div className="prod-arrow tiny">▼ level 2: pick a worker</div>
                <div className="worker-grid" style={{ gridTemplateColumns: `repeat(${Math.min(workersPer, 3)}, 1fr)` }}>
                  {Array.from({ length: workersPer }).map((_, w) => {
                    const hit = path && path.s === s && path.w === w
                    const c = counts[`${s}-${w}`] || 0
                    return (
                      <div key={w} className={'pworker' + (hit ? ' hit' : '')}>
                        <div className="pworker-id">W{w + 1}</div>
                        <div className="pworker-sub">event loop</div>
                        <div className="pworker-count">{c}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* zoom into the worker that got the last request */}
      <InsideWorker path={path} type={lastType} />

      <div className="defs" style={{ marginTop: 18 }}>
        <div className="def">
          <span className="qtype micro-badge">HOW A WORKER DECIDES</span>
          <p><b>I/O request</b> → event loop handles it directly (no extra threads). <b>CPU-heavy</b> → offload to a <b>worker_thread</b> so the loop doesn’t block. <b>External program</b> → spawn a <b>child_process</b>. Same worker, three strategies.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">THE FULL HIERARCHY</span>
          <p>Load Balancer (across servers) → Cluster (across cores) → Worker’s event loop (per request) → optionally a worker_thread or child_process for the heavy bits. Four layers, each solving a different scaling problem.</p>
        </div>
      </div>

      <table className="cmp-table" style={{ marginTop: 14 }}>
        <thead><tr><th>Request type</th><th>Worker uses</th><th>Why</th><th>Example</th></tr></thead>
        <tbody>
          <tr><td>📄 Normal (I/O)</td><td>Event loop only</td><td>Non-blocking — loop stays free</td><td>DB query, REST call, read file</td></tr>
          <tr><td>🔥 CPU-heavy</td><td><b>worker_thread</b></td><td>Would block the loop; needs another core, shares memory</td><td>Image resize, hashing, parse huge JSON</td></tr>
          <tr><td>🎬 External program</td><td><b>child_process</b></td><td>Not JS; needs isolation; can crash safely</td><td>ffmpeg video, run a python script, PDF gen</td></tr>
        </tbody>
      </table>
    </div>
  )
}
