import { NAV } from './registry.jsx'

export default function Sidebar({ active, onChange }) {
  return (
    <aside className="sidebar">
      <div className="side-brand">
        <div className="brand-text">
          <div className="brand-title">Full Stack Visualized</div>
          <div className="brand-sub">From your code to the cloud</div>
        </div>
      </div>

      <nav className="side-nav">
        {NAV.map((g) => (
          <div key={g.group} className="side-group">
            <div className="side-group-label">{g.group}</div>
            {g.tabs.map((t) => (
              <button
                key={t.key}
                className={'side-tab' + (active === t.key ? ' active' : '')}
                onClick={() => onChange(t.key)}
              >
                <span className="side-icon">{t.icon}</span>
                <span className="side-label">{t.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}
