import { useState, useRef, useEffect } from 'react'
import Faq from '../Faq.jsx'

const MAX = 5

// ---------- interactive token bucket ----------
function TokenBucketDemo() {
  const [tokens, setTokens] = useState(MAX)
  const [log, setLog] = useState([])
  const [refillOn, setRefillOn] = useState(true)
  const idRef = useRef(0)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!refillOn) return
    timerRef.current = setInterval(() => setTokens((t) => Math.min(MAX, t + 1)), 1500)
    return () => clearInterval(timerRef.current)
  }, [refillOn])

  const sendRequest = () => {
    const id = ++idRef.current
    setTokens((t) => {
      if (t > 0) { setLog((l) => [{ id, ok: true }, ...l].slice(0, 8)); return t - 1 }
      setLog((l) => [{ id, ok: false }, ...l].slice(0, 8)); return t
    })
  }
  const burst = () => { for (let i = 0; i < 8; i++) setTimeout(sendRequest, i * 90) }
  const reset = () => { setTokens(MAX); setLog([]); idRef.current = 0 }

  return (
    <>
      <div className="controls">
        <button className="primary" onClick={sendRequest}>＋ Send 1 request</button>
        <button onClick={burst}>⚡ Burst of 8</button>
        <button onClick={() => setRefillOn((v) => !v)}>{refillOn ? '⏸ Pause refill' : '▶ Resume refill'}</button>
        <button onClick={reset}>↺ Reset</button>
      </div>
      <div className="rl-stage">
        <div className="rl-bucket-wrap">
          <div className="rl-label">🪣 Token bucket <span className="dim">(refills 1 token / 1.5s, max {MAX})</span></div>
          <div className="rl-bucket">
            {Array.from({ length: MAX }).map((_, i) => (
              <div key={i} className={'rl-token' + (i < tokens ? ' full' : ' empty')} />
            ))}
          </div>
          <div className="rl-count">{tokens} / {MAX} tokens available</div>
          {tokens === 0 && <div className="rl-warn">🚫 bucket empty → new requests get 429 Too Many Requests</div>}
        </div>
        <div className="rl-log">
          <div className="rl-label">Requests</div>
          <div className="rl-log-list">
            {log.length === 0 ? <span className="empty">click "Send" →</span>
              : log.map((r) => (
                  <div key={r.id} className={'rl-req ' + (r.ok ? 'ok' : 'rej')}>
                    #{r.id} {r.ok ? '✓ 200 OK (token spent)' : '✗ 429 rejected'}
                  </div>
                ))}
          </div>
        </div>
      </div>
    </>
  )
}

// ---------- the algorithms ----------
const ALGOS = [
  {
    key: 'token', name: '🪣 Token Bucket', tag: 'most popular',
    how: 'A bucket holds tokens and refills at a steady rate. Each request takes one token; no token → rejected.',
    visual: <div className="algo-viz"><div className="av-bucket">🟢🟢🟢⚪⚪</div><div className="av-cap">refills ↑ over time · spend 1 per request</div></div>,
    bursts: '✅ Yes — can spend a full bucket at once', pro: 'Allows short bursts, simple, low memory', con: 'A burst can briefly exceed the steady rate',
  },
  {
    key: 'leaky', name: '🫗 Leaky Bucket', tag: 'smooths traffic',
    how: 'Requests go into a queue and "leak" out at a CONSTANT rate. If the queue overflows, extra requests are dropped.',
    visual: <div className="algo-viz"><div className="av-funnel">▽</div><div className="av-cap">in: bursty · out: steady drip 💧</div></div>,
    bursts: '❌ No — output is always smooth/constant', pro: 'Perfectly even output rate, protects slow downstreams', con: 'Adds queueing delay; bursts get delayed or dropped',
  },
  {
    key: 'fixed', name: '🔲 Fixed Window', tag: 'simplest',
    how: 'Count requests in fixed time blocks (e.g. max 100 per minute). The counter resets at the start of each window.',
    visual: <div className="algo-viz"><div className="av-windows"><span className="av-win">12:00 → 5</span><span className="av-win">12:01 → 3</span></div><div className="av-cap">counter resets each minute</div></div>,
    bursts: '⚠️ Yes (a bad one)', pro: 'Dead simple, almost no memory', con: 'Edge bug: 100 at 12:00:59 + 100 at 12:01:00 = 200 in 2 seconds!',
  },
  {
    key: 'slidinglog', name: '📊 Sliding Window Log', tag: 'most accurate',
    how: 'Store the timestamp of every request. To check the limit, count how many timestamps fall in the last N seconds.',
    visual: <div className="algo-viz"><div className="av-timeline">· · · ·|· · ·<span className="av-now">now</span></div><div className="av-cap">count marks in the last 60s window</div></div>,
    bursts: '❌ No — perfectly accurate', pro: 'Exact, no edge bugs', con: 'Stores every request timestamp → heavy memory at scale',
  },
  {
    key: 'slidingcounter', name: '🪟 Sliding Window Counter', tag: 'best balance',
    how: 'A hybrid: weight the count from the current window + a fraction of the previous window, based on how far into the window you are.',
    visual: <div className="algo-viz"><div className="av-windows"><span className="av-win prev">prev ×0.4</span><span className="av-win cur">current</span></div><div className="av-cap">smooths the fixed-window edge bug</div></div>,
    bursts: '✅ Small, controlled', pro: 'Smooths the edge bug, low memory, accurate enough', con: 'Slightly approximate (good enough for nearly everyone)',
  },
]

