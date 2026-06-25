import { PHASES } from './steps.jsx'

// Geometry of the circular diagram
const CX = 210, CY = 210, R = 135, NODE_R = 52

// Each phase sits at a compass position; angle increases clockwise (SVG y-down).
const ANGLES = { timers: -90, poll: 0, check: 90, close: 180 }

const rad = (deg) => (deg * Math.PI) / 180
const pt = (deg, r = R) => [CX + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))]

// Arc connecting two phase nodes, trimmed by a gap so it starts/ends at node edges.
function arc(fromDeg, toDeg, gap = 24) {
  const [x1, y1] = pt(fromDeg + gap)
  const [x2, y2] = pt(toDeg - gap)
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`
}

const ORDER = ['timers', 'poll', 'check', 'close']

export default function LoopDiagram({ step }) {
  return (
    <svg viewBox="0 0 420 420" className="loop-svg" role="img" aria-label="Event loop diagram">
      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="6" refY="3"
                orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L6,3 L0,6 Z" fill="#3fb950" />
        </marker>
      </defs>

      {/* clockwise arrows between consecutive phases */}
      {ORDER.map((key, idx) => {
        const next = ORDER[(idx + 1) % ORDER.length]
        return (
          <path key={key} d={arc(ANGLES[key], ANGLES[next] + (next === 'timers' ? 360 : 0))}
                className="loop-arc" markerEnd="url(#arrow)" />
        )
      })}

      {/* center hub */}
      <circle cx={CX} cy={CY} r="58" className="hub" />
      <text x={CX} y={CY - 8} className="hub-title">EVENT</text>
      <text x={CX} y={CY + 12} className="hub-title">LOOP</text>
      <text x={CX} y={CY + 34} className="hub-sub">⚡ VIPs drain</text>
      <text x={CX} y={CY + 47} className="hub-sub">between phases</text>

      {/* phase nodes */}
      {PHASES.map((p) => {
        const [x, y] = pt(ANGLES[p.key])
        const active = step.activePhase === p.key
        const count = (step[p.key] || []).length
        return (
          <g key={p.key} className={'loop-node' + (active ? ' active' : '')}>
            <circle cx={x} cy={y} r={NODE_R} className="node-bg" />
            <text x={x} y={y - 16} className="node-icon">{p.icon}</text>
            <text x={x} y={y + 6} className="node-name">{p.name}</text>
            <text x={x} y={y + 22} className="node-desc">
              {count > 0 ? `${count} queued` : 'idle'}
            </text>
            {count > 0 && (
              <>
                <circle cx={x + NODE_R - 8} cy={y - NODE_R + 8} r="12" className="badge" />
                <text x={x + NODE_R - 8} y={y - NODE_R + 12} className="badge-text">{count}</text>
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}
