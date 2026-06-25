import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const SERVICES = [
  { key: 'users', label: '👤 Users', path: '/users' },
  { key: 'orders', label: '📦 Orders', path: '/orders' },
  { key: 'payments', label: '💳 Payments', path: '/payments' },
]

const STEPS = [
  { narrator: 'In a microservices app you have many backend services. Without a gateway, every client would need to know each service’s address, and EACH service would have to handle auth, rate limiting, SSL, and logging itself — duplicated everywhere.',
    job: null, route: null },
  { narrator: 'An API GATEWAY fixes this: it’s a SINGLE entry point. The client just calls api.myapp.com/orders — it never talks to the services directly or even knows they exist.',
    job: null, route: null, atGateway: true },
  { narrator: '🔒 The gateway handles cross-cutting concerns in ONE place. First it AUTHENTICATES the request (checks the token / API key).',
    job: 'auth', route: null, atGateway: true },
  { narrator: '🚦 Then it applies RATE LIMITING (and can do caching, request logging, SSL termination too — all here, not in every service).',
    job: 'ratelimit', route: null, atGateway: true },
  { narrator: '🧭 Then it ROUTES the request to the correct backend service based on the path: /orders → the Orders service.',
    job: 'route', route: 'orders' },
  { narrator: '✅ The Orders service replies, and the response flows back out through the gateway to the client. The client got a clean single API; all the messy shared concerns lived in one place.', good: true,
    job: 'route', route: 'orders', done: true },
]

function Diagram(s) {
  return (
    <div className="agw-stage">
      <div className="agw-flow">
        <div className="node-box browser">🖥️ Client<div className="node-sub">calls api.myapp.com/orders</div></div>
        <div className="agw-arrow">{s.atGateway || s.route ? '→' : '…'}</div>
        <div className={'agw-gateway' + (s.atGateway ? ' on' : '')}>
          <div className="agw-title">🚪 API Gateway</div>
          <div className="agw-jobs">
            <span className={'agw-job' + (s.job === 'auth' ? ' on' : '')}>🔒 Auth</span>
            <span className={'agw-job' + (s.job === 'ratelimit' ? ' on' : '')}>🚦 Rate limit</span>
            <span className={'agw-job' + (s.job === 'route' ? ' on' : '')}>🧭 Route</span>
          </div>
        </div>
        <div className="agw-arrow">{s.route ? '→' : ''}</div>
        <div className="agw-services">
          {SERVICES.map((svc) => (
            <div key={svc.key} className={'agw-svc' + (s.route === svc.key ? ' on' : '')}>
              {svc.label} <span className="dim">{svc.path}</span>
            </div>
          ))}
        </div>
      </div>
      {s.done && <div className="info-bar good" style={{ marginTop: 14 }}>✅ One entry point · auth, rate limiting &amp; routing handled centrally · backends stay hidden &amp; simple.</div>}
    </div>
  )
}

const FAQ = [
  { q: 'What does an API gateway do?',
    a: <p>It’s the <b>single entry point</b> for all client requests. It handles cross-cutting concerns in one place — <b>authentication, rate limiting, SSL termination, caching, logging, routing</b> — then forwards each request to the right backend service.</p> },
  { q: 'Gateway vs reverse proxy — what’s the difference?',
    a: <p>A gateway <b>is</b> a reverse proxy, but smarter/app-aware. A plain reverse proxy (Nginx) mainly forwards &amp; load-balances. A gateway adds API features: auth, rate limits, request transformation, routing by path, aggregating multiple services into one response.</p> },
  { q: 'Why not let clients call services directly?',
    a: <p>Then every client must know every service’s address, and every service must re-implement auth, rate limiting, SSL, etc. The gateway <b>centralizes</b> all that and <b>hides</b> your internal architecture, so you can change/move services freely.</p> },
  { q: 'Examples of API gateways?',
    a: <p>Kong, AWS API Gateway, NGINX, Apigee, and the gateway built into service meshes. Cloud load balancers often double as basic gateways.</p> },
]

export default function ApiGateway() {
  return (
    <div>
      <h1><span className="node">API Gateway</span> — one front door for many services</h1>
      <div className="sub">
        With many backend microservices, you don’t expose them all to clients. An <b>API gateway</b> is the single
        entry point that authenticates, rate-limits, and <b>routes</b> each request to the right service. Step through it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE IDEA</span>
          <p>One front door for your whole backend. Shared concerns (auth, rate limiting, SSL, logging, routing) live <b>in the gateway</b>, not duplicated in every service. Clients see one clean API.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>It hides your internal architecture (you can split/move services freely), centralizes security, and simplifies clients — they call one URL instead of juggling many service addresses.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
