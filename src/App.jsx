import { useState, useEffect } from 'react'
import Sidebar from './Sidebar.jsx'
import { PAGES, DEFAULT_TAB } from './registry.jsx'

// read the tab key from the URL hash (e.g. #/eventloop), fall back to default
function tabFromHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  return PAGES[h] ? h : DEFAULT_TAB
}

export default function App() {
  const [tab, setTab] = useState(tabFromHash)

  // keep state in sync with back/forward navigation and manual hash edits
  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const change = (key) => {
    window.location.hash = '/' + key // updates the URL → triggers hashchange
    window.scrollTo(0, 0)
  }

  const Page = PAGES[tab] || (() => null)

  return (
    <div className="app-shell">
      <Sidebar active={tab} onChange={change} />
      <main className="main-content">
        <div className="wrap">
          <Page />
        </div>
      </main>
    </div>
  )
}
