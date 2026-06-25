import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

const FAQ = [
  { q: 'Why does JavaScript use JIT instead of AOT?',
    a: <p>Three reasons: (1) JS is shipped as <b>text to unknown devices</b>, so it can’t be pre-compiled for a specific CPU — the engine must compile it on each device. (2) Web pages must <b>start instantly</b>, so JS interprets first instead of waiting for full compilation. (3) JS is <b>dynamically typed</b> — types are only known at runtime — so JIT optimizes hot code using the <i>real</i> types it sees while running. AOT can’t do any of that.</p> },
  { q: 'What’s the difference between AOT and JIT?',
    a: <p><b>AOT (Ahead-Of-Time)</b> compiles the whole program to machine code <b>before</b> it runs (instant start, can’t adapt) — used by C, C++, Rust, Go. <b>JIT (Just-In-Time)</b> compiles the busy parts <b>while</b> it runs (slower start, adapts to real usage) — used by JavaScript, Java, C#. The only real difference is <b>when</b> the compilation happens.</p> },
  { q: 'What do “compile time”, “runtime” and “execution time” mean?',
    a: <p><b>Compile time</b> = before the program runs, while the code is being translated/checked. <b>Runtime</b> = while the program is actually running. <b>Execution time</b> usually means the same as runtime — <i>but</i> it can also mean <b>how long</b> something took to run (a speed measurement, e.g. “240 ms”). Context tells you which.</p> },
  { q: 'Why does V8 split code into tokens first?',
    a: <p>Your code starts as one long string of characters. Tokenizing finds the boundaries and <b>labels each piece</b> (keyword, name, number, symbol) — like splitting a sentence into words. You can’t understand the grammar (build the AST) until you’ve split the text into “words” first. It breaks one hard job into two easy ones.</p> },
  { q: 'What is the AST for?',
    a: <p>The AST (Abstract Syntax Tree) captures the <b>structure/meaning</b> of the code — what’s inside what. A flat list of tokens can’t show that “a + b” is the thing being returned; the tree makes those relationships clear, which every later step (bytecode, optimization) needs.</p> },
  { q: 'Why are there two compilers (Ignition + TurboFan)?',
    a: <p><b>Ignition</b> (the interpreter) makes bytecode quickly so your code <b>starts fast</b>. <b>TurboFan</b> (the optimizing compiler) turns the <b>hot</b> functions into fast machine code <b>while running</b>. Two tools = fast startup AND fast steady-state speed.</p> },
  { q: 'What is deoptimization?',
    a: <p>The optimized machine code is built on <b>assumptions</b> (e.g. “a and b are always numbers”). If an assumption later breaks (you pass strings), V8 <b>throws away</b> the fast code and falls back to safe bytecode — otherwise it would give a wrong answer. That’s why feeding a function consistent types keeps it fast.</p> },
]

const PIPELINE = ['Source', 'Tokens', 'AST', 'Bytecode', 'Run + Watch', 'Optimize', 'Machine Code']

// One tiny program, followed through the whole engine.
const STEPS = [
  { stage: 0, kind: 'source',
    narrator: '✍️ This is the JavaScript you wrote. But a CPU cannot read text like this — it only understands machine code (raw 1s and 0s). So V8 (the engine inside Node.js and Chrome) has to translate it. Let’s follow exactly how, step by step.',
    why: 'A CPU can’t run text. Everything that follows exists for one goal: turn this readable text into something the CPU can run — fast.' },

  { stage: 1, kind: 'tokens',
    narrator: '🔤 STEP 1 — Tokenizing (also called scanning). V8 reads your code text left-to-right and chops it into tiny meaningful pieces called TOKENS: keywords, names, numbers, symbols. It’s like splitting a sentence into individual words.',
    why: 'Tokens exist so the engine can find and label the individual pieces of your code first — because you can’t understand the grammar (the AST) until you’ve split the text into "words". It breaks one hard job (raw text → meaning) into two easy ones.' },

  { stage: 2, kind: 'ast',
    narrator: '🌳 STEP 2 — Parsing into an AST. V8 arranges those tokens into a TREE that captures the MEANING of the code — the Abstract Syntax Tree (AST). For example "return a + b" becomes a "+" node with two branches: a and b. The tree, not the text, is what V8 works with from here.',
    why: 'The AST exists to capture STRUCTURE — what’s inside what, and what depends on what. A flat list of tokens can’t show that "a + b" is the thing being returned. The tree makes those relationships clear, which every later step needs.' },

  { stage: 3, kind: 'bytecode',
    narrator: '📜 STEP 3 — Bytecode. A tree still can’t run. V8’s interpreter, called IGNITION, walks the AST and turns it into BYTECODE: simple, numbered, step-by-step instructions. Bytecode is quick to produce — so your program can START running almost immediately (fast startup).',
    why: 'Bytecode exists so your code can start running FAST. Compiling straight to machine code would be slow to produce; bytecode is a quick, simple middle-form — easy to make and easy to run line by line.' },

  { stage: 4, kind: 'exec',
    narrator: '▶️ STEP 4 — Run & watch. Ignition now EXECUTES the bytecode one instruction at a time (this is "interpreting"). While it runs, a built-in PROFILER quietly watches: which functions get called over and over? Those are called "hot".',
    why: 'Profiling exists so the engine knows WHICH code is worth optimizing. Compiling code to machine code costs time — there’s no point doing it for code that runs once. So V8 only optimizes the parts that run a lot.' },

  { stage: 5, kind: 'optimize',
    narrator: '🔥 STEP 5 — Optimize the hot code. Our add() was called thousands of times → it’s HOT. V8’s optimizing compiler, TURBOFAN, takes that function and compiles it into super-fast MACHINE CODE. To go fast it makes ASSUMPTIONS from what it saw — e.g. "a and b have always been numbers".',
    why: 'Optimizing only HOT code exists because machine-code compilation is expensive. You spend that cost where it pays off most — the busy functions — and leave rarely-used code as cheap bytecode.' },

  { stage: 6, kind: 'machine',
    narrator: '⚡ STEP 6 — Machine code. Now add() runs as real CPU instructions — no interpreting, extremely fast. THIS two-part trick — start interpreted (fast to begin), then compile the hot parts to machine code (fast to run) — is exactly what "JIT" means: Just-In-Time compilation. Compile while the program runs, only where it pays off.',
    why: 'Machine code exists because it’s the ONLY thing the CPU runs directly — no more translating. That’s the fastest your code can possibly go. The whole pipeline existed to reach this point for the code that matters.' },

  { stage: 6, kind: 'deopt', warn: true,
    narrator: '⚠️ PLOT TWIST — Deoptimization. Later you call add("x", "y") with STRINGS. The assumption ("always numbers") just broke — now "+" means join text, not add! So V8 THROWS AWAY the optimized machine code and falls back to bytecode. 👉 Lesson: feeding a function consistent types keeps it fast.',
    why: 'Deoptimization exists as a safety net. The fast machine code only works IF its assumptions hold. If they break, V8 must fall back to safe bytecode — otherwise it would give a wrong answer. Correctness beats speed.' },
]

const SOURCE = `function add(a, b) {
  return a + b;
}

add(1, 2);   // called many times…`

const TOKENS = ['function', 'add', '(', 'a', ',', 'b', ')', '{', 'return', 'a', '+', 'b', ';', '}']

const BYTECODE = `// Ignition bytecode for: return a + b
Ldar  a       // load 'a' into the accumulator
Add   b       // add 'b' to it
Return        // return the result`

const MACHINE = `; TurboFan optimized machine code (x86-ish)
mov  rax, [a]   ; put a in a CPU register
add  rax, [b]   ; add b  (assumes numbers!)
ret             ; return`

function AstTree() {
  return (
    <div className="ast">
      <div className="ast-node root">FunctionDeclaration · "add"</div>
      <div className="ast-children">
        <div className="ast-branch">
          <div className="ast-node">params</div>
          <div className="ast-children">
            <div className="ast-node leaf">a</div>
            <div className="ast-node leaf">b</div>
          </div>
        </div>
        <div className="ast-branch">
          <div className="ast-node">ReturnStatement</div>
          <div className="ast-children">
            <div className="ast-branch">
              <div className="ast-node op">BinaryExpression&nbsp;"+"</div>
              <div className="ast-children">
                <div className="ast-node leaf">Identifier a</div>
                <div className="ast-node leaf">Identifier b</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StageData(s) {
  switch (s.kind) {
    case 'source':
      return <div><div className="stage-tag">📄 What you wrote (text)</div><pre className="code">{SOURCE}</pre></div>
    case 'tokens':
      return (
        <div>
          <div className="stage-tag">🔤 Tokens (the code split into pieces)</div>
          <div className="token-row">{TOKENS.map((t, i) => <span key={i} className="token">{t}</span>)}</div>
        </div>
      )
    case 'ast':
      return <div><div className="stage-tag">🌳 AST (a tree of the code’s meaning)</div><AstTree /></div>
    case 'bytecode':
      return <div><div className="stage-tag">📜 Bytecode (simple numbered steps — Ignition)</div><pre className="code">{BYTECODE}</pre></div>
    case 'exec':
      return (
        <div>
          <div className="stage-tag">▶️ Interpreting + profiling</div>
          <div className="exec-box">
            <div className="exec-line">add(1, 2) → 3 ✓</div>
            <div className="exec-line dim">add(3, 4) → 7 ✓</div>
            <div className="exec-line dim">add(5, 6) → 11 ✓ … ×1000s</div>
            <div className="profiler">👀 Profiler: <b>add()</b> is HOT 🔥 (called 5,000+ times)</div>
          </div>
        </div>
      )
    case 'optimize':
      return (
        <div>
          <div className="stage-tag">🔥 TurboFan optimizing the hot function</div>
          <div className="assume-box">
            <div className="assume-head">TurboFan’s assumptions (to go fast):</div>
            <div className="assume-item">✓ a is always a <b>number</b></div>
            <div className="assume-item">✓ b is always a <b>number</b></div>
            <div className="assume-note">→ compile a fast number-only version</div>
          </div>
        </div>
      )
    case 'machine':
      return <div><div className="stage-tag">⚡ Optimized machine code (runs on the CPU)</div><pre className="code machine">{MACHINE}</pre></div>
    case 'deopt':
      return (
        <div>
          <div className="stage-tag warn">⚠️ Deoptimization</div>
          <div className="deopt-box">
            <div className="deopt-call">add(<b>"x"</b>, <b>"y"</b>) → "xy"</div>
            <div className="deopt-break">💥 assumption "always numbers" BROKE</div>
            <div className="deopt-arrow">↓</div>
            <div className="deopt-fallback">🗑️ discard machine code → fall back to <b>bytecode</b></div>
          </div>
        </div>
      )
    default: return null
  }
}

export default function JITEngine() {
  return (
    <div>
      <h1><span className="node">JIT &amp; V8</span> — how your JavaScript becomes machine code</h1>
      <div className="sub">
        Your CPU can’t read JavaScript text — it only runs machine code. <b>V8</b> (the engine in Node.js &amp; Chrome)
        translates your code in stages: <b>text → tokens → AST → bytecode → machine code</b>. Step through and watch
        the data transform at every stage.
      </div>

      <Stepper steps={STEPS}>{(s) => (
        <>
          <div className="rv-pipeline">
            {PIPELINE.map((p, i) => (
              <div key={p} className={'rv-stage' + (s.stage === i ? ' active' : '') + (s.stage > i ? ' done' : '') + (s.warn && i === 6 ? ' warn' : '')}>
                <span className="rv-stage-num">{i + 1}</span> {p}
                {i < PIPELINE.length - 1 && <span className="rv-stage-arrow">→</span>}
              </div>
            ))}
          </div>

          <div className="panel jit-stage">
            <StageData {...s} />
          </div>

          {s.why && (
            <div className="why-note">
              <span className="why-badge">💡 Why this step exists</span>
              <p>{s.why}</p>
            </div>
          )}
        </>
      )}</Stepper>

      {/* the two compilers */}
      <h2 className="ref-title" style={{ marginTop: 26 }}>🧩 The two key players inside V8</h2>
      <div className="ref-grid">
        <div className="ref-card" style={{ borderTopColor: '#3fb950' }}>
          <h3>📜 Ignition — the Interpreter</h3>
          <p>Turns the AST into <b>bytecode</b> and runs it line by line. It’s <b>quick to start</b> but slower to run. Job: get your code going <b>immediately</b>, without waiting for full compilation.</p>
        </div>
        <div className="ref-card" style={{ borderTopColor: '#f0883e' }}>
          <h3>⚡ TurboFan — the Optimizing Compiler</h3>
          <p>Watches for <b>hot</b> (frequently-run) functions and compiles them to fast <b>machine code</b>, using assumptions about your data types. Slower to produce, but <b>much faster</b> to run.</p>
        </div>
      </div>

      {/* AOT vs JIT */}
      <h2 className="ref-title" style={{ marginTop: 22 }}>🆚 AOT vs JIT — the key difference is WHEN code becomes machine code</h2>

      <div className="aaj-grid">
        {/* AOT column */}
        <div className="aaj-col aot">
          <div className="aaj-head">🏭 AOT — compile FIRST, run later</div>
          <div className="aaj-flow">
            <div className="aaj-step">✍️ You write the code</div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step hot">🔨 Compiler turns ALL of it into machine code <span className="aaj-when">— happens now, before running</span></div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step">📦 You ship the finished machine-code program</div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step ok">🚀 User runs it → starts INSTANTLY (already machine code)</div>
          </div>
          <div className="aaj-tags"><span>✅ instant start</span><span>❌ can’t adapt</span><span>C · C++ · Rust · Go</span></div>
        </div>

        {/* JIT column */}
        <div className="aaj-col jit">
          <div className="aaj-head">⚡ JIT — ship code, compile WHILE running</div>
          <div className="aaj-flow">
            <div className="aaj-step">✍️ You write the code</div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step">📦 You ship the code as-is (still text) + an engine</div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step">▶️ User runs it → engine starts interpreting right away</div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step hot">🔥 Engine compiles the HOT parts to machine code <span className="aaj-when">— while it runs</span></div>
            <div className="aaj-down">▼</div>
            <div className="aaj-step ok">⚡ Gets faster the longer it runs (warms up)</div>
          </div>
          <div className="aaj-tags"><span>🐢 slower start</span><span>✅ adapts to real use</span><span>JavaScript · Java · C#</span></div>
        </div>
      </div>

      <div className="defs" style={{ marginTop: 14 }}>
        <div className="def">
          <span className="qtype micro-badge">EVERYDAY ANALOGY</span>
          <p><b>AOT</b> = translate a whole book into another language <b>before</b> giving it to the reader — they read instantly, but the translation is fixed. <b>JIT</b> = a live interpreter translating <b>as someone speaks</b> — slower to start, but adapts to what’s actually said.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">WHY JS USES JIT</span>
          <p>JavaScript is sent as <b>text</b> to many different devices and its types change at runtime. JIT lets it <b>start immediately anywhere</b> and then speed up the hot paths using what it learns while running — without you shipping a separate compiled build per platform.</p>
        </div>
      </div>

      {/* simple analogy for freshers */}
      <h2 className="ref-title" style={{ marginTop: 22 }}>🧠 Simple analogy (each pipeline stage)</h2>
      <table className="cmp-table">
        <thead><tr><th>Stage</th><th>What it is</th><th>Everyday analogy</th></tr></thead>
        <tbody>
          <tr><td>Source code</td><td>The text you typed</td><td>A recipe written in plain English</td></tr>
          <tr><td>Tokens</td><td>Code split into pieces</td><td>The recipe split into individual words</td></tr>
          <tr><td>AST</td><td>A tree of the code’s meaning</td><td>The recipe organised into clear, structured steps</td></tr>
          <tr><td>Bytecode</td><td>Simple numbered instructions</td><td>Following the steps slowly, reading each one</td></tr>
          <tr><td>Machine code</td><td>Direct CPU instructions</td><td>Muscle memory — doing it instantly without reading</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">WHY "JUST-IN-TIME"?</span>
          <p>Old languages compile <b>everything</b> to machine code <i>before</i> running (slow to start). Pure interpreters never compile (slow to run). JIT does <b>both</b>: interpret first for a fast start, then compile the <b>hot parts</b> to machine code <i>while running</i> — best of both worlds.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PRACTICAL TIP</span>
          <p>Keep variable types <b>consistent</b> (don’t pass numbers sometimes and strings other times to the same function). Stable types let TurboFan keep its fast machine code instead of <b>deoptimizing</b> back to slow bytecode.</p>
        </div>
      </div>

      <div className="order-recap" style={{ marginTop: 14 }}>
        <b>The pipeline:</b>
        <span className="task t-sync">source text</span> →
        <span className="task t-nexttick">tokens</span> →
        <span className="task t-promise">AST</span> →
        <span className="task t-timeout">bytecode (Ignition)</span> →
        <span className="task t-io">run + profile</span> →
        <span className="task t-immediate">machine code (TurboFan)</span>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
