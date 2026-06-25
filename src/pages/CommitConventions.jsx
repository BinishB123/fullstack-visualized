import { useState } from 'react'
import Faq from '../Faq.jsx'

const TYPES = [
  { t: 'feat', d: 'a new feature', bump: 'minor' },
  { t: 'fix', d: 'a bug fix', bump: 'patch' },
  { t: 'docs', d: 'documentation only', bump: '—' },
  { t: 'style', d: 'formatting, no code change', bump: '—' },
  { t: 'refactor', d: "code change, not a fix/feature", bump: '—' },
  { t: 'perf', d: 'a performance improvement', bump: 'patch' },
  { t: 'test', d: 'adding or fixing tests', bump: '—' },
  { t: 'chore', d: 'build, tooling, deps', bump: '—' },
]

function Builder() {
  const [type, setType] = useState('feat')
  const [scope, setScope] = useState('auth')
  const [desc, setDesc] = useState('add OTP verification')
  const [breaking, setBreaking] = useState(false)

  const head = `${type}${scope ? `(${scope})` : ''}${breaking ? '!' : ''}: ${desc || '...'}`

  return (
    <div className="cc-builder">
      <div className="cc-form">
        <label>Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((x) => <option key={x.t} value={x.t}>{x.t} — {x.d}</option>)}
          </select>
        </label>
        <label>Scope <span className="dim">(optional)</span>
          <input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="e.g. auth, cart" />
        </label>
        <label>Description
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="short summary" />
        </label>
        <label className="cc-check">
          <input type="checkbox" checked={breaking} onChange={(e) => setBreaking(e.target.checked)} />
          Breaking change?
        </label>
      </div>
      <div className="cc-result">
        <div className="cc-result-label">Your conventional commit message:</div>
        <pre className="code">{head}{breaking ? '\n\nBREAKING CHANGE: describe what breaks' : ''}</pre>
        <div className="cc-bump">
          → version bump: <b>{breaking ? 'MAJOR (1.0.0 → 2.0.0)' : type === 'feat' ? 'MINOR (1.0.0 → 1.1.0)' : ['fix', 'perf'].includes(type) ? 'PATCH (1.0.0 → 1.0.1)' : 'none'}</b>
        </div>
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'What were the "questions" when I ran git commit at work?',
    a: <p>That was <b>Commitizen</b> — an interactive tool that prompts you (type? scope? description?) and assembles a standard <b>Conventional Commit</b> message like <code>feat(auth): add login</code>. You run it with <code>npx cz</code> or <code>git cz</code>.</p> },
  { q: 'What is a git hook?',
    a: <p>A script git runs <b>automatically</b> at a certain moment. The <code>commit-msg</code> hook runs <i>when you commit</i> and can <b>validate</b> your message (reject bad ones). <b>Husky</b> is the tool that manages these hooks for you.</p> },
  { q: 'What is commitlint?',
    a: <p>A linter for <b>commit messages</b>. Run from the <code>commit-msg</code> hook, it checks your message follows the convention and <b>rejects the commit</b> if it doesn’t (e.g. plain "fixed stuff" is blocked).</p> },
  { q: 'Why do companies enforce this?',
    a: <p>Structured commits enable automation: <b>auto-generated changelogs</b>, <b>automatic version bumping</b> (semantic versioning), and a <b>readable history</b> everyone can scan. Consistency across the whole team comes for free.</p> },
  { q: 'Conventional Commits vs Semantic Versioning?',
    a: <p>They pair up. Commit <b>types</b> drive the version bump: <code>fix</code> → patch (x.x.<b>1</b>), <code>feat</code> → minor (x.<b>1</b>.x), a <b>breaking change</b> → major (<b>2</b>.x.x). Tools like semantic-release read your commits and bump + publish automatically.</p> },
]

