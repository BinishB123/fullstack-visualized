// ============================================================================
//  STARTER TEMPLATE for a new visualization page.
//
//  HOW TO USE:
//    1. Copy this file → e.g. src/pages/GarbageCollection.jsx
//    2. Rename the component (export default function GarbageCollection() {...})
//    3. Register it in src/registry.jsx (import + one line in a SECTIONS group)
//
//  This file is NOT imported anywhere, so it does nothing until you register it.
//  Reusable building blocks you can use:
//    - <Stepper steps={...}>{(step) => <YourDiagram .../>}</Stepper>   step-through
//    - <Faq items={[{ q, a }]} />                                       Q&A accordion
//  Handy CSS classes: .panel  .sub  .code  .ref-title  .defs/.def  .cmp-table
// ============================================================================

import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

// Each step is one snapshot. Add whatever fields your diagram needs.
const STEPS = [
  { narrator: 'Step 1 — explain what happens first.', highlight: 'a' },
  { narrator: 'Step 2 — then this happens.', highlight: 'b' },
  { narrator: 'Step 3 — and finally this.', good: true, highlight: 'c' },
]

const FAQ = [
  { q: 'A common question about this topic?', a: <p>The answer, in plain English with <b>key terms</b> in bold.</p> },
]

export default function Template() {
  return (
    <div>
      <h1><span className="node">Title</span> — short subtitle</h1>
      <div className="sub">
        One or two sentences explaining the concept in plain English.
      </div>

      {/* Step-through visualization. The render function receives the current step. */}
      <Stepper steps={STEPS}>{(s) => (
        <div className="panel">
          <h2>Diagram</h2>
          <p style={{ color: '#b6c0cb', fontSize: 13 }}>
            Render your visual here based on the step (e.g. highlight: {s.highlight}).
          </p>
        </div>
      )}</Stepper>

      {/* Optional explanatory cards */}
      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">KEY IDEA</span>
          <p>Explain the main takeaway here.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY IT MATTERS</span>
          <p>Explain why this is useful to know.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
