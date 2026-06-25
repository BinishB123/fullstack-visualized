import { useState } from 'react'
import Stepper from '../Stepper.jsx'

// "Hello" as raw bytes — to show what a Buffer holds.
const HELLO = [
  { ch: 'H', dec: 72, hex: '48' },
  { ch: 'e', dec: 101, hex: '65' },
  { ch: 'l', dec: 108, hex: '6c' },
  { ch: 'l', dec: 108, hex: '6c' },
  { ch: 'o', dec: 111, hex: '6f' },
]

const FILE_MB = 900
const CHUNK_MB = 0.06 // ~64 KB

// ❌ read the WHOLE file into memory before doing anything
const ALL_STEPS = [
  { narrator: '🎯 Goal: send a 900 MB video file to the user. The naive way: read the ENTIRE file into memory first.',
    mem: 0, sent: 0, pipe: false },
  { narrator: '1️⃣ Node reads the whole file into ONE big Buffer in memory… loading… (the user is still waiting, nothing sent yet).', bad: true,
    mem: 450, sent: 0, pipe: false },
  { narrator: '2️⃣ The full 900 MB now sits in memory at once. On a big file (or many users) this can exhaust RAM and crash the server.', bad: true,
    mem: 900, sent: 0, pipe: false },
  { narrator: '3️⃣ Only NOW does it start sending the data to the user. Slow to start, and very memory-hungry.', bad: true,
    mem: 900, sent: 900, pipe: true },
  { narrator: '🔴 Problem: you held the entire file in memory before sending a single byte. Wasteful and risky.', bad: true,
    mem: 900, sent: 900, pipe: false },
]

// ✅ stream it in small chunks
const STREAM_STEPS = [
  { narrator: '🎯 Same goal: send the 900 MB video. This time we use a STREAM — handle the file in small pieces (chunks).',
    mem: 0, sent: 0, pipe: false, chunk: 0 },
  { narrator: '1️⃣ Read just the FIRST chunk (~64 KB) into a small Buffer. That tiny piece is all that’s in memory.',
    mem: CHUNK_MB, sent: 0, pipe: false, chunk: 1 },
  { narrator: '2️⃣ Send that chunk to the user immediately — they start receiving the video right away.', good: true,
    mem: CHUNK_MB, sent: 64, pipe: true, chunk: 1 },
  { narrator: '3️⃣ Read the next chunk, send it, repeat… Only ONE small chunk is ever in memory at a time. The old one is freed.',
    mem: CHUNK_MB, sent: 300, pipe: true, chunk: 2 },
  { narrator: '4️⃣ …chunk after chunk flows through until the whole file is sent. Memory stays tiny and CONSTANT the whole time.', good: true,
    mem: CHUNK_MB, sent: 720, pipe: true, chunk: 3 },
  { narrator: '🟢 Result: instant start, near-zero memory, handles files of ANY size. This is why streams power file transfers, video, HTTP, and big-data processing.', good: true,
    mem: CHUNK_MB, sent: 900, pipe: false, chunk: 4 },
]

function MemBar({ mb }) {
  const pct = Math.min(100, (mb / FILE_MB) * 100)
  const heavy = mb > 100
  return (
    <div className="mem-wrap">
      <div className="mem-label">Memory used: <b className={heavy ? 'bad' : 'ok'}>{mb < 1 ? Math.round(mb * 1000) + ' KB' : mb + ' MB'}</b></div>
      <div className="mem-track"><div className={'mem-fill' + (heavy ? ' heavy' : '')} style={{ width: Math.max(2, pct) + '%' }} /></div>
    </div>
  )
}

function FlowDiagram(s, mode) {
  const remaining = Math.max(0, FILE_MB - s.sent)
  return (
    <div className="stream-stage">
      <div className="stream-row">
        {/* source file */}
        <div className="stream-box file">
          📄 video.mp4
          <div className="stream-sub">{remaining} MB left</div>
          {mode === 'stream' && <div className="chunks-mini">{Array.from({ length: 6 }).map((_, i) => <span key={i} className={'cm' + (i < (s.chunk || 0) ? ' done' : '')} />)}</div>}
        </div>

        {/* pipe */}
        <div className="stream-pipe">
          {s.pipe && (
            <span className={'flow-chunk' + (mode === 'stream' ? ' small' : ' big')}>
              {mode === 'stream' ? '📦 64KB' : '📦 900MB'}
            </span>
          )}
          <div className="pipe-label">{mode === 'stream' ? '.pipe() — chunk by chunk' : 'send all at once'}</div>
        </div>

        {/* user */}
        <div className="stream-box user">
          🧑 User
          <div className="stream-sub">received {s.sent} MB</div>
        </div>
      </div>

      <MemBar mb={s.mem} />
    </div>
  )
}

