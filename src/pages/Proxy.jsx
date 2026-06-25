import { useState } from 'react'
import Stepper from '../Stepper.jsx'

// FORWARD proxy: sits in front of CLIENTS, hides them from servers.
const FORWARD_STEPS = [
  { narrator: '🏢 Setup: a FORWARD proxy sits in front of the CLIENTS (e.g. an office network). Every outbound request to the internet goes through it first.',
    hi: null, seg: null },
  { narrator: '1️⃣ A client (employee) sends a request — GET news.com — which goes to the forward proxy (configured in the browser/network).',
    hi: 'proxy', seg: 'c-p-req', label: 'GET news.com →' },
  { narrator: '2️⃣ The proxy applies rules on behalf of the client: block forbidden sites, filter content, check its cache, log/authenticate. Here it\'s allowed.',
    hi: 'proxy', seg: null, note: 'filter · cache · auth · log' },
  { narrator: '3️⃣ The proxy forwards the request to the destination server — using ITS OWN IP. The server never sees the client\'s real IP address.',
    hi: 'right', seg: 'p-s-req', label: 'GET news.com →' },
  { narrator: '4️⃣ The destination server responds to the proxy (it believes the proxy is the visitor).',
    hi: 'proxy', seg: 's-p-resp', label: '← 200 OK' },
  { narrator: '5️⃣ The proxy passes the response back to the client (and may cache it to serve the next request faster).',
    hi: 'client', seg: 'p-c-resp', label: '← 200 OK' },
  { narrator: '✅ A FORWARD proxy acts on behalf of CLIENTS — hiding their identity, filtering & caching outbound traffic. Think: corporate firewall, school content filter, a VPN.', good: true,
    hi: null, seg: null },
]

// REVERSE proxy: sits in front of SERVERS, hides them from clients.
const REVERSE_STEPS = [
  { narrator: '🌐 Setup: a REVERSE proxy sits in front of your SERVERS. To the outside world the proxy IS the website — the real backend servers are hidden behind it.',
    hi: null, seg: null },
  { narrator: '1️⃣ A user requests yoursite.com. The request reaches the reverse proxy — the single public-facing entry point.',
    hi: 'proxy', seg: 'c-p-req', label: 'GET yoursite.com →' },
  { narrator: '2️⃣ The proxy does its jobs on behalf of the servers: terminate HTTPS/SSL, check cache, filter attacks (DDoS / WAF), then choose a backend.',
    hi: 'proxy', seg: null, note: 'SSL · cache · security · load-balance' },
  { narrator: '3️⃣ It LOAD-BALANCES — forwarding the request to one healthy backend server (here, Server 2).',
    hi: 'b2', seg: 'p-b-req', label: '→ Server 2' },
  { narrator: '4️⃣ The chosen backend processes the request and responds to the proxy.',
    hi: 'proxy', seg: 'b-p-resp', label: '← 200 OK' },
  { narrator: '5️⃣ The reverse proxy returns the response to the user — who never knows which backend served it, or that several even exist.',
    hi: 'client', seg: 'p-c-resp', label: '← 200 OK' },
  { narrator: '✅ A REVERSE proxy acts on behalf of SERVERS — load balancing, SSL termination, caching, security, one entry point. Think: Nginx, HAProxy, Cloudflare.', good: true,
    hi: null, seg: null },
]

function Wire({ active, dir, label, kind }) {
  return (
    <div className="pxy-wire">
      {active && (
        <span className={'packet ' + (dir === 'right' ? 'right' : 'left') + (kind ? ' ' + kind : '')}>
          {label}
        </span>
      )}
    </div>
  )
}

