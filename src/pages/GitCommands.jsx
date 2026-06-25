import { useState } from 'react'
import Faq from '../Faq.jsx'

// The 4 areas your changes live in, left → right.
const AREAS = [
  { key: 'working', icon: '💻', name: 'Working Directory', sub: 'your files — where you edit' },
  { key: 'staging', icon: '📦', name: 'Staging Area', sub: 'changes marked for the next commit' },
  { key: 'local', icon: '📚', name: 'Local Repo', sub: 'commits saved on your machine' },
  { key: 'remote', icon: '☁️', name: 'Remote (GitHub)', sub: 'shared repo in the cloud' },
]
const ORDER = ['working', 'staging', 'local', 'remote']

// Commands that MOVE changes between areas (the interactive part).
const FLOWS = [
  { cmd: 'git add', from: 'working', to: 'staging', desc: 'Stage changes — mark which edited files go into the next commit.' },
  { cmd: 'git commit', from: 'staging', to: 'local', desc: 'Save the staged changes as a commit (a snapshot) in your local repo.' },
  { cmd: 'git push', from: 'local', to: 'remote', desc: 'Upload your local commits to the remote (e.g. GitHub) to share them.' },
  { cmd: 'git fetch', from: 'remote', to: 'local', desc: 'Download new commits from the remote into your local repo — without changing your files yet.' },
  { cmd: 'git pull', from: 'remote', to: 'working', desc: 'fetch + merge: download remote commits AND update your working files. (= git fetch + git merge)' },
  { cmd: 'git clone', from: 'remote', to: 'working', desc: 'Copy an entire remote repo onto your machine (first-time setup).' },
  { cmd: 'git checkout', from: 'local', to: 'working', desc: 'Switch branch/commit — updates your working files to match it. (newer: git switch)' },
  { cmd: 'git reset', from: 'staging', to: 'working', desc: 'Unstage changes — move them back out of the staging area.' },
  { cmd: 'git restore', from: 'local', to: 'working', desc: 'Discard edits in your working files, restoring them from the last commit.' },
]

// Full cheat-sheet grouped by purpose.
const CHEAT = [
  { group: '⚙️ Setup', items: [
    ['git init', 'turn a folder into a git repo'],
    ['git clone <url>', 'copy a remote repo to your machine'],
    ['git config user.name "X"', 'set your name for commits'],
  ] },
  { group: '📸 Everyday (snapshot)', items: [
    ['git status', 'see what changed / what’s staged'],
    ['git add <file>  ·  git add .', 'stage a file / everything'],
    ['git commit -m "msg"', 'save staged changes as a commit'],
    ['git diff', 'see exact line changes (unstaged)'],
    ['git restore <file>', 'discard changes to a file'],
  ] },
  { group: '🌿 Branching', items: [
    ['git branch', 'list branches'],
    ['git branch <name>', 'create a branch'],
    ['git switch <name>  (or checkout)', 'move to a branch'],
    ['git switch -c <name>', 'create AND switch'],
    ['git merge <name>', 'merge another branch into this one'],
  ] },
  { group: '☁️ Remote (GitHub)', items: [
    ['git remote add origin <url>', 'connect to a remote repo'],
    ['git push -u origin main', 'upload commits (first time)'],
    ['git push', 'upload new commits'],
    ['git pull', 'download + merge remote changes'],
    ['git fetch', 'download remote changes (no merge)'],
  ] },
  { group: '↩️ Undo', items: [
    ['git reset <file>', 'unstage a file'],
    ['git reset --hard', 'discard ALL local changes ⚠️'],
    ['git revert <commit>', 'undo a commit with a new commit (safe)'],
    ['git stash', 'temporarily shelve your changes'],
    ['git stash pop', 'bring shelved changes back'],
  ] },
  { group: '🔍 Inspect', items: [
    ['git log --oneline', 'see commit history'],
    ['git show <commit>', 'see what a commit changed'],
    ['git diff main..dev', 'compare two branches'],
    ['git blame <file>', 'who changed each line'],
  ] },
]

