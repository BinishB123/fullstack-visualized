import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STOPS = [
  { icon: '🖥️', name: 'Browser', role: 'parses the URL & checks its cache', details: [
    'Splits the URL into protocol (https), domain (example.com) and path (/page)',
    'Checks its caches: previously loaded resources, HSTS list, and its own DNS cache',
    'Builds the request: method (GET), headers (User-Agent, Accept, cookies)',
    'If nothing is cached, prepares to send the request out',
  ] },
  { icon: '🗂️', name: 'DNS', role: 'turns the name into an IP address', details: [
    'Checks caches in order: browser → OS → router',
    'Asks a recursive resolver (ISP or 8.8.8.8 / 1.1.1.1) to do the lookup',
    'Resolver walks the hierarchy: root → .com TLD → authoritative nameserver',
    'Returns the A/AAAA record (the IP) and caches it for its TTL',
  ] },
  { icon: '📶', name: 'Your Router', role: 'sends it out of your network (NAT)', details: [
    'Receives the packet from your laptop over WiFi/Ethernet',
    'Does NAT: swaps your private IP (192.168.x) for your public IP',
    'Records the connection in its tracking table (so replies come back to you)',
    'Forwards the packet to its default gateway — your ISP',
  ] },
  { icon: '🏢', name: 'ISP', role: 'your on-ramp to the internet', details: [
    'Receives your traffic and routes it onto the global internet',
    'Connects to other networks via peering & transit agreements',
    'May run the DNS resolver you used in step 2',
    'Forwards packets toward the destination network',
  ] },
  { icon: '🌐', name: 'Internet (BGP)', role: 'routers hop toward the right network', details: [
    'The request is split into small packets',
    'Each router checks its BGP routing table (the internet’s map)',
    'Packets hop router-to-router toward the network that OWNS the destination IP',
    'Different packets may take different paths and arrive out of order',
  ] },
  { icon: '🗺️', name: 'CDN Edge', role: 'nearest cache — may answer instantly', details: [
    'Anycast routing sends you to the geographically nearest edge server',
    'Checks its cache: HIT → returns content instantly (journey ends here ✅)',
    'MISS → forwards the request to the origin and caches the result',
    'Often terminates TLS and absorbs attack traffic at the edge',
  ] },
  { icon: '🛡️', name: 'Firewall', role: 'data-center gate + DDoS filter', details: [
    'The data-center edge router receives the traffic',
    'Firewall allows only permitted ports/IPs (e.g. 443) and blocks the rest',
    'DDoS protection filters out floods of malicious traffic',
    'A WAF may inspect requests for attacks (SQLi, XSS) before they pass',
  ] },
  { icon: '⚖️', name: 'Load Balancer', role: 'owns the IP · TLS · picks a server', details: [
    'Owns the public IP that DNS pointed to (its VIP)',
    'Completes the TCP 3-way handshake (SYN → SYN-ACK → ACK)',
    'Completes the TLS handshake — certificate + encryption keys (the HTTPS lock)',
    'Health-checks backends, then picks one (round-robin / least-connections) and forwards',
  ] },
  { icon: '⚙️', name: 'App Server', role: 'Node.js runs your code', details: [
    'Receives the decrypted HTTP request',
    'Routes it to the matching handler (e.g. GET /orders → ordersController)',
    'Runs your business logic on the event loop; checks auth & validates input',
    'Builds the response (HTML or JSON) and sends it back',
  ] },
  { icon: '🗄️', name: 'Database / Cache', role: 'fetches the data', details: [
    'App often checks a fast cache (Redis) first — a hit skips the database',
    'Opens or reuses a pooled DB connection',
    'Runs the query (using an index to find rows fast)',
    'Returns the rows to the app, which may cache the result for next time',
  ] },
]

const STEPS = [
  { active: 0, phase: 'down', narrator: 'You type "example.com" and press Enter. The BROWSER parses the URL (protocol, domain, path) and checks its cache. Not cached → it must send the request out.' },
  { active: 1, phase: 'down', narrator: 'First it needs the server’s address. DNS turns "example.com" into an IP — e.g. 93.184.216.34. That IP is the public address of the load balancer (or a CDN), not a single server.' },
  { active: 2, phase: 'down', narrator: 'The request leaves your laptop and reaches your WiFi ROUTER, which sends it out to the internet — and does NAT (swaps your private address for your public one) so the reply can find its way back.' },
  { active: 3, phase: 'down', narrator: 'Your router hands the request to your ISP (Internet Service Provider) — the company you pay for internet. It’s your on-ramp onto the global network.' },
  { active: 4, phase: 'down', narrator: 'Now the request HOPS from router to router across the internet. BGP (the internet’s routing map) tells each router which way leads to the network that owns that IP — guiding the packet closer at every hop.' },
  { active: 5, phase: 'down', narrator: 'It usually first reaches the nearest CDN EDGE server (in a city near you). If the content is cached there, it’s returned INSTANTLY and the journey ends right here ✅. If not, the CDN forwards the request on to the origin.' },
  { active: 6, phase: 'down', narrator: 'At the data center it passes the edge router and FIREWALL — the front gate that only allows permitted traffic (e.g. port 443) — plus DDoS protection that filters out attack floods.' },
  { active: 7, phase: 'down', narrator: 'It reaches the LOAD BALANCER, which owns that public IP. Here the TCP connection and TLS (HTTPS) handshake complete, then it picks ONE healthy backend server to handle the request.' },
  { active: 8, phase: 'down', narrator: 'The chosen APP SERVER (your Node.js app) runs your code — handling the request on its event loop and figuring out the response.' },
  { active: 9, phase: 'down', narrator: 'The app asks the DATABASE (or a fast cache like Redis first) for the data it needs — e.g. the user’s orders. The data comes back to the app.' },
  { active: null, phase: 'up', narrator: '↩️ The app builds the final response (HTML or JSON). Now it travels ALL the way back the same path: App → Load Balancer → Internet → ISP → your Router → your Browser.' },
  { active: 0, phase: 'render', good: true, narrator: '✅ Your BROWSER receives the response and renders it (DOM → layout → paint) — you see the page! And every image, CSS, and JS file on that page repeats this entire journey.' },
]

