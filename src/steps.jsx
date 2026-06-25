// The example program shown in the "Code" panel.
export const CODE = [
  <span><span className="fn">console</span>.log(<span className="str">"1: sync start"</span>);</span>,
  <span><span className="fn">setTimeout</span>(timerCb, 0);</span>,
  <span><span className="fn">setImmediate</span>(immediateCb);</span>,
  <span><span className="fn">readFile</span>(<span className="str">"f.txt"</span>, fileCb);</span>,
  <span><span className="fn">Promise</span>.resolve().then(promiseCb);</span>,
  <span><span className="fn">process</span>.nextTick(nextTickCb);</span>,
  <span><span className="fn">console</span>.log(<span className="str">"2: sync end"</span>);</span>,
]

// The regions of the runtime that can be "active" (highlighted) at each step.
export const REGIONS = {
  STACK: 'stack',
  API: 'api',
  LOOP: 'loop',
  MICRO: 'micro',
  MACRO: 'macro',
}

// Build every snapshot ("step") of the whole runtime as the program runs.
export function buildSteps() {
  const steps = []
  let out = []

  // mutable working state we snapshot each push()
  const push = (s) => steps.push({
    narrator: s.narrator,
    line: s.line ?? null,
    active: s.active ?? [],          // which regions to highlight
    flow: s.flow ?? null,            // arrow to animate: 'stack->api', 'api->macro', 'queue->stack'
    stack: s.stack ?? [],            // call stack frames (top = last)
    api: s.api ?? [],                // Node/Web APIs handling async work
    nextTick: s.nextTick ?? [],      // microtask: process.nextTick (highest)
    micro: s.micro ?? [],            // microtask: promises
    timers: s.timers ?? [],          // macrotask phase: timers
    poll: s.poll ?? [],              // macrotask phase: I/O poll
    check: s.check ?? [],            // macrotask phase: setImmediate
    console: [...out],
  })

  const A = REGIONS

  // ============ SYNCHRONOUS EXECUTION (call stack does everything) ============
  push({ narrator: 'Program starts. main() is pushed onto the CALL STACK — the stack runs your code top-to-bottom, one frame at a time.', stack: ['main()'], active: [A.STACK] })

  push({ narrator: 'console.log("1") is pushed on top of the stack.', line: 0, stack: ['main()', 'console.log'], active: [A.STACK] })
  out.push('1: sync start')
  push({ narrator: 'It prints, then POPS off the stack. Synchronous work happens immediately, right on the stack.', line: 0, stack: ['main()'], active: [A.STACK] })

  push({ narrator: 'setTimeout() is pushed. It is an async function — it does NOT wait.', line: 1, stack: ['main()', 'setTimeout()'], active: [A.STACK] })
  push({ narrator: 'setTimeout hands a 0ms timer to the NODE APIs (handled off the main thread), then immediately pops off the stack.', line: 1, stack: ['main()'], api: ['⏱ timer (0ms)'], active: [A.STACK, A.API], flow: 'stack->api' })

  push({ narrator: 'setImmediate() is pushed.', line: 2, stack: ['main()', 'setImmediate()'], api: ['⏱ timer (0ms)'], active: [A.STACK] })
  push({ narrator: 'setImmediate schedules its callback straight into the CHECK queue, then pops.', line: 2, stack: ['main()'], api: ['⏱ timer (0ms)'], check: ['immediateCb'], active: [A.STACK, A.MACRO], flow: 'stack->macro' })

  push({ narrator: 'readFile() is pushed.', line: 3, stack: ['main()', 'readFile()'], api: ['⏱ timer (0ms)'], check: ['immediateCb'], active: [A.STACK] })
  push({ narrator: 'readFile hands the file read to the NODE APIs (runs in the background thread pool), then pops. Its callback will be queued LATER, when the file is ready.', line: 3, stack: ['main()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], active: [A.STACK, A.API], flow: 'stack->api' })

  push({ narrator: 'Promise.then() is pushed.', line: 4, stack: ['main()', 'Promise.then()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], active: [A.STACK] })
  push({ narrator: 'The promise is already resolved → promiseCb goes into the MICROTASK queue. Pops off.', line: 4, stack: ['main()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], active: [A.STACK, A.MICRO], flow: 'stack->micro' })

  push({ narrator: 'process.nextTick() is pushed.', line: 5, stack: ['main()', 'nextTick()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], active: [A.STACK] })
  push({ narrator: 'nextTickCb goes into the NEXT-TICK queue (a microtask with even higher priority than promises). Pops off.', line: 5, stack: ['main()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], nextTick: ['nextTickCb'], active: [A.STACK, A.MICRO], flow: 'stack->micro' })

  push({ narrator: 'console.log("2") is pushed.', line: 6, stack: ['main()', 'console.log'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], nextTick: ['nextTickCb'], active: [A.STACK] })
  out.push('2: sync end')
  push({ narrator: 'It prints and pops. All synchronous code is done.', line: 6, stack: ['main()'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], nextTick: ['nextTickCb'], active: [A.STACK] })

  push({ narrator: 'main() finishes and pops. ★ THE CALL STACK IS NOW EMPTY ★ — this is the signal the EVENT LOOP waits for. Only now can it start pushing queued callbacks onto the stack.', stack: [], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], nextTick: ['nextTickCb'], active: [A.LOOP] })

  // ============ EVENT LOOP: drain microtasks FIRST ============
  push({ narrator: 'Rule: whenever the stack empties, the loop FIRST drains ALL microtasks. Highest priority = next-tick queue. It moves nextTickCb onto the stack.', stack: ['nextTickCb'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], nextTick: ['nextTickCb'], active: [A.LOOP, A.STACK], flow: 'queue->stack' })
  out.push('nextTick')
  push({ narrator: 'nextTickCb runs and pops. Next-tick queue is empty.', stack: [], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], active: [A.STACK] })

  push({ narrator: 'Still draining microtasks: move promiseCb onto the stack.', stack: ['promiseCb'], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], micro: ['promiseCb'], active: [A.LOOP, A.STACK], flow: 'queue->stack' })
  out.push('promise')
  push({ narrator: 'promiseCb runs and pops. All microtasks drained. NOW the loop visits its phases.', stack: [], api: ['⏱ timer (0ms)', '📄 fs.readFile'], check: ['immediateCb'], active: [A.STACK] })

  // ============ EVENT LOOP: timers phase ============
  push({ narrator: 'The 0ms timer already expired in Node APIs → its callback moves into the TIMERS queue.', stack: [], api: ['📄 fs.readFile'], timers: ['timerCb'], check: ['immediateCb'], active: [A.API, A.MACRO], flow: 'api->macro' })
  push({ narrator: 'TIMERS phase: move timerCb onto the stack.', stack: ['timerCb'], api: ['📄 fs.readFile'], timers: ['timerCb'], check: ['immediateCb'], active: [A.LOOP, A.STACK], flow: 'queue->stack' })
  out.push('timer')
  push({ narrator: 'timerCb runs and pops.', stack: [], api: ['📄 fs.readFile'], check: ['immediateCb'], active: [A.STACK] })

  // ============ EVENT LOOP: poll phase ============
  push({ narrator: 'The file finished reading in Node APIs → fileCb moves into the POLL (I/O) queue.', stack: [], api: [], poll: ['fileCb'], check: ['immediateCb'], active: [A.API, A.MACRO], flow: 'api->macro' })
  push({ narrator: 'POLL phase: move fileCb onto the stack.', stack: ['fileCb'], poll: ['fileCb'], check: ['immediateCb'], active: [A.LOOP, A.STACK], flow: 'queue->stack' })
  out.push('file read (I/O)')
  push({ narrator: 'fileCb runs and pops.', stack: [], check: ['immediateCb'], active: [A.STACK] })

  // ============ EVENT LOOP: check phase ============
  push({ narrator: 'CHECK phase: move immediateCb onto the stack.', stack: ['immediateCb'], check: ['immediateCb'], active: [A.LOOP, A.STACK], flow: 'queue->stack' })
  out.push('immediate')
  push({ narrator: 'immediateCb runs and pops.', stack: [], active: [A.STACK] })

  // ============ DONE ============
  push({ narrator: '✅ All queues empty, Node APIs idle, stack empty → the loop has no more work, so the program exits. Final order is in the Console.', stack: [], active: [] })

  return steps
}

// Map a task label to its color class.
export function clsFor(label) {
  if (label.includes('timer')) return 't-timeout'
  if (label.includes('immediate')) return 't-immediate'
  if (label.includes('I/O') || label.includes('file')) return 't-io'
  if (label.includes('promise')) return 't-promise'
  if (label.includes('nextTick')) return 't-nexttick'
  return 't-sync'
}