function Flow({ sel }) {
  const fromI = ORDER.indexOf(sel.from)
  const toI = ORDER.indexOf(sel.to)
  const dir = toI > fromI ? 'forward' : 'back'
  return (
    <div className="git-flow">
      {AREAS.map((a, i) => {
        const isFrom = a.key === sel.from
        const isTo = a.key === sel.to
        const between = (i > Math.min(fromI, toI) && i < Math.max(fromI, toI))
        return (
          <div key={a.key} className="git-area-wrap">
            <div className={'git-area' + (isFrom ? ' from' : '') + (isTo ? ' to' : '') + (between ? ' between' : '')}>
              <div className="git-area-icon">{a.icon}</div>
              <div className="git-area-name">{a.name}</div>
              <div className="git-area-sub">{a.sub}</div>
              {isFrom && <div className="git-badge from-b">from</div>}
              {isTo && <div className="git-badge to-b">to</div>}
            </div>
            {i < AREAS.length - 1 && (
              <div className={'git-arrow' + (between || i === Math.min(fromI, toI) ? ' active ' + dir : '')}>
                {dir === 'forward' ? '▶' : '◀'}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

const FAQ = [
  { q: 'What are the staging area and the 4 git areas?',
    a: <p>Your changes move through 4 places: <b>Working Directory</b> (your files) → <b>Staging Area</b> (changes you’ve marked with <code>git add</code>) → <b>Local Repo</b> (committed snapshots) → <b>Remote</b> (GitHub). The staging area lets you choose <i>exactly</i> which changes go into the next commit.</p> },
  { q: 'git fetch vs git pull?',
    a: <p><b>fetch</b> only downloads remote commits into your local repo — your working files are untouched. <b>pull</b> = fetch <i>plus</i> merge, so it also updates your files. Use fetch when you want to look before merging.</p> },
  { q: 'git merge vs git rebase?',
    a: <p>Both combine branches. <b>merge</b> creates a merge commit, keeping the full history (safe, common). <b>rebase</b> replays your commits on top of another branch for a straight, clean line of history (tidier, but rewrites commits — avoid on shared branches).</p> },
  { q: 'git reset vs git revert?',
    a: <p><b>revert</b> undoes a commit by making a <b>new</b> commit — safe for shared/pushed history. <b>reset</b> moves the branch pointer back, erasing commits — fine locally, dangerous if already pushed. Rule: <b>revert</b> for public history, <b>reset</b> only for local.</p> },
  { q: 'What is HEAD?',
    a: <p><b>HEAD</b> is a pointer to "where you are now" — usually the latest commit of your current branch. When you commit, HEAD moves forward; when you switch branches, HEAD moves to that branch’s tip.</p> },
]

export default function GitCommands() {
  const [sel, setSel] = useState(FLOWS[0])
  return (
    <div>
      <h1><span className="node">Git Commands</span> — how changes move between areas</h1>
      <div className="sub">
        Git keeps your work in <b>4 areas</b>. Almost every command just <b>moves changes</b> from one area to another.
        Click a command to see which areas it touches — then use the full cheat-sheet below.
      </div>

      <div className="git-cmd-bar">
        {FLOWS.map((f) => (
          <button key={f.cmd} className={'git-cmd-btn' + (sel.cmd === f.cmd ? ' active' : '')} onClick={() => setSel(f)}>
            {f.cmd}
          </button>
        ))}
      </div>

      <Flow sel={sel} />
      <div className="git-desc"><code>{sel.cmd}</code> — {sel.desc}</div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>📋 Full command cheat-sheet</h2>
      <div className="git-cheat">
        {CHEAT.map((c) => (
          <div key={c.group} className="git-cheat-card">
            <h3>{c.group}</h3>
            {c.items.map(([cmd, desc]) => (
              <div key={cmd} className="git-cheat-row">
                <code>{cmd}</code>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🔁 The everyday workflow</h2>
      <pre className="code big-code">
{`# 1. start a feature
git switch -c feature/login        # create + switch to a branch

# 2. make changes, then save them
git add .                          # working → staging
git commit -m "add login form"     # staging → local repo

# 3. share them
git push -u origin feature/login   # local → remote (GitHub)

# 4. later: get teammates' changes
git switch main
git pull                           # remote → your files`}
      </pre>

      <Faq items={FAQ} />
    </div>
  )
}
