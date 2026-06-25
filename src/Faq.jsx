import { useState } from 'react'

// Collapsible Q&A accordion. items: [{ q: string, a: JSX }]
export default function Faq({ items, title = '❓ Common questions' }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="faq">
      <h2 className="ref-title" style={{ marginTop: 26 }}>{title}</h2>
      {items.map((it, i) => (
        <div key={i} className={'faq-item' + (open === i ? ' open' : '')}>
          <button className="faq-q" onClick={() => setOpen(open === i ? null : i)}>
            <span>{it.q}</span>
            <span className="faq-ico">{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <div className="faq-a">{it.a}</div>}
        </div>
      ))}
    </div>
  )
}
