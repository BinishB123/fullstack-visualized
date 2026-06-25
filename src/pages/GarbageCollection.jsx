import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

// objects in the heap; some reachable from "roots" (stack/globals), some not.
const OBJS = [
  { id: 'A', ref: 'B', root: true },
  { id: 'B', ref: null },
  { id: 'C', ref: 'D', root: true },
  { id: 'D', ref: null },
  { id: 'E', ref: null },
]

const STEPS = [
  { narrator: 'As your program runs, objects pile up in the HEAP. The Garbage Collector’s (GC) job: automatically find objects that nothing uses anymore and free their memory — so you never do it by hand.',
    phase: 'idle', marked: [], swept: [] },
  { narrator: 'The GC starts from the ROOTS — things definitely still in use: variables currently on the call stack and globals. Here, the roots point to A and C.',
    phase: 'roots', marked: [], swept: [] },
  { narrator: 'MARK phase: starting from the roots, the GC follows every reference and marks each object it can reach as "alive". Root → A, and A → B, so A and B are marked.',
    phase: 'mark', marked: ['A', 'B'], swept: [] },
  { narrator: 'It keeps following references: Root → C, and C → D. So C and D are marked alive too.',
    phase: 'mark', marked: ['A', 'B', 'C', 'D'], swept: [] },
  { narrator: 'Object E was NEVER reached from any root — nothing points to it. So it’s unreachable → it’s garbage.', warn: true,
    phase: 'mark', marked: ['A', 'B', 'C', 'D'], swept: [] },
  { narrator: 'SWEEP phase: the GC frees every object that wasn’t marked. E is removed and its memory is reclaimed. The marks are then cleared for next time.', good: true,
    phase: 'sweep', marked: ['A', 'B', 'C', 'D'], swept: ['E'] },
  { narrator: '✅ That’s "Mark & Sweep". Key idea: an object is kept alive ONLY if it’s reachable from a root. The moment nothing points to it, it becomes eligible to be collected.', good: true,
    phase: 'done', marked: [], swept: ['E'] },
]

function Diagram(s) {
  return (
    <div className="gc-stage">
      <div className={'gc-roots' + (s.phase === 'roots' ? ' on' : '')}>
        🌱 ROOTS <span className="dim">(stack variables + globals — definitely in use)</span>
        <div className="gc-root-arrows">→ A &nbsp; → C</div>
      </div>
      <div className="gc-heap-label">🗄️ HEAP</div>
      <div className="gc-objs">
        {OBJS.map((o) => {
          const swept = s.swept.includes(o.id)
          const marked = s.marked.includes(o.id)
          return (
            <div key={o.id} className={'gc-obj' + (marked ? ' marked' : '') + (swept ? ' swept' : '')}>
              <div className="gc-obj-id">{o.id}</div>
              {o.root && <div className="gc-tag root">root →</div>}
              {o.ref && <div className="gc-ref">→ {o.ref}</div>}
              {marked && <div className="gc-status alive">✓ alive</div>}
              {swept && <div className="gc-status dead">🗑️ freed</div>}
              {!marked && !swept && !o.root && s.phase !== 'idle' && s.phase !== 'roots' && <div className="gc-status garbage">unreachable</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'When does an object get garbage collected?',
    a: <p>When it becomes <b>unreachable</b> — nothing on the stack, in globals, or in another reachable object points to it. Once a function returns and its frame (holding the only pointer) is gone, the object it made is unreachable and eligible for collection.</p> },
  { q: 'What is "Mark & Sweep"?',
    a: <p>The core GC algorithm: <b>Mark</b> — start from the roots and mark every object you can reach as alive. <b>Sweep</b> — free everything that wasn’t marked. Reachable = kept; unreachable = freed.</p> },
  { q: 'What is generational GC?',
    a: <p>An optimization: most objects die young, so V8 splits the heap into a <b>young generation</b> (collected often &amp; fast) and an <b>old generation</b> (collected rarely). Objects that survive a few collections get <b>promoted</b> to the old generation.</p> },
  { q: 'What causes a memory leak in JS if there’s a GC?',
    a: <p>A leak happens when you <b>accidentally keep a reference</b> to something you no longer need — so the GC thinks it’s still reachable and never frees it. Common causes: forgotten timers, growing global arrays/maps, and event listeners you never remove.</p> },
]

export default function GarbageCollection() {
  return (
    <div>
      <h1><span className="node">Garbage Collection</span> — how memory is freed automatically</h1>
      <div className="sub">
        You never manually free memory in JavaScript. The <b>Garbage Collector</b> does it for you — it finds objects
        in the heap that are no longer <b>reachable</b> and reclaims their memory. Step through how.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE ONE RULE</span>
          <p>An object stays alive <b>only if it’s reachable from a root</b> (a stack variable, global, or another live object). Unreachable = garbage = freed.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>It frees you from manual memory management (the source of crashes in C/C++). But you can still <b>leak</b> memory by holding references you forgot about — so the GC can’t free them.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
