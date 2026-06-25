import { useRef, useState, useLayoutEffect, useEffect } from 'react'
import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const FAQ = [
  { q: 'Why are there TWO regions (stack and heap)?',
    a: <p>Because data comes in two flavors. <b>Short-lived, fixed-size</b> data (function locals) suits a fast, auto-cleaning <b>stack</b> (allocate = move a pointer, freed automatically on return). <b>Long-lived, any-size, shareable</b> data (objects you return or share) needs a flexible <b>heap</b>, freed by the Garbage Collector. One region can’t be both fast-and-simple <i>and</i> flexible-and-long-lived — so JS uses both.</p> },
  { q: 'Where is a variable INSIDE a function stored?',
    a: <p>In that function’s <b>frame on the call stack</b>. If it’s a primitive (<code>let x = 5</code>), the value sits right in the frame. If it’s an object/array (<code>let o = {'{}'}</code>), the object goes to the <b>heap</b> and the frame holds a <b>pointer</b> to it. When the function returns, the frame (and its primitives) is thrown away.</p> },
  { q: 'Do the stack and heap live “inside the call stack”?',
    a: <p>No. The <b>stack IS the call stack</b> — same thing. The <b>heap is a separate region</b> of the same RAM, <i>not</i> inside the call stack. The call stack just holds <b>pointers</b> that point out to objects in the heap.</p> },
  { q: 'What’s the difference between copying a primitive vs an object?',
    a: <p>Copying a <b>primitive</b> (<code>let b = a</code>) copies the <b>value</b> → <code>b</code> is fully independent. Copying an <b>object</b> (<code>let b = a</code>) copies only the <b>reference</b> → both names point to the <b>same</b> heap object, so changing one is visible through the other. To truly copy, clone it (<code>{'{...a}'}</code> or <code>structuredClone(a)</code>).</p> },
  { q: 'What is garbage collection?',
    a: <p>The engine automatically finding heap objects that <b>nothing points to anymore</b> and freeing their memory. When a function returns and its frame (holding the only pointer) is gone, the object it created becomes unreachable → the Garbage Collector reclaims it. You never free memory by hand in JS.</p> },
  { q: 'Are functions stored on the stack or the heap?',
    a: <p>The <b>function itself</b> (its code/definition) is an object, so it lives in the <b>heap</b> — defined once. But the variables <b>inside</b> it are created fresh in a new <b>stack frame</b> every time the function is called, and destroyed when it returns.</p> },
]

const CODE = [
  'let age = 25;',
  'let name = "Alex";',
  'let nums = [1, 2, 3];',
  'let user = { id: 1 };',
  'function greet() {}',
  'let age2 = age;',
  'let user2 = user;',
  'user2.id = 99;',
]