const FAQ = [
  { q: 'Why a "bucket" instead of just counting?',
    a: <p>The token bucket allows <b>short bursts</b> (spend several tokens at once if the bucket is full) while still limiting the <b>average</b> rate over time. A plain fixed counter is harsher and has the window-edge bug.</p> },
  { q: 'What does HTTP 429 mean?',
    a: <p><b>429 Too Many Requests</b> — the server is telling the client it sent too many requests. Good responses include a <code>Retry-After</code> header (seconds to wait) and <code>X-RateLimit-*</code> headers showing the limit, how many remain, and when it resets.</p> },
  { q: 'Token bucket vs leaky bucket?',
    a: <p>Both use a "bucket", but: <b>token bucket</b> stores permission tokens and <b>allows bursts</b>. <b>Leaky bucket</b> stores requests and <b>leaks them at a constant rate</b> — output is always smooth, no bursts. Use leaky bucket when a downstream system needs a steady, even flow.</p> },
  { q: 'Where is rate limiting applied?',
    a: <p>Usually at the edge — the <b>API gateway</b> or <b>reverse proxy</b> (Nginx, Cloudflare) — before requests reach your app. It’s applied per <b>key</b>: per IP, per user, or per API key. In distributed setups the counters live in a shared store like <b>Redis</b> so all servers agree.</p> },
  { q: 'How do you rate limit across many servers?',
    a: <p>If you have 10 servers, each counting locally would allow 10× the limit. So the counter is kept in a <b>shared, fast store (Redis)</b> that all servers read/update atomically — giving one global limit.</p> },
]

export default function RateLimit() {
  return (
    <div>
      <h1><span className="node">Rate Limiting</span> — capping how many requests are allowed</h1>
      <div className="sub">
        How do you stop one client from overwhelming your server (or abusing your API)? You <b>cap their request rate</b>.
        There are several algorithms to do it — try the token bucket, then compare all the approaches.
      </div>

      <h2 className="ref-title">🪣 Try it — the Token Bucket (the most common one)</h2>
      <TokenBucketDemo />

      <h2 className="ref-title" style={{ marginTop: 26 }}>🧮 The 5 main algorithms</h2>
      <div className="algo-grid">
        {ALGOS.map((a) => (
          <div key={a.key} className="algo-card">
            <div className="algo-head">
              <span className="algo-name">{a.name}</span>
              <span className="algo-tag">{a.tag}</span>
            </div>
            {a.visual}
            <p className="algo-how">{a.how}</p>
            <div className="algo-meta">
              <div><b>Bursts:</b> {a.bursts}</div>
              <div className="algo-pro">✅ {a.pro}</div>
              <div className="algo-con">⚠️ {a.con}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="ref-title" style={{ marginTop: 22 }}>⚖️ Quick comparison</h2>
      <table className="cmp-table">
        <thead><tr><th>Algorithm</th><th>Allows bursts?</th><th>Accuracy</th><th>Memory</th><th>Best for</th></tr></thead>
        <tbody>
          <tr><td>🪣 Token Bucket</td><td>✅ Yes</td><td>Good</td><td>Low</td><td>General APIs (the default choice)</td></tr>
          <tr><td>🫗 Leaky Bucket</td><td>❌ No (smooths)</td><td>Good</td><td>Low</td><td>Feeding a steady rate to a slow system</td></tr>
          <tr><td>🔲 Fixed Window</td><td>⚠️ Yes (edge bug)</td><td>Rough</td><td>Tiny</td><td>Simple cases where exactness doesn’t matter</td></tr>
          <tr><td>📊 Sliding Window Log</td><td>❌ No</td><td>Exact</td><td>High</td><td>When you need perfect accuracy</td></tr>
          <tr><td>🪟 Sliding Window Counter</td><td>✅ Small</td><td>Very good</td><td>Low</td><td>Best all-round balance (very common)</td></tr>
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🛠️ Practical details</h2>
      <div className="defs">
        <div className="def">
          <span className="qtype micro-badge">THE 429 RESPONSE</span>
          <p>When a client is over the limit, the server replies <b>429 Too Many Requests</b> with headers:</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PER-KEY &amp; DISTRIBUTED</span>
          <p>Limits are applied <b>per key</b> (IP / user / API key). Across many servers, counters live in <b>Redis</b> so the limit is global, not per-server.</p>
        </div>
      </div>
      <pre className="code big-code">
{`HTTP/1.1 429 Too Many Requests
Retry-After: 30                  ← wait 30 seconds before retrying
X-RateLimit-Limit: 100           ← your cap
X-RateLimit-Remaining: 0         ← how many you have left
X-RateLimit-Reset: 1718200000    ← when the limit resets`}
      </pre>

      <Faq items={FAQ} />
    </div>
  )
}
