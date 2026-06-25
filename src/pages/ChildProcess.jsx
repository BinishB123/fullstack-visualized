import Stepper from '../Stepper.jsx'

// Narrated story: run an EXTERNAL program / isolate risky work in a SEPARATE
// OS process with its own memory, talking only via IPC. Crash-isolated.
const STEPS = [
  { narrator: '📨 Your Node app needs to run ffmpeg to convert a video — an EXTERNAL program that isn\'t JavaScript at all.',
    child: null, msg: null },

  { narrator: '🚀 child_process spawns a BRAND-NEW OS process — its own PID, its own memory, its own V8/program. Completely separate from the parent.',
    child: 'created', msg: null },

  { narrator: '➡️ The parent sends input to the child over an IPC channel (messages / streams). The data is COPIED across — there is NO shared memory.',
    child: 'created', msg: 'to-child' },

  { narrator: '⚙️ The child runs ffmpeg fully isolated, on its own. The parent is free to keep doing its own work meanwhile.',
    child: 'running', msg: null },

  { narrator: '⬅️ The child streams its output back to the parent over IPC.',
    child: 'running', msg: 'to-parent' },

  { narrator: '🛡️ Crash isolation: even if the child CRASHES, the parent survives — separate memory means separate fate. (A worker thread crash could hurt the whole process; a child process can\'t.)', good: true,
    child: 'crashed', msg: null },

  { narrator: '✅ Normally the child finishes, exits, and the parent collects the result. You ran an external program safely, isolated from your app.', good: true,
    child: 'done', msg: null },
]

function Diagram(s) {
  return (
    <div className="cp-stage">
      {/* parent */}
      <div className="process-box parent">
        <div className="process-head">🟦 Parent Process · PID 1000</div>
        <div className="cp-mem">own memory + V8</div>
        <div className="jsthread"><div className="jsthread-title">🧵 Main Thread</div><div className="jsthread-state">✅ orchestrating</div></div>
      </div>

      {/* IPC channel */}
      <div className="cp-channel">
        {s.child && <div className="channel-label">IPC channel</div>}
        {s.msg === 'to-child' && <div className="moving right">📦 input (copied) →</div>}
        {s.msg === 'to-parent' && <div className="moving left">← 📤 output (copied)</div>}
        {s.child && <div className="cp-nosh">no shared memory</div>}
      </div>

      {/* child */}
      {s.child ? (
        <div className={'process-box child' + (s.child === 'crashed' ? ' crashed' : '') + (s.child === 'running' ? ' busy' : '')}>
          <div className="process-head small">⬛ Child Process · PID 1001</div>
          <div className="cp-mem">SEPARATE memory + V8</div>
          <div className="jsthread">
            <div className="jsthread-title">running: ffmpeg</div>
            <div className="jsthread-state">
              {s.child === 'created' ? 'started — ready'
                : s.child === 'running' ? '⚙️ converting video…'
                : s.child === 'crashed' ? '💥 CRASHED (parent unaffected)'
                : '✓ done & exited'}
            </div>
          </div>
        </div>
      ) : (
        <div className="process-box child ghost-box">no child yet</div>
      )}
    </div>
  )
}

export default function ChildProcess() {
  return (
    <div>
      <h1><span className="node">Child Process</span> — A Whole Separate OS Process</h1>
      <div className="sub">
        The idea: launch an <b>entirely separate OS process</b> (its own memory + V8). It can run <b>any program</b>
        — ffmpeg, a python script, a shell command — not just Node. Parent and child are fully isolated and talk
        only by <b>passing messages (IPC)</b>. Step through to see it.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="threecol" style={{ marginTop: 18 }}>
        <div className="def"><span className="qtype t3 a">spawn()</span><p><b>Streams</b> output as it arrives. Best for large output or long-running programs (ffmpeg, a python script).</p></div>
        <div className="def"><span className="qtype t3 b">exec()</span><p><b>Buffers</b> all output, returns it at the end. Best for short shell commands with small output.</p></div>
        <div className="def"><span className="qtype t3 c">fork()</span><p>Special case: spawn <b>another Node.js script</b> with a ready-made <code>message</code> channel between parent &amp; child.</p></div>
      </div>

      <pre className="code big-code">
{`const { spawn, exec, fork } = require('child_process');

exec('ls -la', (err, stdout) => console.log(stdout));        // shell command
const ff = spawn('ffmpeg', ['-i', 'in.mp4', 'out.avi']);     // external program
ff.stdout.on('data', d => console.log(\`progress: \${d}\`));    // stream output

const child = fork('worker.js');     // another Node script + IPC channel
child.send({ task: 'go' });          // message to child (copied)
child.on('message', (m) => console.log('from child:', m));`}
      </pre>
    </div>
  )
}