export default function Streams() {
  const [mode, setMode] = useState('stream')
  const steps = mode === 'all' ? ALL_STEPS : STREAM_STEPS

  return (
    <div>
      <h1><span className="node">Streams &amp; Buffers</span> — handling data piece by piece</h1>
      <div className="sub">
        A <b>Buffer</b> is a chunk of raw binary data (bytes) held in memory. A <b>Stream</b> lets you process data
        in small <b>chunks as it flows</b>, instead of loading it all at once — so you can handle huge files with
        tiny memory.
      </div>

      {/* Buffer section */}
      <div className="panel" style={{ marginBottom: 18 }}>
        <h2>📦 What is a Buffer?</h2>
        <p className="buf-intro">
          Computers store everything as <b>bytes</b> (numbers 0–255). A Buffer is a fixed-size container holding those
          raw bytes. For example, the text <b>"Hello"</b> is really these 5 bytes in memory:
        </p>
        <div className="buf-row">
          {HELLO.map((b, i) => (
            <div key={i} className="buf-cell">
              <div className="buf-char">{b.ch}</div>
              <div className="buf-byte">{b.dec}</div>
              <div className="buf-hex">0x{b.hex}</div>
            </div>
          ))}
        </div>
        <div className="buf-legend"><span>letter</span><span>byte (0–255)</span><span>hex</span></div>
        <p className="buf-note">💡 A Buffer is just this raw byte data. Streams move data around in these Buffer chunks. Used for files, network packets, images — anything binary.</p>
      </div>

      {/* Stream section */}
      <h2 className="ref-title">🌊 What is a Stream? — all-at-once vs streaming</h2>
      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'all' ? ' active bad' : '')} onClick={() => setMode('all')}>
          ❌ Read all at once <span className="dim">(buffer the whole file)</span>
        </button>
        <button className={'mode-btn' + (mode === 'stream' ? ' active good' : '')} onClick={() => setMode('stream')}>
          ✅ Stream in chunks
        </button>
      </div>

      <Stepper key={mode} steps={steps}>{(s) => FlowDiagram(s, mode)}</Stepper>

      {/* stream types */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>🔧 The 4 types of streams</h2>
      <table className="cmp-table">
        <thead><tr><th>Type</th><th>What it does</th><th>Example</th></tr></thead>
        <tbody>
          <tr><td>📥 Readable</td><td>You read data OUT of it (a source)</td><td><code>fs.createReadStream()</code>, an HTTP request</td></tr>
          <tr><td>📤 Writable</td><td>You write data INTO it (a destination)</td><td><code>fs.createWriteStream()</code>, an HTTP response</td></tr>
          <tr><td>🔁 Duplex</td><td>Both read AND write (two-way)</td><td>a TCP socket</td></tr>
          <tr><td>🔄 Transform</td><td>Read, CHANGE the data, then write</td><td>zip/gzip, encryption</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE BIG WIN</span>
          <p>Streaming uses <b>constant, tiny memory</b> no matter how big the data is — because only one small chunk is in memory at a time. A 50 GB file streams fine on a server with 1 GB of RAM.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">.pipe() — the magic word</span>
          <p><code>readable.pipe(writable)</code> connects a source to a destination and automatically moves chunks across — handling speed differences (backpressure) for you. It’s how you stream a file to a response in one line.</p>
        </div>
      </div>

      <pre className="code big-code">
{`const fs = require('fs');

// ❌ ALL AT ONCE — loads the whole file into memory first
fs.readFile('video.mp4', (err, data) => {   // 'data' is a 900MB Buffer!
  res.end(data);
});

// ✅ STREAM — flows chunk by chunk, tiny constant memory
fs.createReadStream('video.mp4').pipe(res);  // that's it — source → destination`}
      </pre>
    </div>
  )
}
