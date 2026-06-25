import { useState } from 'react'
import Stepper from '../Stepper.jsx'

/* ============ MODE 1: the update cycle ============ */
const CODE = [
  'function Counter() {',
  '  const [count, setCount] = useState(0);',
  '  return (',
  '    <button onClick={() => setCount(count + 1)}>',
  '      Count: {count}',
  '    </button>',
  '  );',
  '}',
]
const PIPELINE = ['Trigger', 'Render', 'Reconcile', 'Commit', 'Paint']

const STEPS = [
  { narrator: '🟢 Initial state. The Counter is mounted. React stores count = 0 inside the component’s FIBER node (not in a normal variable). The real DOM shows "Count: 0".',
    stage: -1, line: 1, hook: 0, queue: null, newV: null, diff: null, dom: 0 },
  { narrator: '1️⃣ The user clicks the button. The onClick handler runs and calls setCount(count + 1) → setCount(1).',
    stage: 0, line: 3, hook: 0, queue: null, newV: null, diff: null, dom: 0, evt: true },
  { narrator: '2️⃣ setState does NOT change a variable. It adds an update to this fiber’s UPDATE QUEUE and marks the component dirty — React schedules a re-render (and batches multiple setStates).',
    stage: 0, line: 3, hook: 0, queue: '{ action: 1 }', newV: null, diff: null, dom: 0 },
  { narrator: '3️⃣ RENDER PHASE. React calls Counter() again. useState reads the queued update and returns the NEW value, 1. The hook’s stored state becomes 1.',
    stage: 1, line: 1, hook: 1, queue: '{ action: 1 }', newV: null, diff: null, dom: 0 },
  { narrator: '4️⃣ The function returns new JSX → a new VIRTUAL DOM element: <button>Count: 1</button>. (A plain JS object describing the UI — nothing on screen yet.)',
    stage: 1, line: 4, hook: 1, queue: null, newV: 1, diff: null, dom: 0 },
  { narrator: '5️⃣ RECONCILIATION (diffing). React compares the NEW tree with the CURRENT one. Same type (button) → reuse the DOM node; only the text "0" → "1" changed. Nothing touched the real DOM yet (interruptible).',
    stage: 2, line: 4, hook: 1, queue: null, newV: 1, diff: 'text 0 → 1', dom: 0 },
  { narrator: '6️⃣ COMMIT PHASE. React applies ONLY the minimal change to the real DOM — patches the text node "0" → "1". The work-in-progress tree becomes current (double buffering). Fast & synchronous.',
    stage: 3, line: 4, hook: 1, queue: null, newV: 1, diff: 'text 0 → 1', dom: 1, commit: true },
  { narrator: '7️⃣ The browser repaints the changed pixels. The user now sees "Count: 1".',
    stage: 4, line: 5, hook: 1, queue: null, newV: 1, diff: null, dom: 1 },
  { narrator: '8️⃣ After paint, React runs useEffect callbacks & ref updates (passive effects). Cycle complete — React is idle until the next setState.',
    stage: 4, line: 1, hook: 1, queue: null, newV: 1, diff: null, dom: 1 },
]

function Tree({ label, value, faded, highlight }) {
  return (
    <div className={'rv-tree' + (faded ? ' faded' : '')}>
      <div className="rv-tree-label">{label}</div>
      <div className="rv-node">&lt;button&gt;</div>
      <div className="rv-edge">│</div>
      <div className={'rv-node text' + (highlight ? ' changed' : '')}>"Count: {value}"</div>
    </div>
  )
}

