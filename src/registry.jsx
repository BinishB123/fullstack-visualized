// ============================================================================
//  PAGE REGISTRY — the single source of truth for every visualization.
//
//  TO ADD A NEW VISUALIZATION:
//    1. Create  src/pages/MyThing.jsx  (export default function MyThing() {...})
//    2. Import it below.
//    3. Add one line to the right group in SECTIONS:  { key, label, icon, component }
//  That's it — the sidebar and the router both update automatically.
// ============================================================================

import Architecture from './pages/Architecture.jsx'
import JITEngine from './pages/JITEngine.jsx'
import Memory from './pages/Memory.jsx'
import ScopeClosures from './pages/ScopeClosures.jsx'
import GarbageCollection from './pages/GarbageCollection.jsx'
import EventLoop from './pages/EventLoop.jsx'
import Streams from './pages/Streams.jsx'
import SingleThread from './pages/SingleThread.jsx'
import WorkerThreads from './pages/WorkerThreads.jsx'
import ChildProcess from './pages/ChildProcess.jsx'
import Cluster from './pages/Cluster.jsx'
import FullJourney from './pages/FullJourney.jsx'
import HttpLifecycle from './pages/HttpLifecycle.jsx'
import Proxy from './pages/Proxy.jsx'
import Production from './pages/Production.jsx'
import Webhook from './pages/Webhook.jsx'
import Realtime from './pages/Realtime.jsx'
import Tracing from './pages/Tracing.jsx'
import Observability from './pages/Observability.jsx'
import CircuitBreaker from './pages/CircuitBreaker.jsx'
import Retry from './pages/Retry.jsx'
import RateLimit from './pages/RateLimit.jsx'
import ApiGateway from './pages/ApiGateway.jsx'
import ServiceDiscovery from './pages/ServiceDiscovery.jsx'
import MessageQueue from './pages/MessageQueue.jsx'
import ReactInternals from './pages/ReactInternals.jsx'
import BrowserRender from './pages/BrowserRender.jsx'
import GitCommands from './pages/GitCommands.jsx'
import CommitConventions from './pages/CommitConventions.jsx'
import CicdPipeline from './pages/CicdPipeline.jsx'
import Glossary from './pages/Glossary.jsx'

// Each section becomes a labeled group in the sidebar.
// `key` must be unique. `component` is the page to render.
export const SECTIONS = [
  {
    group: 'Fundamentals',
    pages: [
      { key: 'architecture', label: 'Architecture', icon: '🏗️', component: Architecture },
      { key: 'jit', label: 'JIT & V8', icon: '⚙️', component: JITEngine },
      { key: 'memory', label: 'Stack vs Heap', icon: '🧠', component: Memory },
      { key: 'closures', label: 'Scope & Closures', icon: '🔒', component: ScopeClosures },
      { key: 'gc', label: 'Garbage Collection', icon: '🗑️', component: GarbageCollection },
    ],
  },
  {
    group: 'Node.js Runtime',
    pages: [
      { key: 'eventloop', label: 'Event Loop', icon: '🔄', component: EventLoop },
      { key: 'streams', label: 'Streams & Buffers', icon: '🌊', component: Streams },
      { key: 'single', label: 'Single Thread', icon: '🧵', component: SingleThread },
      { key: 'worker', label: 'Worker Threads', icon: '🧰', component: WorkerThreads },
      { key: 'child', label: 'Child Process', icon: '⬛', component: ChildProcess },
      { key: 'cluster', label: 'Cluster', icon: '🍴', component: Cluster },
    ],
  },
  {
    group: 'Systems & Infra',
    pages: [
      { key: 'journey', label: 'Request Journey', icon: '🛣️', component: FullJourney },
      { key: 'http', label: 'HTTP Request', icon: '🌐', component: HttpLifecycle },
      { key: 'proxy', label: 'Proxy Servers', icon: '🔀', component: Proxy },
      { key: 'production', label: 'Production (AWS)', icon: '🌍', component: Production },
      { key: 'webhook', label: 'Webhooks', icon: '🪝', component: Webhook },
      { key: 'realtime', label: 'Real-time (WS/SSE)', icon: '🔌', component: Realtime },
    ],
  },
  {
    group: 'Distributed Systems',
    pages: [
      { key: 'observability', label: 'Observability', icon: '🩺', component: Observability },
      { key: 'tracing', label: 'Distributed Tracing', icon: '🔍', component: Tracing },
      { key: 'circuitbreaker', label: 'Circuit Breaker', icon: '⚡', component: CircuitBreaker },
      { key: 'retry', label: 'Retry & Backoff', icon: '🔁', component: Retry },
      { key: 'ratelimit', label: 'Rate Limiting', icon: '🚦', component: RateLimit },
      { key: 'apigateway', label: 'API Gateway', icon: '🚪', component: ApiGateway },
      { key: 'discovery', label: 'Service Discovery', icon: '🧭', component: ServiceDiscovery },
      { key: 'messagequeue', label: 'Message Queues', icon: '📨', component: MessageQueue },
    ],
  },
  {
    group: 'Frontend',
    pages: [
      { key: 'react', label: 'React Internals', icon: '⚛️', component: ReactInternals },
      { key: 'browser', label: 'Browser Rendering', icon: '🎨', component: BrowserRender },
    ],
  },
  {
    group: 'DevOps & Tools',
    pages: [
      { key: 'cicd', label: 'CI/CD Pipeline', icon: '🔁', component: CicdPipeline },
      { key: 'git', label: 'Git Commands', icon: '🔧', component: GitCommands },
      { key: 'commits', label: 'Commit Conventions', icon: '📝', component: CommitConventions },
    ],
  },
  {
    group: 'Reference',
    pages: [
      { key: 'glossary', label: 'Glossary', icon: '📖', component: Glossary },
    ],
  },
]

// ---- derived lookups (don't edit; these are computed from SECTIONS) ----

// key -> component, for the router
export const PAGES = Object.fromEntries(
  SECTIONS.flatMap((s) => s.pages.map((p) => [p.key, p.component])),
)

// sidebar nav: groups with just the display metadata (no components)
export const NAV = SECTIONS.map((s) => ({
  group: s.group,
  tabs: s.pages.map(({ key, label, icon }) => ({ key, label, icon })),
}))

// the tab shown on first load
export const DEFAULT_TAB = SECTIONS[0].pages[0].key
