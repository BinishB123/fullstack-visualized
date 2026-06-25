import { useState } from 'react'
import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const POLL = [
  { narrator: 'POLLING: the client keeps ASKING the server "anything new?" on a timer (e.g. every 5s). Simple, works everywhere, but wasteful.', c: 'req', label: 'GET /updates →' },
  { narrator: 'Server: "nothing new." → a wasted round-trip. The client waits, then asks again… and again.', bad: true, c: 'resp', label: '← nothing' },
  { narrator: 'Eventually something changes, and the NEXT poll finally gets it — so there’s a delay up to one interval, plus lots of empty requests.', c: 'resp', label: '← new message!' },
]

const SSE = [
  { narrator: 'SSE (Server-Sent Events): the client opens ONE long-lived connection and the server PUSHES updates down it whenever they happen. One-way: server → client only.', c: 'open', label: 'open EventStream' },
  { narrator: 'A new event happens → the server pushes it instantly over the open connection. No re-asking.', good: true, c: 'push', label: '← event: new message' },
  { narrator: 'More events just keep streaming down the same connection. Great for live feeds, notifications, stock tickers. Built on plain HTTP, auto-reconnects.', good: true, c: 'push', label: '← event: another update' },
]

const WS = [
  { narrator: 'WEBSOCKET: starts as HTTP, then "upgrades" to a persistent, TWO-WAY connection. Both sides can send messages anytime.', c: 'open', label: 'HTTP upgrade → ws://' },
  { narrator: 'Server → client: push an update instantly.', good: true, c: 'push', label: '← chat message' },
  { narrator: 'Client → server: send too, over the SAME connection (e.g. you type a reply). Full duplex, very low latency.', good: true, c: 'send', label: 'send: my reply →' },
  { narrator: 'Perfect for chat, multiplayer games, live collaboration — anything needing fast two-way communication.', good: true, c: 'push', label: '↔ messages flow both ways' },
]

function Diagram(s, mode) {
  const dir = ['req', 'send'].includes(s.c) ? 'right' : 'left'
  const kind = s.bad ? 'bad' : (s.good || s.c === 'resp' || s.c === 'push') ? 'good' : null
  return (
    <div className="pxy-stage">
      <div className="pxy-row">
        <div className="node-box browser">🖥️ Client</div>
        <div className="pxy-wire">
          {s.label && <span className={'packet ' + dir + (kind ? ' ' + kind : '')}>{s.label}</span>}
        </div>
        <div className="node-box server">🌐 Server</div>
      </div>
      <div className="rt-conn">
        {mode === 'poll' ? '🔁 a new connection per request' : '🔗 ONE persistent connection stays open'}
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'When should I use each one?',
    a: <p><b>Polling</b>: simplest, fine for infrequent updates or when you can’t change the server. <b>SSE</b>: one-way server→client streams (live feeds, notifications) over plain HTTP. <b>WebSocket</b>: two-way, low-latency (chat, games, collaboration).</p> },
  { q: 'Why is polling wasteful?',
    a: <p>Most requests return “nothing new”, yet each one still costs a full round-trip (and server work). You also get a delay up to your polling interval. SSE/WebSocket avoid both by letting the server push the moment something happens.</p> },
  { q: 'What’s the difference between SSE and WebSocket?',
    a: <p><b>SSE</b> is <b>one-way</b> (server → client only), runs over normal HTTP, and auto-reconnects — great for feeds. <b>WebSocket</b> is <b>two-way</b> (both can send anytime) over its own protocol — needed when the client also pushes data, like chat.</p> },
  { q: 'How do webhooks fit in?',
    a: <p>Webhooks are server→server “push” for <b>events</b> (one HTTP POST when something happens), not a live connection. SSE/WebSocket are for pushing to a <b>browser</b> in real time over a kept-open connection.</p> },
]

export default function Realtime() {
  const [mode, setMode] = useState('ws')
  const steps = mode === 'poll' ? POLL : mode === 'sse' ? SSE : WS
  return (
    <div>
      <h1><span className="node">Real-time</span> — Polling vs SSE vs WebSockets</h1>
      <div className="sub">
        How does a web page get <b>live updates</b>? Three approaches, from "keep asking" to "stay connected".
        Pick one and step through how data flows.
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'poll' ? ' active bad' : '')} onClick={() => setMode('poll')}>🔁 Polling</button>
        <button className={'mode-btn' + (mode === 'sse' ? ' active good' : '')} onClick={() => setMode('sse')}>📡 SSE (one-way)</button>
        <button className={'mode-btn' + (mode === 'ws' ? ' active good' : '')} onClick={() => setMode('ws')}>🔌 WebSocket (two-way)</button>
      </div>

      <Stepper key={mode} steps={steps}>{(s) => Diagram(s, mode)}</Stepper>

      <h2 className="ref-title" style={{ marginTop: 26 }}>⚖️ Quick comparison</h2>
      <table className="cmp-table">
        <thead><tr><th></th><th>🔁 Polling</th><th>📡 SSE</th><th>🔌 WebSocket</th></tr></thead>
        <tbody>
          <tr><td>Direction</td><td>Client asks</td><td>Server → client</td><td>Both ways</td></tr>
          <tr><td>Connection</td><td>New each time</td><td>One, kept open</td><td>One, kept open</td></tr>
          <tr><td>Latency</td><td>Up to one interval</td><td>Instant</td><td>Instant</td></tr>
          <tr><td>Best for</td><td>Simple / rare updates</td><td>Live feeds, notifications</td><td>Chat, games, collaboration</td></tr>
        </tbody>
      </table>

      <Faq items={FAQ} />
    </div>
  )
}