export default function CommitConventions() {
  return (
    <div>
      <h1><span className="node">Commit Conventions</span> — the “questions” when you commit</h1>
      <div className="sub">
        Ever had <code>git commit</code> ask you a series of questions (type? scope? description?) at work? That’s
        <b> Commitizen</b> guiding you to write a <b>Conventional Commit</b>, enforced by <b>git hooks</b>. Here’s how it
        all works — and how to set it up &amp; customize.
      </div>

      <h2 className="ref-title">🛠️ Try it — build a conventional commit</h2>
      <Builder />

      <h2 className="ref-title" style={{ marginTop: 26 }}>📋 The format &amp; commit types</h2>
      <pre className="code big-code">{`<type>(<scope>): <short description>

[optional body]

[optional footer — e.g. BREAKING CHANGE: ...]`}</pre>
      <table className="cmp-table" style={{ marginTop: 12 }}>
        <thead><tr><th>Type</th><th>Used for</th><th>Version bump</th></tr></thead>
        <tbody>
          {TYPES.map((x) => <tr key={x.t}><td><code>{x.t}</code></td><td>{x.d}</td><td>{x.bump}</td></tr>)}
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🪝 How it’s enforced — git hooks</h2>
      <div className="cc-hookflow">
        <div className="cc-hstep">⌨️ <b>git commit</b><span>you write a message</span></div>
        <div className="cc-harrow">→</div>
        <div className="cc-hstep">🪝 <b>commit-msg hook</b><span>Husky runs it automatically</span></div>
        <div className="cc-harrow">→</div>
        <div className="cc-hstep">🔍 <b>commitlint</b><span>checks the format</span></div>
        <div className="cc-harrow">→</div>
        <div className="cc-hstep cc-pass">✅ valid → commit saved</div>
        <div className="cc-hstep cc-fail">❌ invalid → rejected</div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🧰 The tools involved</h2>
      <table className="cmp-table">
        <thead><tr><th>Tool</th><th>Role</th></tr></thead>
        <tbody>
          <tr><td>Conventional Commits</td><td>the <b>standard/format</b> being followed</td></tr>
          <tr><td>Commitizen (<code>cz</code>)</td><td>the <b>interactive prompt</b> (the questions you saw)</td></tr>
          <tr><td>commitlint</td><td><b>validates</b> messages, rejects bad ones</td></tr>
          <tr><td>Husky</td><td>runs the <b>git hooks</b> that trigger the above</td></tr>
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>⚙️ Setup (in any project)</h2>
      <pre className="code big-code">
{`# 1. install the tools
npm i -D commitizen cz-conventional-changelog husky \\
        @commitlint/cli @commitlint/config-conventional

# 2. tell commitizen which format to use  (package.json)
#    "config": { "commitizen": { "path": "cz-conventional-changelog" } }

# 3. commitlint config
echo "export default { extends: ['@commitlint/config-conventional'] };" > commitlint.config.js

# 4. enable husky + add the validation hook
npx husky init
echo 'npx --no -- commitlint --edit $1' > .husky/commit-msg

# now commit interactively:
npx cz          # ← the question-based prompt`}
      </pre>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🎨 Customize it</h2>
      <div className="defs">
        <div className="def">
          <span className="qtype micro-badge">ADD / CHANGE RULES</span>
          <p>Edit <code>commitlint.config.js</code>. Example: require a scope, set a max header length, or limit allowed types:</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">CUSTOM PROMPT</span>
          <p>Swap <code>cz-conventional-changelog</code> for <code>cz-customizable</code> to define your OWN questions, types, and scopes in a config file — tailoring the prompt to your team.</p>
        </div>
      </div>
      <pre className="code big-code">
{`// commitlint.config.js — customizing the rules
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-empty': [2, 'never'],          // scope is REQUIRED (2 = error)
    'header-max-length': [2, 'always', 72],
    'type-enum': [2, 'always',
      ['feat', 'fix', 'docs', 'chore', 'refactor', 'test', 'hotfix'], // your own list
    ],
  },
}`}
      </pre>

      <div className="defs" style={{ marginTop: 8 }}>
        <div className="def">
          <span className="qtype micro-badge">HOW TO ADOPT THIS PATTERN</span>
          <p>The general recipe for any "team workflow" tool: pick a <b>standard</b> (here, Conventional Commits) → add a <b>tool to follow it</b> (Commitizen) → add a <b>git hook to enforce it</b> (Husky + commitlint) → document it in the README so the whole team is consistent.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">RELATED HOOKS TO EXPLORE</span>
          <p><code>pre-commit</code> (run lint/tests before a commit), <code>pre-push</code> (run the full test suite before pushing), <code>prepare-commit-msg</code> (auto-launch the prompt). All managed the same way via Husky.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
