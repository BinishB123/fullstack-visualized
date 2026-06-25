import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STAGES = ['DNS', 'TCP', 'TLS', 'HTTP', 'Response', 'Render']

const STEPS = [
  { stage: -1, narrator: 'You type https://example.com and hit Enter. A lot happens before the page shows up. Let’s follow the request end to end.', pkt: null },
  { stage: 0, narrator: '1️⃣ DNS lookup — the browser needs the server’s IP address. It asks a DNS resolver "what’s the IP for example.com?" and gets back something like 93.184.216.34. (Like looking up a phone number by name.)', pkt: 'DNS: example.com → 93.184.216.34' },
  { stage: 1, narrator: '2️⃣ TCP handshake — the browser opens a reliable connection to that IP with a 3-step "SYN → SYN-ACK → ACK" greeting. Now both sides agree to talk.', pkt: 'SYN → SYN-ACK → ACK ✓' },
  { stage: 2, narrator: '3️⃣ TLS handshake (because it’s HTTPS) — browser and server exchange certificates and agree on encryption keys, so everything after this is encrypted and private.', pkt: '🔒 certificate + keys exchanged' },
  { stage: 3, narrator: '4️⃣ HTTP request — now the browser actually sends the request: "GET / HTTP/1.1, Host: example.com" plus headers (cookies, etc.).', pkt: 'GET / HTTP/1.1  →' },
  { stage: 4, narrator: '5️⃣ Server responds — the server processes it and sends back a status (200 OK) plus the HTML (and headers).', pkt: '← 200 OK + HTML' },
  { stage: 5, narrator: '6️⃣ Browser renders — it parses the HTML, fetches CSS/JS/images (each may repeat this whole process!), builds the page, and paints it on screen.', pkt: 'parse → paint 🎨' },
  { stage: 5, narrator: '✅ Done — and most of these steps (DNS, TCP, TLS) are cached/reused for the next request to the same site, so it’s much faster the second time.', pkt: null, done: true },
]

function Diagram(s) {
  return (
    <>
      <div className="rv-pipeline">
        {STAGES.map((p, i) => (
          <div key={p} className={'rv-stage' + (s.stage === i ? ' active' : '') + (s.stage > i ? ' done' : '')}>
            <span className="rv-stage-num">{i + 1}</span> {p}
            {i < STAGES.length - 1 && <span className="rv-stage-arrow">→</span>}
          </div>
        ))}
      </div>
      <div className="http-stage">
        <div className="net-row">
          <div className={'node-box browser' + (s.stage >= 0 ? ' hot' : '')}>🖥️ Browser</div>
          <div className="net-wire">
            {s.pkt && <span className={'packet ' + (s.stage === 4 ? 'left good' : 'right')}>{s.pkt}</span>}
          </div>
          <div className={'node-box server' + (s.stage >= 1 ? ' hot' : '')}>
            {s.stage === 0 ? '📒 DNS Resolver' : '🌐 Server (example.com)'}
          </div>
        </div>
        {s.done && <div className="info-bar good" style={{ marginTop: 14 }}>⚡ Next visit: DNS, TCP &amp; TLS results are cached and reused — so the page loads far faster.</div>}
      </div>
    </>
  )
}

// ---- DNS deep dive: the full resolution chain ----
const DNS_NODES = [
  { key: 'browser', icon: '🖥️', label: 'Browser', sub: 'you' },
  { key: 'resolver', icon: '🗂️', label: 'Recursive Resolver', sub: 'ISP / 8.8.8.8 — does the legwork' },
  { key: 'root', icon: '🌳', label: 'Root (.)', sub: 'knows the TLD servers' },
  { key: 'tld', icon: '🏷️', label: '.com TLD', sub: 'knows the domain’s nameserver' },
  { key: 'auth', icon: '📕', label: 'Authoritative', sub: 'example.com — holds the IP' },
]