// stack entries: {name, kind:'prim'|'ref', value, ref}
// heap entries: {id, label, content, flash}
const STEPS = [
  { narrator: 'JavaScript keeps your data in TWO places. 📚 The STACK holds simple values & references (small, fast, ordered). 🗄️ The HEAP holds objects, arrays & functions (bigger, flexible). Let’s see where each line’s data goes.',
    line: null, stack: [], heap: [] },

  { narrator: '`let age = 25` — a number is a PRIMITIVE (a simple value). Primitives are stored DIRECTLY on the stack: the variable box literally holds 25.',
    line: 0, stack: [{ name: 'age', kind: 'prim', value: '25' }], heap: [] },

  { narrator: '`let name = "Alex"` — a string is also a primitive → stored right on the stack.',
    line: 1, stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }], heap: [] },

  { narrator: '`let nums = [1,2,3]` — arrays are OBJECTS. The actual array lives in the HEAP. The stack variable `nums` only holds a REFERENCE (an address) pointing to it.',
    line: 2,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }], hi: 1 },

  { narrator: '`let user = { id: 1 }` — objects also live in the HEAP. `user` holds a reference to heap object #2.',
    line: 3,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }, { name: 'user', kind: 'ref', ref: 2 }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }, { id: 2, label: 'Object', content: '{ id: 1 }' }], hi: 2 },

  { narrator: '`function greet() {}` — surprise: FUNCTIONS are objects too! Stored in the heap; `greet` holds a reference.',
    line: 4,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }, { name: 'user', kind: 'ref', ref: 2 }, { name: 'greet', kind: 'ref', ref: 3 }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }, { id: 2, label: 'Object', content: '{ id: 1 }' }, { id: 3, label: 'Function', content: 'greet() {}' }], hi: 3 },

  { narrator: '`let age2 = age` — copying a PRIMITIVE copies the VALUE. `age2` gets its OWN 25 on the stack. Change one and the other is unaffected — they’re independent.', good: true,
    line: 5,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }, { name: 'user', kind: 'ref', ref: 2 }, { name: 'greet', kind: 'ref', ref: 3 }, { name: 'age2', kind: 'prim', value: '25' }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }, { id: 2, label: 'Object', content: '{ id: 1 }' }, { id: 3, label: 'Function', content: 'greet() {}' }] },

  { narrator: '`let user2 = user` — copying an OBJECT copies only the REFERENCE, not the object. `user2` points to the SAME heap object #2 as `user`. No new object is made!', warn: true,
    line: 6,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }, { name: 'user', kind: 'ref', ref: 2 }, { name: 'greet', kind: 'ref', ref: 3 }, { name: 'age2', kind: 'prim', value: '25' }, { name: 'user2', kind: 'ref', ref: 2 }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }, { id: 2, label: 'Object', content: '{ id: 1 }' }, { id: 3, label: 'Function', content: 'greet() {}' }], hi: 2 },

  { narrator: '`user2.id = 99` — since `user2` and `user` point to the SAME object, changing it through one changes it for BOTH. Now user.id is 99 too! ⚠️ This is the famous "reference" gotcha.', warn: true,
    line: 7,
    stack: [{ name: 'age', kind: 'prim', value: '25' }, { name: 'name', kind: 'prim', value: '"Alex"' }, { name: 'nums', kind: 'ref', ref: 1 }, { name: 'user', kind: 'ref', ref: 2 }, { name: 'greet', kind: 'ref', ref: 3 }, { name: 'age2', kind: 'prim', value: '25' }, { name: 'user2', kind: 'ref', ref: 2 }],
    heap: [{ id: 1, label: 'Array', content: '[1, 2, 3]' }, { id: 2, label: 'Object', content: '{ id: 99 }', flash: true }, { id: 3, label: 'Function', content: 'greet() {}' }], hi: 2 },
]

const refColor = (id) => ['#388bfd', '#a371f7', '#f0883e', '#db61a2'][(id - 1) % 4]

/* ===== example 2: variables INSIDE a function (frames push & pop) ===== */
const CODE_FN = [
  'function greet() {',
  '  let msg = "hi";',
  '  let box = { msg };',
  '  return msg;',
  '}',
  '',
  'greet();',
  'greet();   // called again',
]

const G = 'Global scope'
const F = 'greet() frame'

const fnObj = { id: 1, label: 'Function', content: 'greet() {…}' }

