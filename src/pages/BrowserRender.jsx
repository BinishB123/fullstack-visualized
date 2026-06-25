import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const STAGES = ['DOM', 'CSSOM', 'Render Tree', 'Layout', 'Paint', 'Composite']

const STEPS = [
  { stage: 0, narrator: '1️⃣ Parse HTML → the DOM. The browser reads your HTML text and builds the DOM: a tree of all the elements (<html> → <body> → <h1>, <p>…). This is the structure of the page.',
    show: 'dom' },
  { stage: 1, narrator: '2️⃣ Parse CSS → the CSSOM. It reads your CSS and builds a matching tree of styles (the CSS Object Model) — which rules apply to which elements (colors, sizes, fonts).',
    show: 'cssom' },
  { stage: 2, narrator: '3️⃣ Combine into the Render Tree. The browser merges DOM + CSSOM into a Render Tree — only the things that will actually be VISIBLE (it drops <head>, and anything with display:none).',
    show: 'render' },
  { stage: 3, narrator: '4️⃣ Layout (a.k.a. "reflow"). Now it calculates the exact POSITION and SIZE of every element — where each box goes on the screen, in pixels.',
    show: 'layout' },
  { stage: 4, narrator: '5️⃣ Paint. It fills in the actual pixels — colors, text, borders, shadows, images — turning the boxes into a picture (often on several layers).',
    show: 'paint' },
  { stage: 5, narrator: '6️⃣ Composite. Finally it combines all the painted layers in the right order and puts them on screen. You SEE the page! 🎉', good: true,
    show: 'done' },
  { stage: 5, narrator: '⚠️ Why this matters for performance: changing layout-affecting styles (size/position) forces a re-Layout + re-Paint (expensive). Changing only transform/opacity can skip to Composite (cheap) — that’s why smooth animations use them.', warn: true,
    show: 'done' },
]

function Preview({ show }) {
  const stage = ['dom', 'cssom', 'render', 'layout', 'paint', 'done'].indexOf(show)
  return (
    <div className="br-preview">
      <div className="br-preview-label">What the browser has so far</div>
      <div className="br-screen">
        {stage < 1 && <div className="br-plain">&lt;h1&gt;Title&lt;/h1&gt; &lt;p&gt;Text…&lt;/p&gt;<br /><span className="dim">(structure only, no style)</span></div>}
        {stage === 1 && <div className="br-plain">+ styles known<br /><span className="dim">(h1 = blue 24px, p = grey)</span></div>}
        {stage === 2 && <div className="br-plain"><span className="dim">visible elements selected (head dropped)</span></div>}
        {stage === 3 && <div className="br-boxes"><div className="br-box big" /><div className="br-box" /><span className="dim">boxes positioned &amp; sized</span></div>}
        {stage >= 4 && (
          <div className="br-rendered">
            <h3>Best Solar Panels</h3>
            <p>Top 10 reviewed…</p>
            <button>Read more</button>
          </div>
        )}
      </div>
    </div>
  )
}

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
      <Preview show={s.show} />
    </>
  )
}

const FAQ = [
  { q: 'What is the DOM vs the CSSOM?',
    a: <p>The <b>DOM</b> is a tree of your HTML elements (the page’s structure). The <b>CSSOM</b> is a tree of your CSS rules (the styles). The browser builds both, then combines them into the render tree.</p> },
  { q: 'What’s the difference between layout, paint, and composite?',
    a: <p><b>Layout</b> = calculate where every element goes &amp; how big (positions/sizes). <b>Paint</b> = fill in the pixels (colors, text, images). <b>Composite</b> = stack the painted layers together and show them.</p> },
  { q: 'Why do some CSS changes cause "jank" (stutter)?',
    a: <p>Changing size/position (width, top, margin…) forces the browser to re-do <b>Layout + Paint + Composite</b> — expensive. Animating <code>transform</code> or <code>opacity</code> can skip straight to <b>Composite</b> — cheap and smooth. That’s why good animations use them.</p> },
  { q: 'How does this relate to React?',
    a: <p>React updates the <b>DOM</b> efficiently (see the React Internals tab). Once the DOM changes, the browser still runs this same pipeline (render tree → layout → paint) to show it. React minimizes DOM changes so the browser does less of this work.</p> },
]

export default function BrowserRender() {
  return (
    <div>
      <h1><span className="node">Browser Rendering</span> — how a page gets drawn</h1>
      <div className="sub">
        After the HTML arrives, how does the browser turn it into pixels you can see? It runs a pipeline:
        <b> DOM → CSSOM → Render Tree → Layout → Paint → Composite</b>. Step through it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE PIPELINE</span>
          <p>Build the <b>DOM</b> (structure) + <b>CSSOM</b> (styles) → combine into the <b>Render Tree</b> (visible stuff) → <b>Layout</b> (positions) → <b>Paint</b> (pixels) → <b>Composite</b> (show it).</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PERFORMANCE TIP</span>
          <p>Re-triggering <b>Layout</b> is the expensive part. For smooth 60fps animations, change only <code>transform</code> and <code>opacity</code> — they skip Layout and go straight to Composite.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
