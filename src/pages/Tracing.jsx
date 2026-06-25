import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const SERVICES = ['API Gateway', 'Auth Service', 'Payment Service', 'Email Service']
const CID = 'abc-123'

const STEPS = [
  { narrator: 'A user clicks "Pay". In a microservices app, this one action touches MANY services — and each writes its own logs. Without help, those logs are impossible to connect.',
    at: -1, logs: [] },
  { narrator: `The entry point (API Gateway) generates a unique CORRELATION ID — "${CID}" — and attaches it to the request.`,
    at: 0, logs: [`[${CID}] API Gateway: received /pay`] },
  { narrator: 'It passes that same id (in a header) to the next service. Auth Service logs with the SAME id.',
    at: 1, logs: [`[${CID}] API Gateway: received /pay`, `[${CID}] Auth Service: user verified`] },
  { narrator: 'The id keeps travelling. Payment Service charges the card — and logs with the same id.',
    at: 2, logs: [`[${CID}] API Gateway: received /pay`, `[${CID}] Auth Service: user verified`, `[${CID}] Payment Service: charged $50`] },
  { narrator: 'Finally Email Service sends a receipt — again logging the same id. Every service used "abc-123".',
    at: 3, logs: [`[${CID}] API Gateway: received /pay`, `[${CID}] Auth Service: user verified`, `[${CID}] Payment Service: charged $50`, `[${CID}] Email Service: receipt sent`] },
  { narrator: `✅ Now if anything breaks, you search your logs for "${CID}" and instantly see the WHOLE journey of that one request, in order — across every service. That’s distributed tracing.`, good: true,
    at: 4, logs: [`[${CID}] API Gateway: received /pay`, `[${CID}] Auth Service: user verified`, `[${CID}] Payment Service: charged $50`, `[${CID}] Email Service: receipt sent`], search: true },
]

function Diagram(s) {
  return (
    <div className="trace-stage">
      <div className="trace-services">
        {SERVICES.map((svc, i) => (
          <div key={svc} className="trace-svc-wrap">
            <div className={'trace-svc' + (s.at === i ? ' on' : '') + (s.at > i ? ' passed' : '')}>
              <div className="ts-name">{svc}</div>
              {s.at >= i && i > 0 && <div className="ts-cid">↳ carries id {CID}</div>}
            </div>
            {i < SERVICES.length - 1 && <div className={'trace-arrow2' + (s.at > i ? ' on' : '')}>→</div>}
          </div>
        ))}
      </div>

      <div className={'trace-logs' + (s.search ? ' searching' : '')}>
        <div className="trace-logs-head">
          {s.search ? `🔍 Searching logs for "${CID}"  →  the full journey:` : '📜 Combined logs (from all services)'}
        </div>
        {s.logs.length === 0 ? <span className="empty">no logs yet</span>
          : s.logs.map((l, i) => <div key={i} className="trace-log-line">{l}</div>)}
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What is a correlation ID?',
    a: <p>A unique id attached to a request that’s <b>passed along to every service</b> the request touches. Each service includes it in its logs, so you can search that one id and see the request’s entire path across the whole system.</p> },
  { q: 'Trace ID vs Span ID vs Correlation ID?',
    a: <p>A <b>trace id</b> identifies one whole request journey; a <b>span id</b> identifies a single step within it (a trace = many spans). <b>Correlation id</b> is the older, simpler term for basically the same idea — one id tying logs together.</p> },
  { q: 'How is the id passed between services?',
    a: <p>Usually in an HTTP <b>header</b> (e.g. <code>x-correlation-id</code> or the W3C <code>traceparent</code>). Each service reads it from the incoming request and forwards it on every downstream call.</p> },
  { q: 'How do you carry it through async code in Node?',
    a: <p>Node’s built-in <code>AsyncLocalStorage</code> stores per-request data that automatically follows the async call chain — so you don’t have to manually pass the id into every function and callback.</p> },
]

export default function Tracing() {
  return (
    <div>
      <h1><span className="node">Correlation IDs</span> — tracing a request across services</h1>
      <div className="sub">
        When one user action touches many services, how do you follow it through all their separate logs? You tag the
        request with a unique <b>correlation ID</b> and pass it everywhere. Step through it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE IDEA</span>
          <p>One unique id, generated at the entry point and <b>passed to every service</b>, included in every log line — so the scattered logs of one request can be stitched back together.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>In a system with many services, debugging "what happened to this request?" is impossible without it. It’s the foundation of <b>observability</b> and distributed tracing (OpenTelemetry, Jaeger, Datadog).</p>
        </div>
      </div>

      <pre className="code big-code">
{`// give every incoming request a correlation id, and forward it
app.use((req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || crypto.randomUUID();
  res.setHeader('x-correlation-id', req.correlationId);
  next();
});
// include req.correlationId in every log line + on downstream calls`}
      </pre>

      <Faq items={FAQ} />
    </div>
  )
}