function UpdateDiagram(s) {
  return (
    <>
      <div className="rv-pipeline">
        {PIPELINE.map((p, i) => (
          <div key={p} className={'rv-stage' + (s.stage === i ? ' active' : '') + (s.stage > i ? ' done' : '')}>
            <span className="rv-stage-num">{i + 1}</span> {p}
            {i < PIPELINE.length - 1 && <span className="rv-stage-arrow">→</span>}
          </div>
        ))}
      </div>
      <div className="layout">
        <div className="col">
          <div className="panel">
            <h2>The Component</h2>
            <pre className="code">
              {CODE.map((ln, i) => <span key={i} className={'ln' + (s.line === i ? ' active' : '')}>{ln}</span>)}
            </pre>
          </div>
          <div className="panel">
            <h2>Real DOM (what’s actually on screen)</h2>
            <div className="rv-dom">
              <button className={'rv-real-btn' + (s.commit ? ' flash' : '')}>Count: {s.dom}</button>
              <div className="rv-dom-note">{s.commit ? '⚡ just patched: text node 0 → 1' : 'the live DOM node in the browser'}</div>
            </div>
          </div>
        </div>
        <div className="col">
          <div className={'panel rv-fiber' + (s.evt || s.queue ? ' on' : '')}>
            <h2>🧬 Where state lives — the Counter FIBER node</h2>
            <div className="rv-fiber-body">
              <div className="rv-field"><span className="rv-key">type:</span> Counter (the function)</div>
              <div className="rv-field"><span className="rv-key">memoizedState:</span> the hooks linked list ↓</div>
              <div className="rv-hooks">
                <div className={'rv-hook' + (s.hook === 1 ? ' updated' : '')}><b>hook[0]</b> useState → <span className="rv-val">{s.hook}</span></div>
                <span className="rv-hook-next">→ null</span>
              </div>
              <div className={'rv-field queue' + (s.queue ? ' active' : '')}>
                <span className="rv-key">updateQueue:</span> {s.queue ? <span className="rv-pending">{s.queue} ⏳ pending</span> : <span className="dim">empty</span>}
              </div>
              <div className="rv-field"><span className="rv-key">child / sibling / return:</span> <span className="dim">pointers to other fibers (the tree)</span></div>
            </div>
          </div>
          <div className={'panel' + (s.diff ? ' rv-diff-on' : '')}>
            <h2>Virtual DOM — diff (old vs new)</h2>
            <div className="rv-trees">
              <Tree label="CURRENT tree (old)" value={0} faded={s.newV != null} />
              <div className="rv-vs">{s.newV != null ? (s.diff ? '🔍 diff' : 'vs') : '…'}</div>
              {s.newV != null
                ? <Tree label="WORK-IN-PROGRESS (new)" value={s.newV} highlight={!!s.diff} />
                : <div className="rv-tree faded"><div className="rv-tree-label">new tree</div><div className="dim" style={{ padding: 20 }}>not built yet</div></div>}
            </div>
            {s.diff && <div className="rv-verdict">✅ same type → reuse node, only patch: <b>{s.diff}</b></div>}
          </div>
        </div>
      </div>
    </>
  )
}

/* ============ MODE 2: the diffing algorithm (list + keys) ============ */
// new list is [Z, A, B, C]; old was [A, B, C]. status per NEW position.
const NEW_LIST = ['🥝 Z', '🍎 A', '🍌 B', '🍒 C']
const OLD_LIST = ['🍎 A', '🍌 B', '🍒 C']

const UNKEYED = [
  { narrator: 'WITHOUT keys, React matches list items by their POSITION (index). Old list [A,B,C]; we insert Z at the front → new list [Z,A,B,C].',
    cmp: null, status: [null, null, null, null] },
  { narrator: 'Index 0: old "A" vs new "Z" → content differs → React mutates DOM node 0 from A to Z.', bad: true,
    cmp: 0, status: ['change', null, null, null] },
  { narrator: 'Index 1: old "B" vs new "A" → differs → mutate node 1 from B to A.', bad: true,
    cmp: 1, status: ['change', 'change', null, null] },
  { narrator: 'Index 2: old "C" vs new "B" → differs → mutate node 2 from C to B.', bad: true,
    cmp: 2, status: ['change', 'change', 'change', null] },
  { narrator: 'Index 3: nothing vs new "C" → create a brand-new node C.',
    cmp: 3, status: ['change', 'change', 'change', 'create'] },
  { narrator: '❌ Result: 3 nodes mutated + 1 created — React rewrote EVERY item just to add one! Slow, and any per-row state (an input’s text, focus) ends up on the wrong item.', bad: true,
    cmp: null, status: ['change', 'change', 'change', 'create'] },
]

