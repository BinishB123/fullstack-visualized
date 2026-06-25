import { useState } from 'react'
import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

/* ===== Mode 1: scope chain (lexical environments) ===== */
const SCOPE_CODE = [
  'const app = "MyApp";        // global scope',
  'function outer() {',
  '  const user = "Alex";      // outer scope',
  '  function inner() {',
  '    const action = "login"; // inner scope',
  '    console.log(user, app); // ← look these up',
  '  }',
  '  inner();',
  '}',
  'outer();',
]

const SCOPE_STEPS = [
  { line: null, look: null, checking: null, found: null,
    narrator: 'Three nested functions = three nested "lexical environments", each holding its own variables and a LINK to its parent. Global → outer → inner. This nesting is fixed by WHERE the code is written (lexical = location-based).' },
  { line: 5, look: 'user', checking: 'inner', found: null,
    narrator: 'inner() runs and needs `user`. It first checks its OWN environment — which has `action`, but not `user`. Miss.' },
  { line: 5, look: 'user', checking: 'outer', found: 'outer',
    narrator: 'Not found → it follows the parent link to OUTER’s environment. Found! user = "Alex" ✅. This walk up the parent links is the SCOPE CHAIN.' },
  { line: 5, look: 'app', checking: 'inner', found: null,
    narrator: 'Now it needs `app`. Check inner’s own environment — not there. Miss.' },
  { line: 5, look: 'app', checking: 'outer', found: null,
    narrator: 'Follow the parent link to outer — `app` isn’t there either. Miss. Keep walking up…' },
  { line: 5, look: 'app', checking: 'global', found: 'global',
    narrator: 'Follow the link again to the GLOBAL environment. Found! app = "MyApp" ✅.' },
  { line: null, look: null, checking: null, found: null, good: true,
    narrator: '✅ That’s lexical scope: lookups always go INNER → OUTER → GLOBAL, following parent links — never the other way. An inner scope sees outer variables, but outer can’t see inner ones.' },
]

const ENVS = [
  { key: 'global', label: 'Global environment', vars: ['app: "MyApp"'] },
  { key: 'outer', label: 'outer() environment', vars: ['user: "Alex"'] },
  { key: 'inner', label: 'inner() environment', vars: ['action: "login"'] },
]

function ScopeDiagram(s) {
  // render nested boxes global > outer > inner
  const renderEnv = (i) => {
    const env = ENVS[i]
    const checking = s.checking === env.key
    const found = s.found === env.key
    return (
      <div className={'sc-env' + (checking ? ' checking' : '') + (found ? ' found' : '')}>
        <div className="sc-env-label">{env.label}{i < ENVS.length - 1 && <span className="sc-parent"> ↑ parent link</span>}</div>
        <div className="sc-vars">
          {env.vars.map((v) => {
            const isTarget = s.look && v.startsWith(s.look + ':')
            return <span key={v} className={'sc-var' + (found && isTarget ? ' hit' : '')}>{v}</span>
          })}
        </div>
        {checking && <div className="sc-check">{found ? `🔎 found "${s.look}" here ✅` : `🔎 looking for "${s.look}"… not here, go to parent`}</div>}
        {i < ENVS.length - 1 && <div className="sc-nest">{renderEnv(i + 1)}</div>}
      </div>
    )
  }
  return (
    <div className="layout">
      <div className="col">
        <div className="panel">
          <h2>The Code</h2>
          <pre className="code">
            {SCOPE_CODE.map((ln, i) => <span key={i} className={'ln' + (s.line === i ? ' active' : '')}>{ln}</span>)}
          </pre>
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <h2>Lexical environments (the scope chain)</h2>
          {renderEnv(0)}
          {s.look && <div className="sc-hint">Looking up <b>{s.look}</b> — the engine walks inner → outer → global until it finds it.</div>}
        </div>
      </div>
    </div>
  )
}

/* ===== Mode 2: closure ===== */
const CLOSURE_CODE = [
  'function makeCounter() {',
  '  let count = 0;',
  '  return function () {',
  '    count++;',
  '    return count;',
  '  };',
  '}',
  'const counter = makeCounter();',
  'counter(); // 1',
  'counter(); // 2',
]

const CLOSURE_STEPS = [
  { line: 7, count: 0, frame: true, kept: false, calls: 0,
    narrator: '`makeCounter()` is called → a frame is created on the call stack with its variable `count = 0` inside its lexical environment.' },
  { line: 2, count: 0, frame: true, kept: false, calls: 0,
    narrator: 'It returns the inner function. ⚠️ That inner function REFERENCES `count` — so it’s bundled together with makeCounter’s environment. This bundle is a CLOSURE.' },
  { line: 7, count: 0, frame: false, kept: true, calls: 0,
    narrator: 'makeCounter() finishes → normally its frame pops and `count` would be destroyed. BUT the returned function still points to `count`, so it SURVIVES — kept alive in the heap by the closure. (Same "still referenced → not garbage collected" idea from the GC tab.)' },
  { line: 8, count: 1, frame: false, kept: true, calls: 1,
    narrator: '`counter()` runs the inner function: count++ → 1. It’s reading and updating the SAME remembered `count`.' },
  { line: 9, count: 2, frame: false, kept: true, calls: 2,
    narrator: '`counter()` again: count++ → 2. The value is REMEMBERED between calls — because the closure kept its environment alive. A plain variable would have reset.' },
  { line: null, count: 2, frame: false, kept: true, calls: 2, good: true,
    narrator: '✅ A closure = a function + the lexical environment it was created in, kept alive. It’s how JS does private, persistent state (like this counter) and "private variables".' },
]