function Diagram(s) {
  const phaseLabel = s.phase === 'down' ? '📦 Request travelling out →'
    : s.phase === 'up' ? '📄 Response returning ←'
    : '🎨 Browser rendering the page'
  return (
    <div className="journey-stage">
      <div className={'journey-phase ' + s.phase}>{phaseLabel}</div>
      <div className="journey-hint">💡 Hover over any stop to see everything that happens there</div>
      <div className="journey-list">
        {STOPS.map((stop, i) => {
          const active = s.active === i && s.phase !== 'up'
          const passed = s.phase === 'down' && s.active != null && i < s.active
          return (
            <div key={i} className="journey-stop-wrap">
              <div className={'journey-stop' + (active ? ' on' : '') + (passed ? ' passed' : '') + (s.phase === 'up' ? ' returning' : '')}>
                <div className="js-icon">{stop.icon}</div>
                <div className="js-text">
                  <div className="js-name">{stop.name}</div>
                  <div className="js-role">{stop.role}</div>
                </div>
                {active && <div className="js-here">◀ here now</div>}
                <div className="js-tip">
                  <div className="js-tip-title">{stop.icon} {stop.name} — what happens here</div>
                  <ul>{stop.details.map((d, di) => <li key={di}>{d}</li>)}</ul>
                </div>
              </div>
              {i < STOPS.length - 1 && <div className={'journey-link' + (s.phase === 'up' ? ' up' : '')} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What is the IP that DNS returns — a server?',
    a: <p>Usually <b>not</b> an individual server. It’s the public IP of the <b>load balancer</b> (or a <b>CDN</b>). That one IP fronts many backend servers, hidden behind it. The load balancer receives the request and forwards it to a healthy server.</p> },
  { q: 'How does a packet find the right network across the whole internet?',
    a: <p>Via <b>BGP (Border Gateway Protocol)</b> — the internet’s routing map. Every block of IPs belongs to a network (an "Autonomous System"). BGP tells routers which direction leads to which IP block, so each router forwards the packet one hop closer to the network that owns the destination IP.</p> },
  { q: 'What does a CDN do here?',
    a: <p>A CDN has cache servers in <b>hundreds of cities</b>. DNS points you to the <b>closest one</b>. If it has your content cached, it answers <b>instantly</b> and the request never reaches the origin data center. If not, it fetches from the origin and caches it for next time. This is why big sites feel fast worldwide.</p> },
  { q: 'Why does the response come back the same way?',
    a: <p>Because of NAT and the open connection: your router remembers it opened this connection on your behalf, so replies addressed to your public IP get routed back through the ISP → your router → the exact device (and browser tab) that asked.</p> },
  { q: 'Does the whole page load in one journey?',
    a: <p>No — the first journey fetches the <b>HTML</b>. That HTML references CSS, JS, images, fonts… and <b>each one is a separate request</b> that repeats this journey (though caching and reused connections make the repeats much faster).</p> },
]

export default function FullJourney() {
  return (
    <div>
      <h1><span className="node">Request Journey</span> — from address bar to the page, end to end</h1>
      <div className="sub">
        The complete trip a request takes when you enter a domain: every component it passes through and what each one
        does — browser → DNS → router → ISP → internet → CDN → firewall → load balancer → app → database — and back.
        Step through it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE WHOLE TRIP</span>
          <p>Browser → DNS (name→IP) → your Router → ISP → Internet (BGP hops) → CDN (maybe cached) → Firewall → Load Balancer (TLS, pick a server) → App → Database → … then all the way back → Browser renders.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">IT TIES EVERYTHING TOGETHER</span>
          <p>This single journey touches almost every other tab: DNS &amp; TLS (HTTP Request), proxy/load balancing (Proxy &amp; Production), the event loop (App), caching (CDN), and the rendering pipeline (Browser Rendering).</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