const KEYED = [
  { narrator: 'WITH keys (key={fruit.id}), React matches items by their KEY, not position. Old keys: a,b,c. New keys: z,a,b,c.',
    cmp: null, status: [null, null, null, null] },
  { narrator: 'React finds each old key in the new list: "a" ✓, "b" ✓, "c" ✓ → all three still exist → REUSE their DOM nodes unchanged (and their state).', good: true,
    cmp: null, status: [null, 'reuse', 'reuse', 'reuse'] },
  { narrator: 'New key "z" has no match in the old list → create ONE new node and insert it at the front.', good: true,
    cmp: null, status: ['create', 'reuse', 'reuse', 'reuse'] },
  { narrator: '✅ Result: 1 insert, 0 updates. React reused A, B, C exactly — preserving their DOM nodes and state. THIS is why every list needs stable, unique keys.', good: true,
    cmp: null, status: ['create', 'reuse', 'reuse', 'reuse'] },
]

function chipCls(st) {
  if (st === 'change') return ' change'
  if (st === 'create') return ' create'
  if (st === 'reuse') return ' reuse'
  return ''
}
function statusLabel(st) {
  if (st === 'change') return '✏️ mutated'
  if (st === 'create') return '➕ created'
  if (st === 'reuse') return '✓ reused'
  return ''
}

