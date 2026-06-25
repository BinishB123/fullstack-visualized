import { useState, useRef, useEffect, useMemo } from 'react'
import { CODE, buildSteps, clsFor } from '../steps.jsx'
import Reference from '../Reference.jsx'
import Faq from '../Faq.jsx'

const FAQ = [
  { q: 'What is process.nextTick()?',
    a: <p>A Node function that schedules a callback to run <b>as soon as the current operation finishes — before the event loop continues to anything else</b>. It’s the <b>highest-priority</b> way to defer work: it runs after the current code but before Promises, timers, I/O, and setImmediate.</p> },
  { q: 'When does the event loop check the nextTick queue?',
    a: <p>It is <b>not</b> a phase of its own. The nextTick queue is drained <b>after every single callback and between every phase</b>. At each of those points Node asks “is the nextTick queue empty?” — if not, it runs <b>ALL</b> of them immediately (then the Promise microtasks), and only then continues to the next callback / phase.</p> },
  { q: 'nextTick vs setImmediate — what’s the difference?',
    a: <p>Confusingly, the names are basically backwards. <code>process.nextTick</code> runs <b>before</b> the loop continues (very soon — NOT next iteration). <code>setImmediate</code> is the one that actually runs on a <b>later phase</b> of the loop (the “check” phase). So nextTick is much higher priority than setImmediate.</p> },
  { q: 'Why do microtasks (nextTick + Promises) run before macrotasks?',
    a: <p>By design, after every task Node fully empties the microtask queues before running the next macrotask (timer/I/O/setImmediate). This keeps related follow-up work (like a resolved Promise’s <code>.then</code>) running immediately, before the loop moves on. Order: <b>nextTick → Promises → then a phase callback</b>.</p> },
  { q: 'What’s the danger of process.nextTick?',
    a: <p>Because Node drains the <b>entire</b> nextTick queue before continuing, a nextTick that keeps scheduling more nextTicks <b>starves the event loop</b> — I/O and timers never run, and the app freezes. For most “run later” needs, prefer <code>queueMicrotask()</code> or <code>setImmediate()</code>.</p> },
]

function TimerDemo() {
  const [delay, setDelay] = useState(0)
  const early = delay <= 1
  const timerLabel = `timer — setTimeout(${delay}ms)`
  const order = [
    { t: '1: sync start', c: 't-sync' },
    { t: '2: sync end', c: 't-sync' },
    { t: 'nextTick', c: 't-nexttick' },
    { t: 'promise', c: 't-promise' },
    ...(early ? [{ t: timerLabel, c: 't-timeout', hi: true }] : []),
    { t: 'file read (I/O) — poll phase', c: 't-io' },
    { t: 'immediate — check phase', c: 't-immediate' },
    ...(early ? [] : [{ t: timerLabel + '  ⏳ not due until later', c: 't-timeout', hi: true }]),
  ]
  return (
    <div className="timer-demo">
      <div className="td-head">
        🎚️ Try it: change the <code>setTimeout</code> delay and watch where <b>timer</b> lands
      </div>
      <div className="td-slider">
        <span>setTimeout delay:</span>
        <input type="range" min="0" max="100" step="1" value={delay} onChange={(e) => setDelay(+e.target.value)} />
        <b className="td-val">{delay} ms</b>
      </div>
      <ol className="td-order">
        {order.map((o, i) => (
          <li key={i} className={o.hi ? 'td-hi' : ''}><span className={'task ' + o.c}>{o.t}</span></li>
        ))}
      </ol>
      <div className={'td-note ' + (early ? 'good' : 'warn')}>
        {early
          ? '✅ With a 0–1 ms delay, the timer is DUE the moment the loop reaches the timers phase (the first phase) → so it runs early, before the I/O and setImmediate callbacks.'
          : `⏳ With a ${delay} ms delay, the timer ISN’T due yet when the loop first reaches the timers phase, so it’s skipped. The poll (I/O) and check (setImmediate) phases run first — and the timer only fires on a later loop iteration once ${delay} ms has passed. So it ends up LAST.`}
      </div>
    </div>
  )
}

function Pill({ label }) {
  return <span className={'task ' + clsFor(label)}>{label}</span>
}

const POOL_SIZE = 4 // libuv default UV_THREADPOOL_SIZE

function subsystemOf(label) {
  if (/readfile|fs|crypto|dns|zlib|pbkdf2/i.test(label)) return 'pool'
  if (/timer/i.test(label)) return 'timers'
  return 'os'
}