const FN_STEPS = [
  { narrator: 'First, `function greet` is DEFINED. The function itself is an OBJECT, so it lives in the HEAP. The name `greet` points to it. ⚠️ Notice: the variables INSIDE greet don’t exist yet — they’re created only when greet is actually CALLED.',
    line: 0, stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }], heap: [fnObj], hi: 1 },

  { narrator: '`greet()` is called → a NEW frame is pushed on top of the stack. Inside, `let msg = "hi"` runs — THIS is a variable inside greet. It’s a primitive, so it’s stored right INSIDE greet’s frame on the stack.',
    line: 1,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }, { frame: F, name: 'msg', kind: 'prim', value: '"hi"' }],
    heap: [fnObj] },

  { narrator: '`let box = { msg }` — that’s an OBJECT, so it goes in the HEAP (#2). The local variable `box` (inside the frame) just holds a POINTER to it.',
    line: 2,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }, { frame: F, name: 'msg', kind: 'prim', value: '"hi"' }, { frame: F, name: 'box', kind: 'ref', ref: 2 }],
    heap: [fnObj, { id: 2, label: 'Object', content: '{ msg:"hi" }' }], hi: 2 },

  { narrator: '`return msg` — returns a copy of the primitive "hi" to the caller.',
    line: 3,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }, { frame: F, name: 'msg', kind: 'prim', value: '"hi"' }, { frame: F, name: 'box', kind: 'ref', ref: 2 }],
    heap: [fnObj, { id: 2, label: 'Object', content: '{ msg:"hi" }' }], hi: 2 },

  { narrator: 'greet() finishes → its FRAME IS POPPED. `msg` and `box` are GONE — variables inside a function only live WHILE it runs. The function object #1 stays (greet still points to it). Object #2 now has nothing pointing to it → 🗑️ the Garbage Collector will free it.', warn: true,
    line: 6,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }],
    heap: [fnObj, { id: 2, label: 'Object', content: '{ msg:"hi" }', orphan: true }], hi: 1 },

  { narrator: 'Call `greet()` AGAIN → a brand-new frame with its OWN fresh `msg` and `box`. Each call gets a separate set of variables — they never carry over from the last call. (The old orphaned object #2 has been garbage-collected.)', good: true,
    line: 7,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }, { frame: F, name: 'msg', kind: 'prim', value: '"hi"' }, { frame: F, name: 'box', kind: 'ref', ref: 3 }],
    heap: [fnObj, { id: 3, label: 'Object', content: '{ msg:"hi" }' }], hi: 3 },

  { narrator: '✅ Recap: the FUNCTION itself lives in the heap (defined once). The variables INSIDE it are created fresh in a new stack frame every time it’s called, and destroyed when it returns. They never persist between calls.', good: true,
    line: null,
    stack: [{ frame: G, name: 'greet', kind: 'ref', ref: 1 }],
    heap: [fnObj], hi: 1 },
]