const DNS_STEPS = [
  { active: 'browser', got: false, term: '① Cache check',
    note: 'No network call yet — the browser checks its own caches first.',
    query: null, response: 'browser DNS cache → OS cache → hosts file …  (none found, so we continue)',
    narrator: 'How does "example.com" become an IP? First the browser checks its OWN caches — its in-memory DNS cache, then the OS resolver cache and the hosts file. If the IP is cached, it’s returned instantly. Let’s assume it’s NOT cached this time.' },

  { active: 'resolver', got: false, term: 'Recursive query',
    note: 'A recursive query means: "you do ALL the work and bring me back the final answer."',
    query: 'browser → resolver:   "example.com  A?"',
    response: 'resolver: "leave it with me, I’ll find it"',
    narrator: 'The browser sends a RECURSIVE QUERY to its resolver — usually your ISP’s, or a public one like Google’s 8.8.8.8 / Cloudflare’s 1.1.1.1. "Recursive" means the resolver must do all the legwork and return the final IP. It now takes over.' },

  { active: 'root', got: false, term: 'Iterative query → Referral',
    note: 'The root doesn’t know the IP. It REFERS the resolver to the next level by returning NS records.',
    query: 'resolver → root (.):   "Who is authoritative for .com?"',
    response: 'root → resolver:   "Referral → the .com TLD nameservers"  (NS records)',
    narrator: 'Now the resolver makes ITERATIVE QUERIES down the hierarchy. It asks a ROOT nameserver. The root doesn’t resolve the name — it sends a REFERRAL: the NS records naming the servers responsible for .com.' },

  { active: 'tld', got: false, term: 'Iterative query → Referral',
    note: 'Another referral, one level more specific. NS records point to the domain’s nameserver; glue records give their IPs.',
    query: 'resolver → .com TLD:   "Who is authoritative for example.com?"',
    response: 'TLD → resolver:   "Referral → ns1.example.com"  (NS + glue records)',
    narrator: 'The resolver asks the .com TLD (Top-Level Domain) nameserver. It also doesn’t know the IP, but it knows which nameserver owns example.com — so it returns another referral: the NS records (plus "glue records" = those nameservers’ IPs, so the resolver can reach them).' },

  { active: 'auth', got: true, term: 'Authoritative answer (A record)',
    note: 'This server actually HOLDS example.com’s zone, so it gives the real, final answer.',
    query: 'resolver → ns1.example.com:   "example.com  A?"',
    response: 'ns1.example.com → resolver:   "A record = 93.184.216.34"',
    narrator: 'Finally the resolver reaches the AUTHORITATIVE nameserver — the one that actually holds example.com’s records (its "zone"). This is not a referral: it returns the real answer, the A record (the IPv4 address).' },

  { active: 'resolver', got: true, term: 'Cache (TTL) + return',
    note: 'The resolver caches the answer for its TTL, then fulfils the original recursive query.',
    query: null,
    response: 'resolver → browser:   "93.184.216.34"',
    narrator: 'The resolver stores the answer in its cache for the record’s TTL (Time To Live) — so it can answer instantly next time — then returns the IP to the browser, completing the recursive query it was given.' },

  { active: 'browser', got: true, good: true, term: '✅ Resolved',
    note: 'Browser now has the IP and can open a TCP connection to it.',
    query: null, response: 'browser now knows: example.com = 93.184.216.34',
    narrator: '✅ The browser finally has 93.184.216.34. This entire chain is what "DNS lookup" (step 1) really involves — though caching at every level means most lookups skip most of it.' },
]

function DnsDiagram(s) {
  return (
    <div className="dns-stage">
      <div className="dns-chain">
        {DNS_NODES.map((n, i) => (
          <div key={n.key} className="dns-node-wrap">
            <div className={'dns-node' + (s.active === n.key ? ' on' : '')}>
              <div className="dns-ic">{n.icon}</div>
              <div className="dns-lab">{n.label}</div>
              <div className="dns-sub">{n.sub}</div>
            </div>
            {i < DNS_NODES.length - 1 && <div className="dns-arrow">⇄</div>}
          </div>
        ))}
      </div>

      <div className="dns-exchange">
        {s.term && <span className="dns-term">{s.term}</span>}
        {s.query && <div className="dns-line q"><span className="dns-tag">🔎 Query</span> {s.query}</div>}
        {s.response && <div className="dns-line r"><span className="dns-tag">↩️ Response</span> {s.response}</div>}
        {s.note && <div className="dns-note">💡 {s.note}</div>}
      </div>

      {s.got && <div className="dns-got">🎯 resolved: <b>example.com → 93.184.216.34</b></div>}
    </div>
  )
}

