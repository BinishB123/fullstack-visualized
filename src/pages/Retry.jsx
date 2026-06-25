import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STEPS = [
  { narrator: 'Service A calls Service B. The call fails — but it’s a TRANSIENT error (a brief network blip, B momentarily busy). Giving up immediately would be a waste; the next try might work.',
    attempt: 1, wait: 0, result: 'fail' },
  { narrator: 'So A RETRIES — but not instantly. It waits a short delay first (this is "backoff"). Retrying instantly would just hammer a struggling service.',
    attempt: 1, wait: 1, result: 'waiting' },
  { narrator: 'Attempt 2 also fails. A retries again — but waits LONGER this time. With EXPONENTIAL backoff the delay doubles each time: 1s → 2s → 4s → 8s…',
    attempt: 2, wait: 2, result: 'fail' },
  { narrator: 'It also adds JITTER — a little randomness to the wait. Why? If 1000 clients all failed at once and retried at exactly the same moment, they’d stampede the server (a "thundering herd"). Jitter spreads them out.',
    attempt: 3, wait: 4, result: 'waiting', jitter: true },
  { narrator: '✅ Attempt 3 succeeds — B has recovered. The retry paid off, and the backoff kept us from making things worse while it was struggling.', good: true,
    attempt: 3, wait: 0, result: 'ok' },
  { narrator: '🛑 Important: retries have a LIMIT (e.g. 3–5 attempts). If it still fails, give up and report an error — never retry forever, and never retry non-transient errors (like a 400 "bad request", which will always fail).', warn: true,
    attempt: 3, wait: 0, result: 'limit' },
]

function Diagram(s) {
  const attempts = []
  for (let i = 1; i <= s.attempt; i++) {
    const isLast = i === s.attempt
    attempts.push({ n: i, status: isLast ? s.result : 'fail', delay: i === 1 ? 0 : Math.pow(2, i - 1) })
  }
  return (
    <div className="retry-stage">
      <div className="retry-row">
        <div className="node-box browser">🅰️ Service A</div>
        <div className="retry-wire">
          {s.result === 'waiting'
            ? <span className="retry-wait">⏳ waiting {s.wait}s{s.jitter ? ' (± jitter)' : ''}…</span>
            : <span className={'packet ' + (s.result === 'ok' ? 'right good' : s.result === 'fail' ? 'right bad' : 'right')}>retry →</span>}
        </div>
        <div className={'node-box server' + (['fail', 'limit'].includes(s.result) ? ' cb-down' : '')}>🅱️ Service B</div>
      </div>

      <div className="retry-log">
        {attempts.map((a) => (
          <div key={a.n} className={'retry-attempt ' + (a.status === 'ok' ? 'ok' : a.status === 'waiting' ? 'wait' : 'fail')}>
            Attempt {a.n}{a.delay > 0 && <span className="retry-delay"> (after {a.delay}s wait)</span>}: {a.status === 'ok' ? '✓ success' : a.status === 'waiting' ? '⏳ retrying…' : '❌ failed'}
          </div>
        ))}
      </div>
      {s.result === 'limit' && <div className="rl-warn">🛑 max retries reached → stop and return an error</div>}

      <div className="retry-backoff">
        Exponential backoff: <span className="bo">1s</span> → <span className="bo">2s</span> → <span className="bo">4s</span> → <span className="bo">8s</span> → … (+ random jitter)
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What is exponential backoff?',
    a: <p>Waiting <b>longer and longer</b> between retries — typically doubling each time (1s, 2s, 4s, 8s…). It gives a struggling service room to recover instead of hammering it with rapid retries.</p> },
  { q: 'What is jitter and why add it?',
    a: <p><b>Jitter</b> is small randomness added to each wait. Without it, many clients that failed together would all retry at the <b>exact same instant</b> — a "thundering herd" that re-overwhelms the server. Jitter spreads the retries out.</p> },
  { q: 'Should you retry every error?',
    a: <p>No — only <b>transient</b> errors (network blips, timeouts, 503/429). <b>Don’t</b> retry errors that will always fail, like a 400 (bad request) or 401 (unauthorized) — retrying just wastes time. And always cap the number of retries.</p> },
  { q: 'How does this relate to the circuit breaker?',
    a: <p>They’re complementary. Retry handles the occasional blip; the <b>circuit breaker</b> handles a service that’s persistently down — after enough failures it stops retrying entirely (fail fast) so you don’t keep trying a dead service.</p> },
]

export default function Retry() {
  return (
    <div>
      <h1><span className="node">Retry &amp; Backoff</span> — handling transient failures</h1>
      <div className="sub">
        Networks blip and services have brief hiccups. Instead of failing on the first error, a smart client <b>retries</b>
        — but waits <b>longer each time</b> (backoff) with a bit of <b>randomness</b> (jitter) so it doesn’t make things worse.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE RECIPE</span>
          <p><b>Retry</b> transient failures, with <b>exponential backoff</b> (wait 1s, 2s, 4s…) plus <b>jitter</b> (randomness), up to a <b>max number of attempts</b> — then give up gracefully.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PART OF: RESILIENCE</span>
          <p>Alongside the <b>circuit breaker</b>, <b>timeouts</b>, and <b>idempotency</b>, retry/backoff keeps a distributed system working through the small failures that happen constantly.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