function NodeApis({ api, on }) {
  const pool = api.filter((a) => subsystemOf(a) === 'pool')
  const timers = api.filter((a) => subsystemOf(a) === 'timers')
  const os = api.filter((a) => subsystemOf(a) === 'os')
  const slots = Array.from({ length: POOL_SIZE }, (_, i) => pool[i] || null)

  return (
    <div className={'region api-region' + (on ? ' on' : '')}>
      <div className="region-head">
        ⚙️ Node APIs <span className="libuv-tag">libuv</span>
        <span className="tag">does async work off the JS thread</span>
      </div>

      <div className="subsys">
        <div className="subsys-label">🧵 Thread Pool <span className="dim">— {POOL_SIZE} threads · fs · crypto · dns · zlib</span></div>
        <div className="pool">
          {slots.map((job, i) => (
            <div key={i} className={'thread' + (job ? ' busy' : '')}>
              <span className="thread-id">T{i + 1}</span>
              <span className="thread-job">{job ? job : 'free'}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="subsys">
        <div className="subsys-label">⏱ Timers heap <span className="dim">— counts down setTimeout/Interval</span></div>
        <div className="subsys-body">
          {timers.length === 0 ? <span className="empty">idle</span>
            : timers.map((t, i) => <div key={i} className="api-item">{t}</div>)}
        </div>
      </div>

      <div className="subsys">
        <div className="subsys-label">🌐 OS async I/O <span className="dim">— network/sockets (epoll/IOCP, no thread)</span></div>
        <div className="subsys-body">
          {os.length === 0 ? <span className="empty">idle</span>
            : os.map((t, i) => <div key={i} className="api-item">{t}</div>)}
        </div>
      </div>
    </div>
  )
}

function Lane({ title, items, hint }) {
  return (
    <div className="lane">
      <div className="lane-head">
        <span className="lane-title">{title}</span>
        {hint && <span className="lane-hint">{hint}</span>}
      </div>
      <div className="lane-items">
        {items.length === 0
          ? <span className="empty">empty</span>
          : items.map((t, i) => <Pill key={i} label={t} />)}
      </div>
    </div>
  )
}

export default function EventLoop() {
  const STEPS = useMemo(() => buildSteps(), [])
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1500)
  const timer = useRef(null)
  const s = STEPS[i]
  const on = (region) => s.active.includes(region)

  useEffect(() => {
    if (playing) {
      timer.current = setTimeout(() => {
        setI((p) => {
          if (p >= STEPS.length - 1) { setPlaying(false); return p }
          return p + 1
        })
      }, speed)
    }
    return () => clearTimeout(timer.current)
  }, [playing, i, speed, STEPS.length])

  const reset = () => { setPlaying(false); setI(0) }

  return (
    <div>
      <h1><span className="node">Node.js</span> Runtime — Call Stack &amp; Event Loop</h1>
      <div className="sub">
        Watch how functions run on the <b>call stack</b>, hand async work to <b>Node APIs</b>,
        land as callbacks in <b>queues</b>, and get pushed back onto the stack by the
        <b> event loop</b> — but only once the stack is empty.
      </div>

      <div className="controls">
        <button onClick={() => setI((p) => Math.max(0, p - 1))} disabled={i === 0}>◀ Back</button>
        {!playing
          ? <button className="primary" onClick={() => { if (i >= STEPS.length - 1) setI(0); setPlaying(true) }}>▶ Play</button>
          : <button className="primary" onClick={() => setPlaying(false)}>⏸ Pause</button>}
        <button onClick={() => setI((p) => Math.min(STEPS.length - 1, p + 1))} disabled={i >= STEPS.length - 1}>Step ▶</button>
        <button onClick={reset}>↺ Reset</button>
        <span style={{ fontSize: 13, color: '#8b949e' }}>Step {i + 1}/{STEPS.length}</span>
        <div className="speed">
          Speed
          <input type="range" min="500" max="2600" step="100" value={3100 - speed}
                 onChange={(e) => setSpeed(3100 - Number(e.target.value))} />
        </div>
      </div>

      <div className="narrator">{s.narrator}</div>

      <div className="layout">
        <div className="col">
          <div className="panel">
            <h2>The Code</h2>
            <pre className="code">
              {CODE.map((node, idx) => (
                <span key={idx} className={'ln' + (s.line === idx ? ' active' : '')}>{node}</span>
              ))}
            </pre>
          </div>
          <div className="panel">
            <h2>Console Output (final order)</h2>
            <div className="console">
              {s.console.length === 0
                ? <span className="prompt">$ node app.js</span>
                : s.console.map((l, idx) => <div key={idx} className="line">{idx + 1}. {l}</div>)}
            </div>
          </div>
        </div>

        <div className="col">
          <div className="runtime-top">
            <div className={'region stack-region' + (on('stack') ? ' on' : '')}>
              <div className="region-head">📚 Call Stack <span className="tag">runs your code (LIFO)</span></div>
              <div className="stack-body">
                {s.stack.length === 0
                  ? <span className="empty big">EMPTY → event loop may run now</span>
                  : s.stack.map((f, idx) => (
                      <div key={idx} className="frame" style={{ opacity: 0.55 + 0.45 * ((idx + 1) / s.stack.length) }}>{f}</div>
                    ))}
              </div>
            </div>

            <NodeApis api={s.api} on={on('api')} />
          </div>

          <div className={'loop-bar' + (on('loop') ? ' on' : '')}>
            🔄 EVENT LOOP
            <span className="loop-note">when stack is empty → drain microtasks → then run one phase callback</span>
          </div>

          <div className={'region queues micro-zone' + (on('micro') ? ' on' : '')}>
            <div className="region-head">
              <span className="qtype micro-badge">MICROTASKS</span>
              <span className="tag">drained <b>completely</b> after every single task, before any macrotask</span>
            </div>
            <Lane title="next-tick" hint="process.nextTick — highest" items={s.nextTick} />
            <Lane title="promises" hint=".then / async-await" items={s.micro} />
          </div>

          <div className={'region queues macro-zone' + (on('macro') ? ' on' : '')}>
            <div className="region-head">
              <span className="qtype macro-badge">MACROTASKS</span>
              <span className="tag">the loop runs <b>one</b> per phase per lap — grouped by phase</span>
            </div>
            <Lane title="🕐 timers" hint="setTimeout / setInterval" items={s.timers} />
            <Lane title="🍳 poll" hint="I/O callbacks (fs, net)" items={s.poll} />
            <Lane title="⚡ check" hint="setImmediate" items={s.check} />
          </div>

          <div className="defs">
            <div className="def">
              <span className="qtype micro-badge">MICROTASK</span>
              <p>A small, high-priority job: <code>process.nextTick</code>, resolved <code>Promise</code> callbacks, <code>queueMicrotask</code>. After <b>each</b> task the loop empties the <b>entire</b> microtask queue — so microtasks always beat macrotasks.</p>
            </div>
            <div className="def">
              <span className="qtype macro-badge">MACROTASK</span>
              <p>A bigger scheduled job: <code>setTimeout</code>, <code>setInterval</code>, <code>setImmediate</code>, I/O callbacks. The event loop runs them by phase, only <b>one phase's worth per lap</b> — and pauses to drain microtasks between each.</p>
            </div>
          </div>
        </div>
      </div>

      {/* nextTick callout */}
      <div className="nt-note">
        <h2 className="ref-title" style={{ marginTop: 26 }}>⭐ A note on <code>process.nextTick</code></h2>
        <div className="nt-grid">
          <div className="nt-card">
            <div className="nt-h">What it is</div>
            <p>The <b>highest-priority</b> way to defer a callback — it runs right after the current code finishes, before <b>everything</b> else (Promises, timers, I/O, setImmediate).</p>
          </div>
          <div className="nt-card">
            <div className="nt-h">When it’s checked</div>
            <p>NOT a phase. The nextTick queue is drained <b>after every callback and between every phase</b> — Node runs <b>all</b> of them before moving on.</p>
          </div>
          <div className="nt-card">
            <div className="nt-h">⚠️ Misleading name</div>
            <p>It does <b>not</b> run on the “next tick” of the loop — it runs <b>before</b> the loop continues. <code>setImmediate</code> is the one that runs on a later phase.</p>
          </div>
        </div>
        <pre className="code big-code">
{`console.log("sync");
setTimeout(() => console.log("timer"), 0);     // macrotask
Promise.resolve().then(() => console.log("promise"));   // microtask
process.nextTick(() => console.log("nextTick"));        // TOP priority

// Output:  sync  →  nextTick  →  promise  →  timer`}
        </pre>
      </div>

      <TimerDemo />

      <Faq items={FAQ} />

      <Reference />
    </div>
  )
}