const FAQ = [
  { q: 'Recursive resolver vs root/TLD/authoritative — who does what?',
    a: <p>The <b>recursive resolver</b> does the legwork for you (asks everyone and returns the final answer). The <b>root</b> points to the right TLD server. The <b>TLD server</b> (.com, .org…) points to the domain’s nameserver. The <b>authoritative nameserver</b> actually holds the IP. Resolver = the helper; the other three = a chain of increasingly specific directories.</p> },
  { q: 'What are DNS record types (A, AAAA, CNAME, MX)?',
    a: <p><b>A</b> = maps a name to an IPv4 address. <b>AAAA</b> = maps to an IPv6 address. <b>CNAME</b> = an alias pointing one name to another name. <b>MX</b> = where to deliver email for the domain. <b>NS</b> = which nameservers are authoritative.</p> },
  { q: 'What is TTL and DNS caching?',
    a: <p><b>TTL (Time To Live)</b> tells caches how long to keep a DNS answer before asking again. Answers are cached at every level — your browser, OS, and resolver — so most lookups never go through the full chain. That’s why DNS changes can take time to "propagate" (old answers stay cached until their TTL expires).</p> },
  { q: 'What are the root servers?',
    a: <p>A small set of nameservers (named A through M) that sit at the very top of DNS. They don’t hold website IPs — they just point resolvers to the right TLD servers. They’re globally distributed and heavily cached, so they’re rarely actually contacted.</p> },
  { q: 'Why is the first visit to a site slower than the next?',
    a: <p>The first time, the browser does the full DNS lookup, TCP handshake, and TLS handshake. Those results are <b>cached/reused</b>, so repeat requests skip straight to sending the HTTP request — much faster.</p> },
  { q: 'What does the TLS handshake actually do?',
    a: <p>It’s the “S” in HTTPS. The browser verifies the server’s <b>certificate</b> (proving it’s really example.com) and both sides agree on <b>encryption keys</b>, so all data after it is encrypted and can’t be read or tampered with in transit.</p> },
  { q: 'What is DNS, simply?',
    a: <p>The internet’s phone book. Humans use names (<code>example.com</code>); computers need numeric IP addresses (<code>93.184.216.34</code>). DNS translates the name into the IP so the browser knows where to connect.</p> },
  { q: 'Why does loading one page make many requests?',
    a: <p>The HTML is just the start. It references CSS, JavaScript, images, fonts — each is a <b>separate request</b> that may repeat this lifecycle. That’s why reducing the number/size of files speeds up page loads.</p> },
]

export default function HttpLifecycle() {
  return (
    <div>
      <h1><span className="node">HTTP Request</span> — the journey of a URL</h1>
      <div className="sub">
        What actually happens between hitting Enter and seeing a page? The request goes through <b>DNS → TCP → TLS →
        HTTP → response → render</b>. Step through each stage.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE STEPS</span>
          <p><b>DNS</b> (name → IP) → <b>TCP</b> (open a connection) → <b>TLS</b> (encrypt it) → <b>HTTP</b> (send request) → <b>Response</b> (server replies) → <b>Render</b> (browser draws it).</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY KNOW THIS</span>
          <p>Almost every web performance and networking problem lives in one of these stages — slow DNS, a far-away server, too many requests. Knowing the stages tells you where to look.</p>
        </div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>🔎 Inside Step 1 — how DNS actually finds the IP (the full chain)</h2>
      <div className="sub">
        "DNS lookup" isn’t one step — it’s a chain of questions through a hierarchy. A <b>recursive resolver</b> does
        the legwork, asking the <b>root → TLD → authoritative</b> nameservers in turn until it gets the IP. Step through it.
      </div>
      <Stepper steps={DNS_STEPS}>{(s) => DnsDiagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 14 }}>
        <div className="def">
          <span className="qtype micro-badge">THE CHAIN</span>
          <p>Browser cache → OS cache → <b>Recursive Resolver</b> → <b>Root</b> (“ask .com”) → <b>.com TLD</b> (“ask example.com’s NS”) → <b>Authoritative NS</b> (returns the IP). Caching at every level means most lookups skip the chain.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">THE ANALOGY</span>
          <p>Like asking for directions: you ask a helpful guide (resolver), who asks increasingly specific people — first “which district?” (root → TLD), then “which street?” (authoritative) — until they have the exact address.</p>
        </div>
      </div>

      <h3 className="dns-terms-title">📘 Key DNS terms</h3>
      <div className="dns-terms">
        <div className="dt"><b>Recursive query</b> — “do all the work and bring me the final answer” (browser → resolver).</div>
        <div className="dt"><b>Iterative query</b> — “just tell me the next place to ask” (resolver → root/TLD).</div>
        <div className="dt"><b>Referral</b> — a response that points to the next nameserver instead of the answer.</div>
        <div className="dt"><b>NS record</b> — names the authoritative nameservers for a domain/zone.</div>
        <div className="dt"><b>Glue record</b> — a nameserver’s IP, sent alongside its NS record so you can actually reach it.</div>
        <div className="dt"><b>A / AAAA record</b> — the actual IPv4 / IPv6 address for a name.</div>
        <div className="dt"><b>Authoritative server</b> — the server that officially holds a domain’s records (its “zone”).</div>
        <div className="dt"><b>TTL</b> — how long an answer may be cached before re-asking.</div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
