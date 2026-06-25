import { useState } from 'react'
import Stepper from '../Stepper.jsx'

// POLLING: your app repeatedly asks "any update yet?" — wasteful & delayed.
const POLL_STEPS = [
  { narrator: '🎯 Goal: your app wants to know when a customer’s payment succeeds. With polling, it has no way to be notified — so it must ASK over and over.',
    hi: 'app', seg: null },
  { narrator: '1️⃣ Your app sends a request: "Is the payment done yet?"',
    hi: 'provider', seg: 'a-p-req', label: 'GET /payment-status →' },
  { narrator: '2️⃣ Provider replies "Not yet." → a wasted round-trip.', bad: true,
    hi: 'app', seg: 'p-a-resp', label: '← { status: "pending" }' },
  { narrator: '3️⃣ Wait 10 seconds, ask again… "Done yet?" Still nothing. More wasted requests + server load.', bad: true,
    hi: 'provider', seg: 'a-p-req', label: 'GET /payment-status →' },
  { narrator: '4️⃣ Finally, after many polls, the answer changes: "Yes, paid." But you only found out on the NEXT poll — so there’s a delay.',
    hi: 'app', seg: 'p-a-resp', label: '← { status: "paid" }', payload: 'paid' },
  { narrator: '🔴 Polling problems: wasted requests (most return nothing), wasted server resources, and a delay equal to your polling interval.', bad: true,
    hi: null, seg: null },
]

// WEBHOOK: you register a URL once; the provider PUSHES an event when it happens.
const HOOK_STEPS = [
  { narrator: '⚙️ Setup (once): you register your URL — https://yourapp.com/webhooks — with the provider (Stripe, GitHub, etc.) and tell it which events you care about.',
    hi: 'app', seg: 'a-p-req', label: 'register webhook URL →' },
  { narrator: '😴 Now your app does NOTHING and waits. No polling, no wasted requests.',
    hi: null, seg: null },
  { narrator: '⚡ An event happens on the provider — the customer’s payment succeeds.',
    hi: 'provider', seg: null, note: 'event: payment.succeeded' },
  { narrator: '1️⃣ The provider immediately PUSHES an HTTP POST to your registered URL, carrying the event data as a JSON payload.',
    hi: 'app', seg: 'p-a-push', label: '← POST /webhooks (JSON)', payload: 'hook' },
  { narrator: '2️⃣ Your server VERIFIES the signature (a secret hash in the headers) to confirm it really came from the provider — never trust a webhook blindly.',
    hi: 'app', seg: null, note: '🔒 verify HMAC signature' },
  { narrator: '3️⃣ Your server processes the event (mark order paid, send email…) and returns 200 OK to acknowledge receipt.',
    hi: 'provider', seg: 'a-p-ack', label: '200 OK →' },
  { narrator: '🔁 If your server does NOT return 200 (down/slow), the provider RETRIES later with backoff — so events aren’t lost.',
    hi: null, seg: null, note: 'retry with backoff if no 200' },
  { narrator: '🟢 Webhooks = real-time + efficient. The provider tells YOU the instant something happens. No polling, no waste, no delay.', good: true,
    hi: null, seg: null },
]

const PAID_JSON = `{
  "status": "paid"
}`

const HOOK_JSON = `POST /webhooks  HTTP/1.1
Host: yourapp.com
Stripe-Signature: t=1718,v1=5f3c...   ← verify this!
Content-Type: application/json

{
  "id": "evt_1NXyz",
  "type": "payment.succeeded",
  "data": {
    "amount": 4999,
    "currency": "usd",
    "customer": "cus_abc123"
  }
}`

