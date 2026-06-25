import { useState, useRef, useEffect } from 'react'

// Reusable narrated stepper: controls + narrator bar.
// Usage: <Stepper steps={steps}>{(step, i) => <YourDiagram .../>}</Stepper>
export default function Stepper({ steps, children, speed = 1700 }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const t = useRef(null)
  const step = steps[i]

  useEffect(() => {
    if (playing) {
      t.current = setTimeout(() => {
        setI((p) => { if (p >= steps.length - 1) { setPlaying(false); return p } return p + 1 })
      }, speed)
    }
    return () => clearTimeout(t.current)
  }, [playing, i, speed, steps.length])

  return (
    <div>
      <div className="controls">
        <button onClick={() => setI((p) => Math.max(0, p - 1))} disabled={i === 0}>◀ Back</button>
        {!playing
          ? <button className="primary" onClick={() => { if (i >= steps.length - 1) setI(0); setPlaying(true) }}>▶ Play</button>
          : <button className="primary" onClick={() => setPlaying(false)}>⏸ Pause</button>}
        <button onClick={() => setI((p) => Math.min(steps.length - 1, p + 1))} disabled={i >= steps.length - 1}>Step ▶</button>
        <button onClick={() => { setPlaying(false); setI(0) }}>↺ Reset</button>
        <span style={{ fontSize: 13, color: '#8b949e' }}>Step {i + 1}/{steps.length}</span>
      </div>

      <div className={'narrator' + (step.bad ? ' bad' : '') + (step.good ? ' good' : '')}>
        {step.narrator}
      </div>

      {children(step, i)}
    </div>
  )
}