function Diagram(s, mode) {
  const leftTitle = mode === 'forward' ? '🖥️ Clients' : '🖥️ Client'
  const proxyTitle = mode === 'forward' ? '🛡️ Forward Proxy' : '🔀 Reverse Proxy'
  const proxySub = mode === 'forward' ? 'sits with the clients' : 'sits with the servers'

  // left wire (client <-> proxy)
  const lwActive = ['c-p-req', 'p-c-resp'].includes(s.seg)
  const lwDir = s.seg === 'c-p-req' ? 'right' : 'left'
  // right wire (proxy <-> server/backend)
  const rwActive = ['p-s-req', 's-p-resp', 'p-b-req', 'b-p-resp'].includes(s.seg)
  const rwDir = (s.seg === 'p-s-req' || s.seg === 'p-b-req') ? 'right' : 'left'
  const wireLabel = s.label || ''
  const kind = s.seg && s.seg.includes('resp') ? 'good' : null

  return (
    <div className="pxy-stage">
      <div className="pxy-row">
        {/* LEFT node(s) */}
        <div className={'node-box browser' + (s.hi === 'client' ? ' hot' : '')}>
          {leftTitle}
          <div className="node-sub">{mode === 'forward' ? 'real IP hidden from server' : 'sees only the proxy'}</div>
        </div>

        <Wire active={lwActive} dir={lwDir} label={wireLabel} kind={kind} />

        {/* PROXY */}
        <div className={'node-box proxy' + (s.hi === 'proxy' ? ' hot' : '')}>
          {proxyTitle}
          <div className="node-sub">{proxySub}</div>
          {s.note && <div className="pxy-note">⚙️ {s.note}</div>}
        </div>

        <Wire active={rwActive} dir={rwDir} label={wireLabel} kind={kind} />

        {/* RIGHT node(s) */}
        {mode === 'forward' ? (
          <div className={'node-box server' + (s.hi === 'right' ? ' hot' : '')}>
            🌐 Destination<br />Server
            <div className="node-sub">sees proxy's IP only</div>
          </div>
        ) : (
          <div className="backends">
            {[1, 2, 3].map((n) => (
              <div key={n} className={'node-box backend' + (s.hi === 'b' + n ? ' hot' : '')}>
                ⬛ Server {n}
                <div className="node-sub">{n === 2 ? 'hidden backend' : 'hidden backend'}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Proxy() {
  const [mode, setMode] = useState('forward')
  const steps = mode === 'forward' ? FORWARD_STEPS : REVERSE_STEPS

  return (
    <div>
      <h1><span className="node">Proxy Servers</span> — Forward vs Reverse</h1>
      <div className="sub">
        A proxy is a middleman that relays requests. The difference is <b>which side it stands in front of</b>:
        a <b>forward proxy</b> fronts the <b>clients</b>; a <b>reverse proxy</b> fronts the <b>servers</b>.
        Pick one and step through its full request → response cycle.
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'forward' ? ' active good' : '')} onClick={() => setMode('forward')}>
          🛡️ Forward Proxy <span className="dim">(in front of clients)</span>
        </button>
        <button className={'mode-btn' + (mode === 'reverse' ? ' active good' : '')} onClick={() => setMode('reverse')}>
          🔀 Reverse Proxy <span className="dim">(in front of servers)</span>
        </button>
      </div>

      <Stepper key={mode} steps={steps}>{(s) => Diagram(s, mode)}</Stepper>

      <h2 className="ref-title" style={{ marginTop: 26 }}>⚖️ Forward vs Reverse — the key difference</h2>
      <table className="cmp-table">
        <thead><tr><th></th><th>🛡️ Forward Proxy</th><th>🔀 Reverse Proxy</th></tr></thead>
        <tbody>
          <tr><td>Sits in front of</td><td>The <b>clients</b></td><td>The <b>servers</b></td></tr>
          <tr><td>Acts on behalf of</td><td>The client (outbound)</td><td>The server (inbound)</td></tr>
          <tr><td>Who it hides</td><td>Hides the <b>client</b> from the server</td><td>Hides the <b>servers</b> from the client</td></tr>
          <tr><td>Who configures it</td><td>The client / network admin</td><td>The website / server owner</td></tr>
          <tr><td>Main jobs</td><td>Content filtering, anonymity, caching, access control</td><td>Load balancing, SSL termination, caching, DDoS/WAF security</td></tr>
          <tr><td>Examples</td><td>Corporate firewall, school filter, VPN, Squid</td><td>Nginx, HAProxy, Cloudflare, AWS ALB</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">EASY WAY TO REMEMBER</span>
          <p><b>Forward</b> = protects/serves the people making requests (clients) — "I'll go fetch the internet <i>for you</i>." <b>Reverse</b> = protects/serves the machines answering requests (servers) — "I'm the front desk; I'll route you to the right backend."</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY REVERSE PROXIES ARE EVERYWHERE</span>
          <p>One public entry point lets you load-balance across many servers, terminate HTTPS once, cache responses, hide your infrastructure, and absorb attacks — all before traffic ever touches your app. This is what Nginx/Cloudflare do.</p>
        </div>
      </div>

      <pre className="code big-code">
{`# Reverse proxy with Nginx — one public entry, many hidden backends
upstream app_servers {
  server 10.0.0.1:3000;   # Server 1
  server 10.0.0.2:3000;   # Server 2
  server 10.0.0.3:3000;   # Server 3
}
server {
  listen 443 ssl;                       # SSL terminated here
  server_name yoursite.com;
  location / {
    proxy_pass http://app_servers;      # load-balance to a backend
    proxy_set_header X-Real-IP $remote_addr;
  }
}`}
      </pre>
    </div>
  )
}
