import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STEPS = [
  { narrator: 'The problem: in modern apps, service instances start, stop, crash, and scale up/down all the time — and each gets a different IP address (containers, autoscaling). So you can’t just hardcode "Payment Service is at 10.0.0.5". That address changes constantly.',
    registry: [], query: null },
  { narrator: 'The solution: a SERVICE REGISTRY — a live phonebook of "service name → current addresses". When a Payment Service instance starts up, it REGISTERS itself: "I’m payment-service, at 10.0.0.5".',
    registry: [{ name: 'payment-service', addr: '10.0.0.5' }], query: null },
  { narrator: 'More instances start (autoscaling) and register too. The registry now knows all the live addresses for each service, kept fresh by health checks.',
    registry: [{ name: 'payment-service', addr: '10.0.0.5' }, { name: 'payment-service', addr: '10.0.0.6' }, { name: 'order-service', addr: '10.0.0.9' }], query: null },
  { narrator: 'Now Service A wants to call the payment service. Instead of a hardcoded IP, it ASKS the registry: "where is payment-service right now?"',
    registry: [{ name: 'payment-service', addr: '10.0.0.5' }, { name: 'payment-service', addr: '10.0.0.6' }, { name: 'order-service', addr: '10.0.0.9' }], query: 'asking' },
  { narrator: 'The registry returns a healthy instance’s address (10.0.0.6) — load-balancing across the available ones. Service A calls that address directly.',
    registry: [{ name: 'payment-service', addr: '10.0.0.5' }, { name: 'payment-service', addr: '10.0.0.6' }, { name: 'order-service', addr: '10.0.0.9' }], query: 'got', got: '10.0.0.6' },
  { narrator: '💀 An instance crashes (10.0.0.5). Health checks notice it stopped responding, so the registry REMOVES it. Future lookups only return live instances — so A never gets sent to a dead server.', warn: true,
    registry: [{ name: 'payment-service', addr: '10.0.0.6' }, { name: 'order-service', addr: '10.0.0.9' }], query: null, removed: '10.0.0.5' },
  { narrator: '✅ That’s service discovery: services find each other by NAME, not by fixed address — so the system keeps working even as instances come and go.', good: true,
    registry: [{ name: 'payment-service', addr: '10.0.0.6' }, { name: 'order-service', addr: '10.0.0.9' }], query: null },
]

function Diagram(s) {
  return (
    <div className="sd-stage">
      <div className="sd-row">
        <div className={'node-box browser' + (s.query ? ' hot' : '')}>
          🅰️ Service A
          <div className="node-sub">{s.query === 'asking' ? '“where is payment-service?”' : s.got ? `→ calling ${s.got}` : 'needs payment-service'}</div>
        </div>
        <div className="sd-wire">
          {s.query === 'asking' && <span className="packet right">lookup payment-service →</span>}
          {s.query === 'got' && <span className="packet left good">← use {s.got}</span>}
        </div>
        <div className="sd-registry">
          <div className="sd-reg-title">📒 Service Registry</div>
          {s.registry.length === 0 ? <span className="empty">empty</span>
            : s.registry.map((r, i) => (
                <div key={i} className={'sd-entry' + (s.got === r.addr ? ' picked' : '') + (s.removed === r.addr ? ' removed' : '')}>
                  <span className="sd-name">{r.name}</span>
                  <span className="sd-addr">{r.addr}</span>
                </div>
              ))}
          {s.removed && <div className="sd-removed-note">💀 {s.removed} failed health check → removed</div>}
        </div>
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What is service discovery?',
    a: <p>How services find each other’s network addresses <b>by name instead of hardcoded IP</b>. Instances register themselves in a <b>service registry</b> when they start; others look up the current address when they need to call. Essential when instances come and go dynamically.</p> },
  { q: 'Why can’t you just hardcode IP addresses?',
    a: <p>In containers/cloud, instances are created and destroyed constantly (deploys, autoscaling, crashes) and get <b>new IPs</b> each time. A hardcoded address breaks the moment that instance changes. Discovery keeps a live, always-current list.</p> },
  { q: 'Client-side vs server-side discovery?',
    a: <p><b>Client-side</b>: the caller asks the registry and picks an instance itself. <b>Server-side</b>: the caller hits a load balancer / gateway that does the lookup and forwarding. Both rely on the same registry underneath.</p> },
  { q: 'What tools provide this?',
    a: <p>Consul, etcd, Eureka, and ZooKeeper are registries. <b>Kubernetes</b> has it built in (DNS-based service discovery — you just call <code>payment-service</code> and it resolves to a live pod).</p> },
]

export default function ServiceDiscovery() {
  return (
    <div>
      <h1><span className="node">Service Discovery</span> — how services find each other</h1>
      <div className="sub">
        Service instances start, crash, and scale constantly — each with a different IP. So how does one service find
        another’s current address? A <b>service registry</b>: instances register by name, others look them up. Step through it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE IDEA</span>
          <p>A live "phonebook" mapping <b>service name → current addresses</b>. Instances <b>register</b> on startup and are <b>removed</b> when they fail a health check, so lookups always return healthy, up-to-date addresses.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>It lets services refer to each other by stable <b>names</b> instead of fragile IPs — so the system keeps working through deploys, autoscaling, and crashes. It’s foundational to microservices and Kubernetes.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