function MemDiagram({ step: s, code = CODE }) {
  const wrapRef = useRef(null)
  const stackEls = useRef({})
  const heapEls = useRef({})
  const [lines, setLines] = useState([])

  const compute = () => {
    const wrap = wrapRef.current
    if (!wrap) return
    const base = wrap.getBoundingClientRect()
    const next = []
    s.stack.forEach((v, i) => {
      if (v.kind !== 'ref') return
      const a = stackEls.current['s' + i]
      const b = heapEls.current['h' + v.ref]
      if (!a || !b) return
      const ra = a.getBoundingClientRect()
      const rb = b.getBoundingClientRect()
      next.push({
        x1: ra.right - base.left, y1: ra.top - base.top + ra.height / 2,
        x2: rb.left - base.left, y2: rb.top - base.top + rb.height / 2,
        color: refColor(v.ref),
      })
    })
    setLines(next)
  }

  useLayoutEffect(compute, [s])
  useEffect(() => {
    const on = () => compute()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  })

  return (
    <div className="layout">
      {/* code */}
      <div className="col">
        <div className="panel">
          <h2>The Code</h2>
          <pre className="code">
            {code.map((ln, i) => <span key={i} className={'ln' + (s.line === i ? ' active' : '')}>{ln}</span>)}
          </pre>
        </div>
        <div className="panel">
          <h2>Quick rule</h2>
          <div className="mem-rule">
            <div className="mr-row"><span className="mr-tag stack">📚 STACK</span> primitives: <code>number, string, boolean, null, undefined, symbol, bigint</code></div>
            <div className="mr-row"><span className="mr-tag heap">🗄️ HEAP</span> reference types: <code>object, array, function</code> (stack keeps a pointer to them)</div>
          </div>
        </div>
      </div>

      {/* memory with arrow overlay */}
      <div className="col">
        <div className="mem-cols" ref={wrapRef}>
          {/* SVG arrows */}
          <svg className="mem-arrows">
            <defs>
              {lines.map((l, i) => (
                <marker key={i} id={'mh' + i} markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L7,3 L0,6 Z" fill={l.color} />
                </marker>
              ))}
            </defs>
            {lines.map((l, i) => {
              const midx = (l.x1 + l.x2) / 2
              return (
                <path key={i} className="mem-arrow"
                  d={`M ${l.x1} ${l.y1} C ${midx} ${l.y1}, ${midx} ${l.y2}, ${l.x2 - 2} ${l.y2}`}
                  stroke={l.color} markerEnd={`url(#mh${i})`} />
              )
            })}
          </svg>

          {/* STACK */}
          <div className="mem-region stack-region2">
            <div className="mem-region-head">📚 STACK <span className="dim">values + pointers</span></div>
            {(() => {
              const renderVar = (v, i) => (
                <div key={i} className={'mem-var ' + v.kind} ref={(el) => { stackEls.current['s' + i] = el }}>
                  <span className="mv-name">{v.name}</span>
                  {v.kind === 'prim'
                    ? <span className="mv-val">{v.value}</span>
                    : <span className="mv-ref" style={{ color: refColor(v.ref), borderColor: refColor(v.ref) }}>🔗 ref</span>}
                </div>
              )
              if (s.stack.length === 0) return <div className="mem-cells"><span className="empty">empty</span></div>
              const hasFrames = s.stack.some((v) => v.frame)
              if (!hasFrames) return <div className="mem-cells">{s.stack.map(renderVar)}</div>
              // group consecutive vars by frame name
              const groups = []
              s.stack.forEach((v, i) => {
                const last = groups[groups.length - 1]
                if (last && last.frame === v.frame) last.items.push([v, i])
                else groups.push({ frame: v.frame, items: [[v, i]] })
              })
              return (
                <div className="stk-frames">
                  {groups.map((g, gi) => (
                    <div key={gi} className={'stk-frame' + (gi === groups.length - 1 && groups.length > 1 ? ' top' : '')}>
                      <div className="stk-frame-head">{g.frame}{gi === groups.length - 1 && groups.length > 1 ? '  ← top (running)' : ''}</div>
                      {g.items.map(([v, i]) => renderVar(v, i))}
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>

          {/* HEAP */}
          <div className="mem-region heap-region">
            <div className="mem-region-head">🗄️ HEAP <span className="dim">objects · arrays · functions</span></div>
            <div className="mem-cells">
              {s.heap.length === 0 ? <span className="empty">empty</span> : s.heap.map((o) => (
                <div key={o.id} ref={(el) => { heapEls.current['h' + o.id] = el }}
                     className={'heap-obj' + (o.flash ? ' flash' : '') + (s.hi === o.id ? ' hi' : '') + (o.orphan ? ' orphan' : '')}
                     style={{ borderColor: o.orphan ? '#6e7681' : refColor(o.id) }}>
                  <span className="ho-id" style={{ background: o.orphan ? '#6e7681' : refColor(o.id) }}>#{o.id}</span>
                  <span className="ho-label">{o.label}</span>
                  <span className="ho-content">{o.content}</span>
                  {o.orphan && <span className="ho-orphan">🗑️ no refs → GC</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mem-hint">🔗 An arrow means a stack variable <b>points to</b> that heap object. Two arrows into the same object = two variables sharing it.</div>
      </div>
    </div>
  )
}

export default function Memory() {
  const [mode, setMode] = useState('vars')
  return (
    <div>
      <h1><span className="node">Where JS stores things</span> — Stack vs Heap</h1>
      <div className="sub">
        Variables, arrays, objects, functions — they don’t all live in the same place. <b>Simple values</b> sit on the
        <b> Stack</b>; <b>objects, arrays &amp; functions</b> live in the <b>Heap</b>, and the stack just keeps a
        pointer to them. Step through to see exactly where each thing goes.
      </div>

      <div className="mode-switch">
        <button className={'mode-btn' + (mode === 'vars' ? ' active good' : '')} onClick={() => setMode('vars')}>
          📦 Variables &amp; objects
        </button>
        <button className={'mode-btn' + (mode === 'fn' ? ' active good' : '')} onClick={() => setMode('fn')}>
          🔧 A function call (frames push &amp; pop)
        </button>
      </div>

      {mode === 'vars'
        ? <Stepper key="vars" steps={STEPS}>{(s) => <MemDiagram step={s} code={CODE} />}</Stepper>
        : <Stepper key="fn" steps={FN_STEPS}>{(s) => <MemDiagram step={s} code={CODE_FN} />}</Stepper>}

      {/* WHERE do they live */}
      <h2 className="ref-title">📍 Where do the Stack &amp; Heap actually live?</h2>
      <div className="ram-intro">
        Both live inside your program’s <b>memory (RAM)</b> — they’re just two <b>regions</b> of the same RAM.
        Importantly: <b>“the stack” IS the call stack</b> (the one from the Event Loop tab). The heap is a
        <b> separate</b> region — <i>not</i> inside the call stack. The stack only holds <b>pointers</b> that point out to it.
      </div>

      <div className="ram-box">
        <div className="ram-title">🧠 Your process’s Memory (RAM)</div>
        <div className="ram-cols">
          {/* call stack */}
          <div className="ram-region ram-stack">
            <div className="ram-head">📚 CALL STACK <span className="dim">(function frames — grows ↓)</span></div>
            <div className="ram-frames">
              <div className="ram-frame top">
                <div className="rf-name">greet() frame <span className="dim">← currently running (top)</span></div>
                <div className="rf-var"><span>let x</span><span className="prim">5</span></div>
              </div>
              <div className="ram-frame">
                <div className="rf-name">main() frame</div>
                <div className="rf-var"><span>age</span><span className="prim">25</span></div>
                <div className="rf-var"><span>name</span><span className="prim">"Alex"</span></div>
                <div className="rf-var"><span>user</span><span className="ptr" style={{ color: refColor(2), borderColor: refColor(2) }}>🔗 → #2</span></div>
              </div>
            </div>
          </div>

          {/* heap */}
          <div className="ram-region ram-heap">
            <div className="ram-head">🗄️ HEAP <span className="dim">(objects — grows ↑)</span></div>
            <div className="ram-frames">
              <div className="heap-obj" style={{ borderColor: refColor(1) }}><span className="ho-id" style={{ background: refColor(1) }}>#1</span><span className="ho-content">[1, 2, 3]</span></div>
              <div className="heap-obj hi" style={{ borderColor: refColor(2), color: refColor(2) }}><span className="ho-id" style={{ background: refColor(2) }}>#2</span><span className="ho-content">{'{ id: 1 }'}</span><span className="ho-arrowin">◀ user points here</span></div>
              <div className="heap-obj" style={{ borderColor: refColor(3) }}><span className="ho-id" style={{ background: refColor(3) }}>#3</span><span className="ho-content">greet() {'{}'}</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="ram-points">
        <div className="rp"><span className="rp-n">1</span> The <b>stack = the call stack</b>. There aren’t two separate stacks.</div>
        <div className="rp"><span className="rp-n">2</span> A function’s <b>primitives</b> live <b>inside its frame</b> on the call stack.</div>
        <div className="rp"><span className="rp-n">3</span> <b>Objects/arrays/functions</b> live in the <b>heap</b>; the frame just keeps a <b>pointer (→ #id)</b> to them.</div>
        <div className="rp"><span className="rp-n">4</span> A frame is <b>removed when the function returns</b>; heap objects are freed later by the <b>Garbage Collector</b> when nothing points to them.</div>
      </div>

      {/* WHY two regions */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>🤔 Why TWO regions? Why not just one?</h2>
      <div className="ram-intro">
        Because data comes in two very different flavors, and <b>no single strategy handles both well</b>. The split is
        all about <b>lifetime</b> (how long the data lives) and <b>size</b>.
      </div>

      <div className="why2-grid">
        <div className="why2-card stack-c">
          <h3>📚 Stack — for short-lived, predictable data</h3>
          <p>Function locals have a <b>known lifetime</b>: born when the function is called, dead when it returns (strict last-in-first-out order). Because that’s predictable, the stack can be <b>dead simple and ultra-fast</b>:</p>
          <ul>
            <li><b>Allocate</b> = just move a pointer up. <b>Free</b> = move it back down.</li>
            <li><b>Automatic cleanup</b> — the whole frame is dropped on return. No GC needed.</li>
          </ul>
          <p className="why2-cost">Trade-off: only works for fixed-size data whose lifetime follows call/return order.</p>
        </div>

        <div className="why2-card heap-c">
          <h3>🗄️ Heap — for long-lived, flexible data</h3>
          <p>Lots of data <b>doesn’t</b> follow that neat order: an object you <code>return</code> must outlive its function; a shared object has no single owner; arrays can grow to any size. That needs a <b>flexible</b> area:</p>
          <ul>
            <li><b>Any size, any lifetime</b> — stored anywhere, kept as long as needed.</li>
            <li>Freed only when <b>nothing points to it</b>, via the Garbage Collector.</li>
          </ul>
          <p className="why2-cost">Trade-off: more flexible, but slower and needs a GC — so you don’t put everything here.</p>
        </div>
      </div>

      <div className="why2-fail">
        <div className="w2f">
          <span className="w2f-tag bad">❌ If everything went on the STACK</span>
          <p>An object you <code>return</code> would be destroyed when its frame pops → you’d be left pointing at freed memory (a crash/bug). No variable-size or shared data possible.</p>
        </div>
        <div className="w2f">
          <span className="w2f-tag bad">❌ If everything went on the HEAP</span>
          <p>Even a throwaway loop counter would need heap allocation + GC tracking → slow. And you’d lose the free, instant cleanup the stack gives short-lived locals.</p>
        </div>
      </div>

      <div className="why2-analogy">
        <div className="w2a">
          <b>🍽️ Stack = a stack of plates.</b> You only add/remove from the top — instant — and when you’re done the whole pile is cleared automatically. Perfect for quick, orderly scratch data.
        </div>
        <div className="w2a">
          <b>🏬 Heap = a big warehouse.</b> Store items of any size, anywhere, for as long as you want, even shared — but you need a manager (the Garbage Collector) to throw out what nobody uses. Flexible, but more overhead.
        </div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>📋 The rule, summarized</h2>
      <table className="cmp-table">
        <thead><tr><th></th><th>📚 Stack</th><th>🗄️ Heap</th></tr></thead>
        <tbody>
          <tr><td>Stores</td><td>Primitives + references (pointers)</td><td>Objects, arrays, functions</td></tr>
          <tr><td>Types</td><td><code>number, string, boolean, null, undefined, symbol, bigint</code></td><td><code>object, array, function</code></td></tr>
          <tr><td>Size</td><td>Small &amp; fixed</td><td>Large &amp; dynamic (grows as needed)</td></tr>
          <tr><td>Speed</td><td>Very fast</td><td>Slightly slower</td></tr>
          <tr><td>Copying a variable</td><td>Copies the VALUE → independent copy</td><td>Copies the REFERENCE → both point to the same object</td></tr>
          <tr><td>Cleaned up by</td><td>Automatically when the function returns</td><td>The Garbage Collector (when nothing points to it)</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">PRIMITIVE = COPY THE VALUE</span>
          <p>Assigning a primitive (<code>let b = a</code>) makes a separate copy. Changing <code>b</code> never affects <code>a</code>. They’re fully independent values on the stack.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">OBJECT = COPY THE REFERENCE</span>
          <p>Assigning an object (<code>let b = a</code>) copies only the pointer — both names refer to the <b>same</b> heap object. Mutating through one is visible through the other. To truly copy, you must clone it (e.g. <code>{'{...a}'}</code> or <code>structuredClone(a)</code>).</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