function ClosureDiagram(s) {
  return (
    <div className="layout">
      <div className="col">
        <div className="panel">
          <h2>The Code</h2>
          <pre className="code">
            {CLOSURE_CODE.map((ln, i) => <span key={i} className={'ln' + (s.line === i ? ' active' : '')}>{ln}</span>)}
          </pre>
        </div>
        <div className="panel">
          <h2>Output</h2>
          <div className="console">
            {s.calls === 0 ? <span className="prompt">$ node app.js</span>
              : Array.from({ length: s.calls }).map((_, i) => <div key={i} className="line">counter() → {i + 1}</div>)}
          </div>
        </div>
      </div>
      <div className="col">
        <div className="panel">
          <h2>📚 Call Stack</h2>
          <div className="cl-stack">
            {s.frame
              ? <div className="cl-frame">makeCounter() &nbsp;<span className="dim">running</span></div>
              : <div className="empty big" style={{ minHeight: 50 }}>makeCounter() has returned — its frame is gone</div>}
          </div>
        </div>
        <div className="panel">
          <h2>🔒 The Closure (kept in the heap)</h2>
          {s.kept || s.frame ? (
            <div className="cl-closure">
              <div className="cl-fn">📦 inner function <span className="dim">(returned as `counter`)</span></div>
              <div className="cl-arrow">↓ remembers ↓</div>
              <div className={'cl-env' + (s.kept && !s.frame ? ' alive' : '')}>
                <div className="cl-env-label">makeCounter’s environment</div>
                <div className="cl-count">count: <b>{s.count}</b></div>
                {s.kept && !s.frame && <div className="cl-note">✅ kept alive because the closure points to it</div>}
              </div>
            </div>
          ) : <span className="empty">—</span>}
        </div>
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What is lexical scope?',
    a: <p>Where a variable is accessible is decided by <b>WHERE you write the code</b>, not where it’s called from. An inner function can read variables of the functions it’s written inside. "Lexical" = based on the code’s text/location.</p> },
  { q: 'What is a lexical environment / scope chain?',
    a: <p>A <b>lexical environment</b> is the internal container holding a scope’s variables <i>plus a link to its parent</i>. These links form the <b>scope chain</b>: to find a variable, the engine checks the current environment, then its parent, then its parent… up to global.</p> },
  { q: 'What is a closure?',
    a: <p>A function bundled with the lexical environment it was created in — so it <b>remembers</b> those variables even after the outer function has returned. That’s why the counter keeps its value between calls.</p> },
  { q: 'Why doesn’t `count` get garbage collected?',
    a: <p>Because the returned function still <b>references</b> it. The GC only frees things nothing points to (see the GC tab). The closure is the thing pointing to `count`, so it stays alive in the heap.</p> },
  { q: 'What are closures used for?',
    a: <p><b>Private variables / encapsulation</b> (data only reachable through returned functions), <b>persistent state</b> (counters, memoization caches), <b>function factories</b>, and <b>callbacks</b> that remember context. They’re everywhere in JS.</p> },
]

export default function ScopeClosures() {
  const [mode, setMode] = useState('scope')
  return (
    <div>
      <h1><span className="node">Scope &amp; Closures</span> — how functions find &amp; remember variables</h1>
      <div className="sub">
        Two linked ideas: <b>lexical scope</b> (which variables a function can see, based on where it’s written) and
        <b> closures</b> (how a function remembers those variables even after the outer function is gone).
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'scope' ? ' active good' : '')} onClick={() => setMode('scope')}>🔗 Scope Chain</button>
        <button className={'mode-btn' + (mode === 'closure' ? ' active good' : '')} onClick={() => setMode('closure')}>🔒 Closure</button>
      </div>

      {mode === 'scope'
        ? <Stepper key="scope" steps={SCOPE_STEPS}>{(s) => ScopeDiagram(s)}</Stepper>
        : <Stepper key="closure" steps={CLOSURE_STEPS}>{(s) => ClosureDiagram(s)}</Stepper>}

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">LEXICAL SCOPE</span>
          <p>Access is decided by <b>where code is written</b>. Lookups walk <b>inner → outer → global</b> along the scope chain. Inner sees outer; outer can’t see inner.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">CLOSURE</span>
          <p>A function + the environment it was created in, <b>kept alive</b> after the outer function returns — so its variables persist. The basis of private state in JS.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