function Diagram(s, mode) {
  const provider = '💳 Provider (Stripe)'
  const lActive = ['p-a-resp', 'p-a-push'].includes(s.seg)
  const lDir = 'left'
  const rActive = ['a-p-req', 'a-p-ack'].includes(s.seg)
  const rDir = 'right'
  const kind = (s.seg === 'p-a-push' || s.seg === 'a-p-ack' || s.seg === 'p-a-resp') ? 'good' : null

  return (
    <div className="pxy-stage">
      <div className="pxy-row">
        <div className={'node-box browser' + (s.hi === 'app' ? ' hot' : '')}>
          🖥️ Your Server
          <div className="node-sub">/webhooks endpoint</div>
        </div>

        <div className="pxy-wire">
          {lActive && <span className={'packet left' + (kind ? ' ' + kind : '')}>{s.label}</span>}
        </div>

        <div className={'node-box server' + (s.hi === 'provider' ? ' hot' : '')}>
          {provider}
          <div className="node-sub">where events happen</div>
          {s.note && <div className="pxy-note">{s.note}</div>}
        </div>

        <div className="pxy-wire">
          {rActive && <span className={'packet right' + (kind ? ' ' + kind : '')}>{s.label}</span>}
        </div>
        {/* spacer to keep symmetry visually */}
        <div style={{ flex: '0 0 0' }} />
      </div>

      {s.payload && (
        <div className="wh-payload">
          <div className="wh-payload-head">{s.payload === 'hook' ? '📦 The webhook request your server receives' : '📦 The poll response'}</div>
          <pre className="code small-code">{s.payload === 'hook' ? HOOK_JSON : PAID_JSON}</pre>
        </div>
      )}
    </div>
  )
}

export default function Webhook() {
  const [mode, setMode] = useState('hook')
  const steps = mode === 'poll' ? POLL_STEPS : HOOK_STEPS

  return (
    <div>
      <h1><span className="node">Webhooks</span> — Don’t call us, we’ll call you</h1>
      <div className="sub">
        A webhook is a <b>reverse API call</b>: instead of you repeatedly <b>asking</b> a server for updates (polling),
        the server <b>pushes</b> an HTTP request to <b>your</b> URL the moment an event happens. Compare the two below.
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'poll' ? ' active bad' : '')} onClick={() => setMode('poll')}>
          🔄 Polling <span className="dim">(keep asking)</span>
        </button>
        <button className={'mode-btn' + (mode === 'hook' ? ' active good' : '')} onClick={() => setMode('hook')}>
          🪝 Webhook <span className="dim">(get pushed)</span>
        </button>
      </div>

      <Stepper key={mode} steps={steps}>{(s) => Diagram(s, mode)}</Stepper>

      <h2 className="ref-title" style={{ marginTop: 26 }}>⚖️ Polling vs Webhooks</h2>
      <table className="cmp-table">
        <thead><tr><th></th><th>🔄 Polling</th><th>🪝 Webhook</th></tr></thead>
        <tbody>
          <tr><td>Who initiates</td><td>You ask repeatedly</td><td>The provider pushes to you</td></tr>
          <tr><td>Timing</td><td>Delayed (up to one interval)</td><td>Real-time (instant)</td></tr>
          <tr><td>Efficiency</td><td>❌ Most requests return nothing</td><td>✅ One request, only when needed</td></tr>
          <tr><td>Server load</td><td>High (constant requests)</td><td>Low</td></tr>
          <tr><td>You must expose</td><td>Nothing extra</td><td>A public HTTPS endpoint</td></tr>
          <tr><td>Reliability concern</td><td>You control retries</td><td>Handle retries / duplicates / verify signature</td></tr>
          <tr><td>Examples</td><td>Cron checking an API</td><td>Stripe payments, GitHub push, Twilio SMS, Slack</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">3 RULES FOR RECEIVING WEBHOOKS</span>
          <p><b>1. Verify the signature</b> (HMAC in the headers) — anyone can POST to your URL. <b>2. Respond 200 fast</b> — do heavy work afterward (e.g. on a queue), or the provider thinks you failed. <b>3. Be idempotent</b> — the same event may arrive twice (retries), so don’t double-charge.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHERE THE EVENT LOOP COMES IN</span>
          <p>Receiving a webhook is just an <b>incoming HTTP POST</b> — your Node server handles it on the event loop like any request. If processing is heavy, offload to a <b>worker thread</b> or a job queue and still return 200 immediately.</p>
        </div>
      </div>

      <pre className="code big-code">
{`// Express endpoint that receives a Stripe webhook
app.post('/webhooks', express.raw({ type: 'application/json' }), (req, res) => {
  // 1. verify it really came from Stripe
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send('bad signature'); // reject forgeries
  }

  // 2. respond 200 FAST, process afterward
  res.sendStatus(200);

  // 3. handle the event (idempotently)
  if (event.type === 'payment.succeeded') queue.add('fulfill', event.data);
});`}
      </pre>
    </div>
  )
}
