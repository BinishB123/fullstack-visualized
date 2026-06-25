import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const PILLARS = [
  { key: 'metrics', icon: '📊', name: 'Metrics', q: 'How much / how fast?' },
  { key: 'logs', icon: '📜', name: 'Logs', q: 'What exactly happened?' },
  { key: 'traces', icon: '🔍', name: 'Traces', q: 'What path did it take?' },
]

const STEPS = [
  { narrator: 'Observability = understanding what your system is doing from the OUTSIDE, especially when something breaks. It rests on three pillars: Metrics, Logs, and Traces. Let’s debug a real incident with them.',
    use: null },
  { narrator: '📊 METRICS tell you SOMETHING is wrong. A dashboard alert fires: "error rate jumped to 5%". Metrics are numbers over time (error rate, latency, CPU) — they’re great at spotting that there’s a problem.',
    use: 'metrics' },
  { narrator: '📜 LOGS tell you WHAT happened. You open the logs and see: "Payment Service: request timed out after 3000ms". Logs are detailed event records — they describe the actual error.',
    use: 'logs' },
  { narrator: '🔍 TRACES tell you WHERE it happened. Using the request’s trace/correlation id, you follow it across all services and see exactly which hop was slow — the Payment Service’s call to the bank API.',
    use: 'traces' },
  { narrator: '✅ Together, the three pillars took you from "something’s wrong" → "what broke" → "where". That’s observability: you could understand and fix the problem without guessing.', good: true,
    use: 'all' },
]

function Diagram(s) {
  return (
    <div className="obs-stage">
      <div className="obs-pillars">
        {PILLARS.map((p) => {
          const on = s.use === p.key || s.use === 'all'
          return (
            <div key={p.key} className={'obs-pillar' + (on ? ' on' : '')}>
              <div className="obs-icon">{p.icon}</div>
              <div className="obs-name">{p.name}</div>
              <div className="obs-q">{p.q}</div>
            </div>
          )
        })}
      </div>
      <div className="obs-screen">
        {s.use === 'metrics' && <div className="obs-metric">🚨 ALERT: error rate <b>5%</b> ▲ (normally 0.1%)</div>}
        {s.use === 'logs' && <div className="obs-log">[abc-123] Payment Service: ❌ request timed out after 3000ms</div>}
        {s.use === 'traces' && <div className="obs-trace">Gateway ✓ → Auth ✓ → <b className="bad">Payment ⏱ 3000ms</b> → (bank API slow)</div>}
        {(s.use === null) && <span className="empty">a problem occurs…</span>}
        {s.use === 'all' && <div className="obs-metric" style={{ color: '#56d364', borderColor: '#3fb95066' }}>✅ root cause found: slow bank API call in Payment Service</div>}
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What are the 3 pillars of observability?',
    a: <p><b>Metrics</b> (numbers over time — error rate, latency: tells you something’s wrong), <b>Logs</b> (detailed event records: tells you what happened), and <b>Traces</b> (a request’s path across services: tells you where). Used together they let you debug without guessing.</p> },
  { q: 'Monitoring vs observability — what’s the difference?',
    a: <p><b>Monitoring</b> watches known things and alerts you (“CPU &gt; 90%”). <b>Observability</b> is broader: being able to ask <i>new</i> questions about <i>unknown</i> problems from your data. Monitoring tells you something is wrong; observability helps you figure out why.</p> },
  { q: 'Where do correlation IDs fit?',
    a: <p>They live in the <b>Traces</b> pillar (and tie your <b>Logs</b> together). The trace/correlation id is what lets you follow one request across many services — see the Correlation IDs tab.</p> },
  { q: 'What tools provide these?',
    a: <p>Metrics: Prometheus + Grafana. Logs: the ELK stack (Elasticsearch/Logstash/Kibana). Traces: OpenTelemetry, Jaeger, Zipkin. All-in-one commercial: Datadog, New Relic.</p> },
]

export default function Observability() {
  return (
    <div>
      <h1><span className="node">Observability</span> — the 3 pillars</h1>
      <div className="sub">
        When something breaks in production, how do you find out what and why? Through <b>Metrics</b>, <b>Logs</b>, and
        <b> Traces</b> — the three pillars of observability. Walk through debugging a real incident with them.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE 3 PILLARS</span>
          <p><b>Metrics</b> = something’s wrong (numbers). <b>Logs</b> = what happened (events). <b>Traces</b> = where it happened (the request’s path). Each answers a different question.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>In a distributed system you can’t just attach a debugger. Observability is how you understand and fix problems in production — it’s what separates "the site is down, no idea why" from a quick fix.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
