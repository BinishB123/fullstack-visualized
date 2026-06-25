import { useState, useRef, useEffect } from 'react'
import Faq from '../Faq.jsx'

export default function MessageQueue() {
  const [queue, setQueue] = useState([])
  const [processing, setProcessing] = useState(null)
  const [done, setDone] = useState(0)
  const [autoConsume, setAutoConsume] = useState(true)
  const idRef = useRef(0)
  const tickRef = useRef(null)

  // consumer pulls one message every ~1.4s
  useEffect(() => {
    if (!autoConsume) return
    tickRef.current = setInterval(() => {
      setQueue((q) => {
        if (q.length === 0) return q
        const [head, ...rest] = q
        setProcessing(head)
        setTimeout(() => { setProcessing(null); setDone((d) => d + 1) }, 700)
        return rest
      })
    }, 1400)
    return () => clearInterval(tickRef.current)
  }, [autoConsume])

  const produce = () => {
    const id = ++idRef.current
    setQueue((q) => [...q, { id }])
  }
  const burst = () => { for (let i = 0; i < 6; i++) setTimeout(produce, i * 120) }
  const reset = () => { setQueue([]); setProcessing(null); setDone(0); idRef.current = 0 }

  return (
    <div>
      <h1><span className="node">Message Queue</span> — decouple services with a buffer</h1>
      <div className="sub">
        Instead of Service A calling Service B directly (and waiting), A drops a <b>message</b> in a queue and moves on.
        B picks it up <b>when it’s ready</b>. This decouples them and absorbs traffic spikes. Try producing messages.
      </div>

      <div className="controls">
        <button className="primary" onClick={produce}>📨 Produce a message</button>
        <button onClick={burst}>⚡ Burst of 6</button>
        <button onClick={() => setAutoConsume((v) => !v)}>{autoConsume ? '⏸ Pause consumer' : '▶ Resume consumer'}</button>
        <button onClick={reset}>↺ Reset</button>
      </div>

      <div className="mq-stage">
        <div className="mq-node producer">
          <div className="mq-node-title">📤 Producer</div>
          <div className="mq-node-sub">Service A — drops messages &amp; moves on (doesn’t wait)</div>
        </div>

        <div className="mq-queue-wrap">
          <div className="mq-arrow">→</div>
          <div className="mq-queue">
            <div className="mq-queue-label">📬 Queue (FIFO buffer) · {queue.length} waiting</div>
            <div className="mq-msgs">
              {queue.length === 0 && !processing ? <span className="empty">empty</span>
                : queue.map((m) => <div key={m.id} className="mq-msg">msg #{m.id}</div>)}
            </div>
          </div>
          <div className="mq-arrow">→</div>
        </div>

        <div className={'mq-node consumer' + (processing ? ' busy' : '')}>
          <div className="mq-node-title">📥 Consumer</div>
          <div className="mq-node-sub">Service B — processes one at a time</div>
          <div className="mq-proc">{processing ? `⚙️ processing msg #${processing.id}…` : 'idle'}</div>
          <div className="mq-done">✓ done: {done}</div>
        </div>
      </div>

      {queue.length > 3 && <div className="info-bar good" style={{ marginTop: 14 }}>📈 Producer is faster than the consumer — the queue <b>buffers the backlog</b> instead of overwhelming B or losing messages. Pause the consumer and watch it pile up safely.</div>}

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">WHY USE A QUEUE</span>
          <p><b>Decoupling</b> (A doesn’t wait for B), <b>buffering</b> (absorb spikes), <b>resilience</b> (if B is down, messages wait safely instead of being lost), and <b>scaling</b> (add more consumers to go faster).</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">SYNC vs ASYNC</span>
          <p>Direct call = <b>synchronous</b>: A waits for B and fails if B is down. Queue = <b>asynchronous</b>: A fires-and-forgets; B works through the backlog at its own pace. Great for emails, image processing, notifications, orders.</p>
        </div>
      </div>

      <Faq items={[
        { q: 'What are common message queue tools?', a: <p><b>RabbitMQ</b>, <b>Apache Kafka</b>, <b>AWS SQS</b>, <b>Redis</b> streams. Kafka is more of a durable event log; RabbitMQ/SQS are classic task queues.</p> },
        { q: 'Producer / Consumer / Broker?', a: <p>The <b>producer</b> sends messages, the <b>consumer</b> processes them, and the <b>broker</b> is the queue system in the middle that stores and delivers them.</p> },
        { q: 'What is pub/sub?', a: <p>A variant where one message is <b>broadcast to many consumers</b> (publish/subscribe), instead of one message going to exactly one consumer (a work queue). Good for "notify everyone interested in this event".</p> },
        { q: 'What if processing a message fails?', a: <p>The message can be <b>retried</b>, and after several failures moved to a <b>dead-letter queue</b> for inspection — so a single bad message doesn’t block everything.</p> },
      ]} />
    </div>
  )
}
