import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STEPS = [
  { narrator: '👋 Everyday version first: imagine you keep calling a friend, but their phone is off. After 3 failed calls, you’d stop and wait a while — there’s no point calling a dead phone over and over. Later, you try ONCE to check if they’re back. A circuit breaker does exactly this for services.',
    state: 'closed', fails: 0, call: 'ok' },
  { narrator: 'Normal times: Service A calls Service B and it works. The breaker is letting calls through. (Its technical name for this is "CLOSED" — like a closed electrical circuit where current flows. Confusing, but closed = working.)',
    state: 'closed', fails: 0, call: 'ok' },
  { narrator: 'Now Service B breaks (overloaded or down). A’s call fails. The breaker counts it: 1 failure. It still lets calls through for now.', warn: true,
    state: 'closed', fails: 1, call: 'fail' },
  { narrator: 'More calls fail: 2… 3. The failures hit the limit. The breaker decides: "B is clearly broken — stop wasting time calling it."', warn: true,
    state: 'closed', fails: 3, call: 'fail' },
  { narrator: '🛑 The breaker TRIPS — it switches to BLOCKING calls (technical name: "OPEN"). Now A’s calls fail INSTANTLY without even trying B. This is good: A doesn’t hang waiting, and B gets a break to recover.', bad: true,
    state: 'open', fails: 3, call: 'blocked' },
  { narrator: 'While blocking, every call returns an error (or a backup value) right away — no waiting, no pile-up. This stops one broken service from freezing everything that depends on it (a "cascading failure").',
    state: 'open', fails: 3, call: 'blocked' },
  { narrator: '🧪 After a short cooldown, the breaker cautiously TESTS: it lets just ONE call through to see if B is back (technical name: "HALF-OPEN").',
    state: 'half', fails: 3, call: 'test' },
  { narrator: '✅ The test call works → B has recovered → the breaker goes back to letting all calls through (CLOSED). Normal service resumes. (If the test had failed, it would go back to blocking and wait again.)', good: true,
    state: 'closed', fails: 0, call: 'ok' },
]

// plain-language labels + the technical name in brackets
const STATES = {
  closed: { plain: '✅ ALLOWING CALLS', tech: '(state: CLOSED)', sub: 'everything normal — calls pass through', color: '#3fb950' },
  open: { plain: '🛑 BLOCKING CALLS', tech: '(state: OPEN)', sub: 'B is broken — calls fail instantly, don’t even try', color: '#f85149' },
  half: { plain: '🧪 TESTING', tech: '(state: HALF-OPEN)', sub: 'let one call through to check if B recovered', color: '#f0883e' },
}

function Diagram(s) {
  const st = STATES[s.state]
  const callLabel = { ok: '✓ success', fail: '❌ failed', blocked: '🚫 blocked instantly (didn’t call B)', test: '🧪 one test call' }[s.call]
  const callCls = { ok: 'good', fail: 'bad', blocked: 'bad', test: 'warn' }[s.call]
  return (
    <div className="cb-stage">
      <div className="cb-row">
        <div className="node-box browser">🅰️ Service A<div className="node-sub">needs to call B</div></div>
        <div className="cb-breaker" style={{ borderColor: st.color }}>
          <div className="cb-state" style={{ color: st.color }}>{st.plain}</div>
          <div className="cb-tech">{st.tech}</div>
          <div className="cb-sub">{st.sub}</div>
          <div className="cb-fails">failures counted: {s.fails} / 3</div>
        </div>
        <div className={'node-box server' + (s.state === 'open' ? ' cb-down' : '')}>
          🅱️ Service B {s.state === 'open' ? '💥 down' : ''}
        </div>
      </div>
      <div className={'cb-call ' + callCls}>What happened to A’s call: <b>{callLabel}</b></div>
    </div>
  )
}

const FAQ = [
  { q: 'Why are the states called CLOSED and OPEN — it feels backwards?',
    a: <p>It’s borrowed from electrical circuits. A <b>CLOSED</b> circuit is complete, so electricity (or here, calls) <b>flows</b> = working normally. An <b>OPEN</b> circuit is broken, so nothing flows = calls blocked. Yes, it’s counterintuitive — just remember: <b>closed = calls allowed, open = calls blocked</b>.</p> },
  { q: 'What problem does a circuit breaker actually solve?',
    a: <p>It stops a broken service from dragging everything down. If B is dead and A keeps calling it, A’s requests pile up waiting — then whoever calls A piles up too. That spreads (a <b>cascading failure</b>). The breaker blocks the doomed calls so they <b>fail fast</b> instead of hanging.</p> },
  { q: 'What are the three states in plain words?',
    a: <p><b>Allowing calls</b> (CLOSED): normal. <b>Blocking calls</b> (OPEN): too many failures, so don’t even try for a while. <b>Testing</b> (HALF-OPEN): after a cooldown, try one call — if it works, go back to allowing; if not, keep blocking.</p> },
  { q: 'How is this different from retry?',
    a: <p><b>Retry</b> handles the occasional blip — try again a few times. The <b>circuit breaker</b> handles a service that’s <b>persistently</b> down — after enough failures it stops trying entirely, so you don’t keep retrying something that’s clearly dead.</p> },
]

export default function CircuitBreaker() {
  return (
    <div>
      <h1><span className="node">Circuit Breaker</span> — stop calling something that’s broken</h1>
      <div className="sub">
        Like calling a friend whose phone is off: after a few failed tries, you <b>stop calling for a while</b>, then
        test once later. A circuit breaker does this between services — so one broken service can’t freeze everything
        that depends on it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      {/* state transition diagram */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>🔄 The 3 states &amp; how it switches between them</h2>
      <div className="cb-diagram">
        <div className="cbd-state closed">
          <div className="cbd-title">✅ ALLOWING CALLS</div>
          <div className="cbd-tech">CLOSED</div>
          <div className="cbd-desc">Normal. Calls pass through to B.</div>
        </div>
        <div className="cbd-trans">— too many failures →</div>
        <div className="cbd-state open">
          <div className="cbd-title">🛑 BLOCKING CALLS</div>
          <div className="cbd-tech">OPEN</div>
          <div className="cbd-desc">Calls fail instantly. Wait for a cooldown.</div>
        </div>
        <div className="cbd-trans">— after cooldown →</div>
        <div className="cbd-state half">
          <div className="cbd-title">🧪 TESTING</div>
          <div className="cbd-tech">HALF-OPEN</div>
          <div className="cbd-desc">Try ONE call. Works → back to Allowing. Fails → back to Blocking.</div>
        </div>
      </div>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">IN ONE SENTENCE</span>
          <p>When calls to a service keep failing, the breaker <b>stops sending them</b> for a while (so you fail fast instead of hanging), then occasionally <b>tests</b> whether it’s safe to resume.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PART OF: RESILIENCE</span>
          <p>One of several patterns (with <b>retry + backoff</b>, <b>timeouts</b>, <b>idempotency</b>) that keep distributed systems working when individual parts fail.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