function DiffDiagram(s, withKeys) {
  return (
    <div className="rv-list-stage">
      <div className="rv-list-row">
        <div className="rv-list-label">OLD list {withKeys ? '(keys a,b,c)' : '(by index)'}</div>
        <div className="rv-chips">
          {OLD_LIST.map((it, i) => (
            <div key={i} className={'rv-chip old' + (s.cmp === i ? ' comparing' : '')}>
              {it}{!withKeys && <span className="rv-idx">#{i}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="rv-list-arrow">▼ insert 🥝 Z at the front ▼</div>

      <div className="rv-list-row">
        <div className="rv-list-label">NEW list {withKeys ? '(keys z,a,b,c)' : '(by index)'}</div>
        <div className="rv-chips">
          {NEW_LIST.map((it, i) => (
            <div key={i} className={'rv-chip new' + chipCls(s.status[i]) + (s.cmp === i ? ' comparing' : '')}>
              {it}{!withKeys && <span className="rv-idx">#{i}</span>}
              {s.status[i] && <span className="rv-status">{statusLabel(s.status[i])}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="rv-tally">
        {(() => {
          const c = s.status.filter((x) => x === 'change').length
          const cr = s.status.filter((x) => x === 'create').length
          const r = s.status.filter((x) => x === 'reuse').length
          return <>DOM operations so far → <b className="bad">{c} mutated</b> · <b className="warn">{cr} created</b> · <b className="ok">{r} reused</b></>
        })()}
      </div>
    </div>
  )
}

/* ============ MODE 3: how it touches the real DOM ============ */
const DOM_CODE = [
  'function ProfileCard() {',
  '  const [likes, setLikes] = useState(0);',
  '  return (',
  '    <div className="card">',
  '      <h2>Profile</h2>',
  '      <img src="avatar.png" />',
  '      <p>Status: online</p>',
  '      <button onClick={() => setLikes(likes + 1)}>',
  '        ❤️ {likes} likes',
  '      </button>',
  '    </div>',
  '  );',
  '}',
]

function DomMode() {
  const [likes, setLikes] = useState(0)
  const [flash, setFlash] = useState(false)
  const [clicks, setClicks] = useState(0)
  const onLike = () => {
    setLikes((l) => l + 1)
    setClicks((c) => c + 1)
    setFlash(true)
    setTimeout(() => setFlash(false), 900)
  }

  // a DOM node row: shows tag + whether React touched it
  const Node = ({ depth, tag, text, changed }) => (
    <div className="dom-node" style={{ marginLeft: depth * 22 }}>
      <span className={'dom-tag' + (changed ? ' changed' : '')}>{tag}</span>
      {text && <span className={'dom-text' + (changed ? ' changed' : '')}>{text}</span>}
      <span className={'dom-badge ' + (changed ? 'upd' : 'keep')}>
        {changed ? '✏️ updated' : '✓ untouched'}
      </span>
    </div>
  )

  return (
    <>
      <div className="info-bar good">
        👉 Click the <b>❤️ Like</b> button below and watch: React updates <b>only the one text node</b> that changed —
        every other DOM node stays exactly the same (not recreated).
      </div>

      <div className="layout">
        {/* LEFT: code + live preview */}
        <div className="col">
          <div className="panel">
            <h2>The Component</h2>
            <pre className="code">
              {DOM_CODE.map((ln, i) => (
                <span key={i} className={'ln' + (i === 8 ? ' active' : '')}>{ln}</span>
              ))}
            </pre>
            <div className="dom-hint">Only line 9 — <code>❤️ {'{likes}'} likes</code> — depends on state, so it’s the only thing that can change.</div>
          </div>

          <div className="panel">
            <h2>Live preview (the real rendered card)</h2>
            <div className="profile-card">
              <h3>Profile</h3>
              <div className="avatar">🧑‍💻</div>
              <p className="status">Status: <span className="online">online</span></p>
              <button className={'like-btn' + (flash ? ' flash' : '')} onClick={onLike}>❤️ {likes} likes</button>
            </div>
            <div className="dom-hint">clicked {clicks} time{clicks === 1 ? '' : 's'}</div>
          </div>
        </div>

        {/* RIGHT: the real DOM tree */}
        <div className="col">
          <div className="panel">
            <h2>🖥️ The real DOM tree — what React touches</h2>
            <div className="dom-tree">
              <Node depth={0} tag="<div class='card'>" />
              <Node depth={1} tag="<h2>" text='"Profile"' />
              <Node depth={1} tag="<img>" />
              <Node depth={1} tag="<p>" text='"Status: online"' />
              <Node depth={1} tag="<button>" />
              <Node depth={2} tag="#text" text={`"❤️ ${likes} likes"`} changed={flash} />
            </div>
            <div className={'dom-tally' + (flash ? ' on' : '')}>
              On each click → React updates <b className="ok">1</b> text node ·
              leaves <b className="keep">5</b> elements untouched.
            </div>
          </div>

          <div className="panel">
            <h2>Why only one node?</h2>
            <ol className="dom-steps">
              <li><b>Render:</b> React re-runs <code>ProfileCard()</code> → builds a new virtual tree where only <code>❤️ {likes} likes</code> differs.</li>
              <li><b>Reconcile (diff):</b> compares new vs old — <code>&lt;div&gt;</code>, <code>&lt;h2&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;button&gt;</code> are all the <b>same type</b> → reused. Only the <code>#text</code> inside the button changed.</li>
              <li><b>Commit:</b> React patches <b>just that one text node</b> in the real DOM. It never re-creates the card, image, or button. That surgical update is why React is fast.</li>
            </ol>
          </div>
        </div>
      </div>
    </>
  )
}

/* ============ page ============ */
export default function ReactInternals() {
  const [mode, setMode] = useState('dom')
  const [withKeys, setWithKeys] = useState(true)

  return (
    <div>
      <h1><span className="node">React Internals</span> — render, reconcile &amp; the diff algorithm</h1>
      <div className="sub">
        How React updates the screen: <b>setState</b> queues work on a <b>Fiber</b>, React <b>re-renders</b> to a new
        virtual DOM, then the <b>diffing algorithm (reconciliation)</b> finds the minimal change to commit.
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'dom' ? ' active good' : '')} onClick={() => setMode('dom')}>
          🖥️ DOM Updates
        </button>
        <button className={'mode-btn' + (mode === 'update' ? ' active good' : '')} onClick={() => setMode('update')}>
          🔄 The Update Cycle
        </button>
        <button className={'mode-btn' + (mode === 'diff' ? ' active good' : '')} onClick={() => setMode('diff')}>
          🌳 The Diffing Algorithm
        </button>
      </div>

      {mode === 'dom' && <DomMode />}

      {mode === 'update' && <Stepper steps={STEPS}>{(s) => UpdateDiagram(s)}</Stepper>}

      {mode === 'diff' && (
        <>
          {/* the 3 rules */}
          <div className="ref-grid" style={{ marginBottom: 16 }}>
            <div className="ref-card" style={{ borderTopColor: '#f85149' }}>
              <h3>① Different type → replace</h3>
              <p><code>&lt;div&gt;</code> became <code>&lt;span&gt;</code>, or <code>&lt;Counter&gt;</code> became <code>&lt;Clock&gt;</code>? React <b>throws away the whole subtree</b> and builds it fresh. State inside is lost.</p>
            </div>
            <div className="ref-card" style={{ borderTopColor: '#3fb950' }}>
              <h3>② Same type → patch</h3>
              <p>Same element type? React <b>keeps the DOM node</b> and only updates the changed <b>attributes/props/text</b> (e.g. <code>className</code> a→b). Cheap.</p>
            </div>
            <div className="ref-card" style={{ borderTopColor: '#388bfd' }}>
              <h3>③ Lists → match by key</h3>
              <p>For children in an array, React matches old &amp; new by their <code>key</code>. Stable keys let it <b>move/reuse</b> items instead of rebuilding. No key → it falls back to index (often wrong).</p>
            </div>
          </div>

          <div className="rv-keys-toggle">
            <span>List diff demo — same change, two ways:</span>
            <button className={'mode-btn small' + (!withKeys ? ' active bad' : '')} onClick={() => setWithKeys(false)}>❌ Without keys (by index)</button>
            <button className={'mode-btn small' + (withKeys ? ' active good' : '')} onClick={() => setWithKeys(true)}>✅ With keys</button>
          </div>

          <Stepper key={withKeys ? 'k' : 'i'} steps={withKeys ? KEYED : UNKEYED}>
            {(s) => DiffDiagram(s, withKeys)}
          </Stepper>

          <div className="defs" style={{ marginTop: 16 }}>
            <div className="def">
              <span className="qtype micro-badge">WHY O(n) NOT O(n³)</span>
              <p>A perfect tree-diff is O(n³) — far too slow. React uses <b>heuristics</b> (the 3 rules) to diff in <b>O(n)</b>: it only compares nodes at the <b>same level</b>, never tries to match across different parents, and trusts your <b>keys</b> to identify moved items.</p>
            </div>
            <div className="def">
              <span className="qtype macro-badge">THE KEY TAKEAWAY</span>
              <p>Use a <b>stable, unique</b> key (a DB id) — <b>never the array index</b> for lists that reorder/insert, and never <code>Math.random()</code>. Index keys cause exactly the "everything mutated" bug shown above, plus state landing on the wrong row.</p>
            </div>
          </div>
        </>
      )}

      {/* shared detailed reference */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>📖 The details, explained</h2>
      <div className="ref-grid">
        <div className="ref-card" style={{ borderTopColor: '#61dafb' }}>
          <h3>🧬 Where is state stored?</h3>
          <p><b>Not</b> in your variable — that’s recreated every render. React keeps it in the component’s <b>Fiber node</b>, in a <b>linked list of hooks</b> (<code>memoizedState</code>). That’s why <b>hook order must be stable</b> (no hooks in conditions).</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#a371f7' }}>
          <h3>⚛️ What is a Fiber?</h3>
          <p>A plain JS object — <b>one per component instance</b> — holding type, props, hook state, and pointers (<code>child</code>, <code>sibling</code>, <code>return</code>) linking it into a tree. Fiber is also the engine that runs work as <b>interruptible units</b>.</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#3fb950' }}>
          <h3>🔁 setState is async-ish</h3>
          <p>It doesn’t mutate immediately — it <b>enqueues</b> an update and <b>schedules</b> a render. React <b>batches</b> setStates in the same event into one render, so reading state right after shows the <i>old</i> value.</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#f0883e' }}>
          <h3>🌳 Reconciliation</h3>
          <p>The diff: <b>different type → replace</b>, <b>same type → patch</b>, <b>lists → match by key</b>. Produces the minimal change list, never re-touching unchanged nodes.</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#388bfd' }}>
          <h3>⏸️ Two phases</h3>
          <p><b>Render</b> (build &amp; diff the WIP tree) is <b>interruptible</b>, no side effects. <b>Commit</b> (apply to DOM, run effects) is <b>synchronous</b> and fast.</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#db61a2' }}>
          <h3>🔀 Double buffering</h3>
          <p>Two trees: <b>current</b> (on screen) and <b>work-in-progress</b> (off-screen). React mutates the WIP, then <b>swaps</b> in one commit — so an interrupted render is safely discarded.</p>
        </div>
      </div>
    </div>
  )
}
