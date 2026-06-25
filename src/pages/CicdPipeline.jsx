import { useState } from 'react'
import Stepper from '../Stepper.jsx'
import Faq from '../Faq.jsx'

// ===== Scenario comparison: what deploys WHERE =====
const SCENARIOS = {
  dev: {
    title: 'Merge a feature into dev',
    merge: 'feature/login  →  dev',
    trigger: 'push to dev',
    cond: "if: github.ref == 'refs/heads/dev'",
    job: 'deploy-to-dev',
    env: '🟦 DEV / Staging server',
    url: 'dev.myapp.com',
    who: 'Testers / QA verify it here — NOT real users',
    color: '#388bfd',
  },
  prod: {
    title: 'Merge dev into main (production)',
    merge: 'dev  →  main',
    trigger: 'push to main',
    cond: "if: github.ref == 'refs/heads/main'",
    job: 'deploy-to-prod',
    env: '🟥 PRODUCTION server',
    url: 'myapp.com',
    who: 'REAL USERS see it live 🌍',
    color: '#f85149',
  },
}

function ScenarioSwitcher() {
  const [sc, setSc] = useState('dev')
  const d = SCENARIOS[sc]
  return (
    <div>
      <div className="mode-switch">
        <button className={'mode-btn' + (sc === 'dev' ? ' active' : '')} onClick={() => setSc('dev')}
                style={sc === 'dev' ? { borderColor: '#388bfd', color: '#79c0ff' } : null}>
          🟦 Merge → dev
        </button>
        <button className={'mode-btn' + (sc === 'prod' ? ' active' : '')} onClick={() => setSc('prod')}
                style={sc === 'prod' ? { borderColor: '#f85149', color: '#ff7b72' } : null}>
          🟥 Merge dev → main (prod)
        </button>
      </div>

      <div className="scn-flow">
        <div className="scn-step"><div className="scn-k">1. Merge</div><div className="scn-v">{d.merge}</div></div>
        <div className="scn-arrow">→</div>
        <div className="scn-step"><div className="scn-k">2. Trigger</div><div className="scn-v">{d.trigger}</div></div>
        <div className="scn-arrow">→</div>
        <div className="scn-step ci"><div className="scn-k">3. CI (always)</div><div className="scn-v">test + build</div></div>
        <div className="scn-arrow">→</div>
        <div className="scn-step" style={{ borderColor: d.color }}>
          <div className="scn-k">4. CD deploys to</div>
          <div className="scn-v" style={{ color: d.color }}>{d.env}</div>
        </div>
      </div>

      <div className="scn-detail" style={{ borderColor: d.color + '66' }}>
        <div><b>Which deploy job runs:</b> <code>{d.job}</code> &nbsp; (because <code>{d.cond}</code> matches)</div>
        <div><b>Goes live at:</b> {d.url}</div>
        <div><b>Who sees it:</b> {d.who}</div>
      </div>
    </div>
  )
}

// the 5 steps the GitHub runner performs
const RUNNER_STEPS = [
  { key: 'checkout', label: '1. Checkout (get the code)', phase: 'CI' },
  { key: 'install', label: '2. npm install', phase: 'CI' },
  { key: 'test', label: '3. npm test', phase: 'CI' },
  { key: 'build', label: '4. npm run build', phase: 'CI' },
  { key: 'deploy', label: '5. Deploy → SSH to EC2', phase: 'CD' },
]

const STEPS = [
  { machine: null, runner: null, flow: null,
    narrator: 'Three separate machines are involved — most confusion comes from mixing them up. 💻 Your LAPTOP (where you code), ☁️ GITHUB (which runs the pipeline on a temporary "runner" machine), and 🖥️ your EC2 SERVER (where the live app runs). Let’s follow one code change through all three.' },

  { machine: 'laptop', runner: null, flow: null,
    narrator: '1️⃣ On your LAPTOP: you finish a feature and commit it — `git add .` then `git commit -m "feat: ..."`. The code is saved locally on your machine.' },

  { machine: 'laptop', runner: null, flow: 'laptop-github',
    narrator: '2️⃣ You run `git push`. This UPLOADS your code from your laptop → GitHub. ✅ Your job is done here — you could close your laptop now and the rest still happens.' },

  { machine: 'github', runner: null, flow: null,
    narrator: '3️⃣ GitHub DETECTS the push and starts a fresh, temporary RUNNER — a clean Linux machine. ⚠️ Key point: the whole pipeline runs HERE, not on your laptop and not on EC2.' },

  { machine: 'github', runner: 'checkout', flow: null,
    narrator: '⚙️ Runner step 1 — CHECKOUT: the runner started empty, so first it downloads your code onto itself.' },

  { machine: 'github', runner: 'install', flow: null,
    narrator: '⚙️ Runner step 2 — INSTALL: `npm install` downloads all your dependencies onto the runner.' },

  { machine: 'github', runner: 'test', flow: null,
    narrator: '⚙️ Runner step 3 — TEST (this is the "CI" safety check): `npm test` runs your tests. ✅ Pass → continue. ❌ Fail → the pipeline STOPS here and nothing gets deployed (see the note below).' },

  { machine: 'github', runner: 'build', flow: null,
    narrator: '⚙️ Runner step 4 — BUILD (still CI): `npm run build` compiles & bundles your app. This also catches broken imports and syntax errors.' },

  { machine: 'github', runner: 'deploy', flow: 'github-ec2', phase: 'cd',
    narrator: '🚀 Runner step 5 — DEPLOY (this is the "CD" part): the runner connects to your EC2 server over SSH and runs the update commands — git pull, npm install, rebuild, restart.' },

  { machine: 'ec2', runner: null, flow: null,
    narrator: '🖥️ Your EC2 SERVER receives the new code, rebuilds, and restarts the app (e.g. with pm2).' },

  { machine: 'ec2', runner: null, flow: null, good: true,
    narrator: '✅ The site is now LIVE with your change — real users see the new version. All of this happened automatically from ONE `git push` on your laptop. 🎉' },
]

function Machine({ id, icon, title, sub, active, children }) {
  return (
    <div className={'cic-machine' + (active ? ' on' : '')}>
      <div className="cic-m-head">{icon} {title}</div>
      <div className="cic-m-sub">{sub}</div>
      {children}
    </div>
  )
}

function Diagram(s) {
  return (
    <div className="cic-stage">
      <div className="cic-row">
        <Machine id="laptop" icon="💻" title="Your Laptop" sub="where you write code & push from" active={s.machine === 'laptop'} />

        <div className={'cic-link' + (s.flow === 'laptop-github' ? ' on' : '')}>
          {s.flow === 'laptop-github' ? '📦 git push →' : '→'}
        </div>

        <Machine id="github" icon="☁️" title="GitHub" sub="runs the pipeline on a temporary runner" active={s.machine === 'github'}>
          <div className="cic-runner">
            <div className="cic-runner-label">🤖 Runner machine</div>
            {RUNNER_STEPS.map((r) => (
              <div key={r.key} className={'cic-rstep' + (s.runner === r.key ? ' on' : '')}>
                <span className={'cic-phase ' + r.phase.toLowerCase()}>{r.phase}</span>
                {r.label}
              </div>
            ))}
          </div>
        </Machine>

        <div className={'cic-link' + (s.flow === 'github-ec2' ? ' on' : '')}>
          {s.flow === 'github-ec2' ? '🚀 SSH deploy →' : '→'}
        </div>

        <Machine id="ec2" icon="🖥️" title="EC2 Server" sub="where the live app runs" active={s.machine === 'ec2'}>
          {s.good && <div className="cic-live">🟢 LIVE — users see the update</div>}
        </Machine>
      </div>
    </div>
  )
}

const FAQ = [
  { q: 'Where do I push from?',
    a: <p>From <b>your own laptop</b> (your local machine where you write code). <code>git push</code> uploads your code to <b>GitHub</b>. You do NOT push from EC2 or run anything there manually.</p> },
  { q: 'Where does the pipeline actually run?',
    a: <p>On a <b>temporary "runner" machine that GitHub spins up</b> — a fresh, clean Linux box. NOT on your laptop, NOT on EC2. After the run it’s thrown away. This is why you get a consistent, clean environment every time (no "works on my machine").</p> },
  { q: 'How does the runner update EC2 if they’re different machines?',
    a: <p>The deploy step makes the runner <b>connect to EC2 over SSH</b> (using a private key stored in GitHub Secrets) and run the update commands there — git pull, install, restart. The runner is the "middleman" that pushes the code to your server.</p> },
  { q: 'What’s CI vs CD here?',
    a: <p><b>CI</b> = checkout + install + test + build (checking the code is good, on the runner). <b>CD</b> = the deploy step (shipping it to EC2). The CI steps run for everyone; the CD step only runs on the branches you choose (e.g. main/dev).</p> },
  { q: 'What if a test fails?',
    a: <p>The pipeline <b>stops immediately</b> at that step. The build and deploy never run, EC2 is left untouched, and you get a notification. Broken code is blocked <b>before</b> it reaches users — that’s the whole point of CI.</p> },
  { q: 'Can I rename a job (like deploy-dev → deploy-of-dev)?',
    a: <p>Yes — job ids are <b>names you invent</b>, just labels. Rename freely. The only catch: if another job references it with <code>needs: deploy-dev</code>, update that too. The behavior comes from the <b>keys inside</b> the job, not its name.</p> },
  { q: 'Can I change keywords like needs → need?',
    a: <p>No. <code>needs</code>, <code>on</code>, <code>if</code>, <code>steps</code>, <code>runs-on</code> etc. are <b>fixed GitHub keywords</b> — spelling must be exact. <code>need:</code> isn’t recognized → it either errors or is ignored (removing the dependency). Keywords are GitHub’s; only the names YOU invent are flexible.</p> },
  { q: 'What does needs: do?',
    a: <p>By default jobs run <b>in parallel</b>. <code>needs: ci</code> makes a job <b>wait</b> until the <code>ci</code> job finishes and <b>succeeds</b>. If <code>ci</code> fails, the dependent job is <b>skipped</b> — this is what guarantees you only deploy code that passed CI.</p> },
  { q: 'How does GitHub get into my EC2 to deploy?',
    a: <p>Via <b>SSH with a key</b>. You create an SSH key pair, put the <b>public</b> key on EC2 (in <code>~/.ssh/authorized_keys</code>), and store the <b>private</b> key in GitHub <b>Secrets</b>. The deploy action uses the private key to log into EC2 and run your update commands. The key is never in your code.</p> },
  { q: 'What is pm2 and why use it?',
    a: <p><b>pm2</b> is a process manager for Node apps. It keeps your app <b>running in the background</b>, <b>restarts</b> it if it crashes or after a deploy (<code>pm2 restart</code>), and can auto-start it when the server reboots. Without it, your app would stop when you close the SSH session.</p> },
  { q: 'Do I need EC2 to learn CI/CD?',
    a: <p>No. The CI part (test + build) needs no server. For the deploy part, you can use a <b>placeholder echo</b>, or deploy free to <b>Vercel / Netlify / GitHub Pages</b> (a live URL, no server to manage). EC2 is just one deploy target among many.</p> },
]

export default function CicdPipeline() {
  return (
    <div>
      <h1><span className="node">CI/CD Pipeline</span> — from your laptop to a live server</h1>
      <div className="sub">
        What actually happens after you <code>git push</code>? Three machines are involved: <b>your laptop</b> →
        <b> GitHub</b> (runs the pipeline) → <b>EC2</b> (your live server). Step through the whole journey.
      </div>

      <Stepper steps={STEPS}>{(s) => Diagram(s)}</Stepper>

      <div className="cic-failnote">
        ⚠️ <b>What if a test fails?</b> The pipeline <b>stops at that step</b> — build &amp; deploy never run, EC2 is left
        untouched, and you’re notified to fix it. Broken code never reaches your users. <i>That’s the safety net CI gives you.</i>
      </div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>🔀 Scenarios — what deploys WHERE</h2>
      <div className="sub">
        The <b>same pipeline</b> behaves differently based on which branch you merge into. The CI (test+build) is always
        the same — but the <b>deploy target changes</b>. Toggle the two scenarios:
      </div>
      <ScenarioSwitcher />

      <table className="cmp-table" style={{ marginTop: 16 }}>
        <thead><tr><th></th><th>🟦 Merge → dev</th><th>🟥 Merge dev → main</th></tr></thead>
        <tbody>
          <tr><td>What you’re doing</td><td>Bringing a finished feature into dev</td><td>Releasing tested code to production</td></tr>
          <tr><td>Branch it lands on</td><td><code>dev</code></td><td><code>main</code></td></tr>
          <tr><td>CI (test + build)</td><td>✅ runs</td><td>✅ runs</td></tr>
          <tr><td>Deploy job that fires</td><td><code>deploy-to-dev</code></td><td><code>deploy-to-prod</code></td></tr>
          <tr><td>Deploys to</td><td>🟦 Dev / Staging server</td><td>🟥 Production server</td></tr>
          <tr><td>Who sees it</td><td>Testers / QA</td><td>Real users 🌍</td></tr>
          <tr><td>Risk</td><td>Low — safe to test things</td><td>High — be careful, it’s live!</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 16 }}>
        <div className="def">
          <span className="qtype micro-badge">THE 3 MACHINES</span>
          <p><b>💻 Laptop</b> = you write code &amp; push. <b>☁️ GitHub</b> = runs the pipeline on a temporary runner (test + build + deploy). <b>🖥️ EC2</b> = your server that gets the deployed app. They are three <i>different</i> computers.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">CI vs CD</span>
          <p><b>CI</b> (checkout → install → test → build) checks the code is good. <b>CD</b> (the SSH deploy step) ships it to EC2. You write the CD step yourself to automate deployment.</p>
        </div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🧩 The pipeline in code</h2>
      <pre className="code big-code">
{`jobs:
  ci:                              # ===== CI (runs on the GitHub runner) =====
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4        # 1. get the code
      - uses: actions/setup-node@v4      #    set up Node
      - run: npm install                 # 2. install
      - run: npm test                    # 3. test   (fail → STOP ❌)
      - run: npm run build               # 4. build

  # ===== CD scenario 1: merge to dev → deploy to the DEV server =====
  deploy-to-dev:
    needs: ci
    if: github.ref == 'refs/heads/dev'        # ← only when dev updates
    runs-on: ubuntu-latest
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: \${{ secrets.DEV_EC2_HOST }}    # the DEV server
          username: \${{ secrets.EC2_USER }}
          key: \${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /var/www/myapp && git pull origin dev
            npm install && npm run build && pm2 restart myapp

  # ===== CD scenario 2: merge to main → deploy to PRODUCTION =====
  deploy-to-prod:
    needs: ci
    if: github.ref == 'refs/heads/main'       # ← only when main updates
    runs-on: ubuntu-latest
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: \${{ secrets.PROD_EC2_HOST }}   # the PRODUCTION server
          username: \${{ secrets.EC2_USER }}
          key: \${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /var/www/myapp && git pull origin main
            npm install && npm run build && pm2 restart myapp`}
      </pre>

      <h2 className="ref-title" style={{ marginTop: 26 }}>🔑 Keywords vs names YOU invent</h2>
      <div className="sub">
        A workflow has two kinds of words: <b>fixed keywords</b> GitHub defines (can’t change their spelling) and
        <b> names you make up</b> (rename freely).
      </div>
      <table className="cmp-table">
        <thead><tr><th></th><th>🔒 Keywords (GitHub’s — fixed)</th><th>✏️ Names (yours — flexible)</th></tr></thead>
        <tbody>
          <tr><td>Examples</td><td><code>on</code>, <code>jobs</code>, <code>needs</code>, <code>if</code>, <code>steps</code>, <code>runs-on</code>, <code>uses</code>, <code>run</code></td><td>job ids (<code>deploy-dev</code>), step <code>name:</code> labels</td></tr>
          <tr><td>Can you rename it?</td><td>❌ No — must be exact (<code>needs</code> ≠ <code>need</code>)</td><td>✅ Yes — anything valid</td></tr>
          <tr><td>If you misspell it</td><td>Workflow error / line ignored → behavior breaks</td><td>Fine — just keep <code>needs:</code> references matching</td></tr>
          <tr><td>Like a…</td><td>command in a language (say it exactly)</td><td>nickname you gave something</td></tr>
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>🎛️ What controls what (the KEYS, not the name)</h2>
      <div className="sub">Renaming a job changes nothing — behavior comes from the keys inside it.</div>
      <table className="cmp-table">
        <thead><tr><th>Question</th><th>Decided by this key</th><th>NOT by</th></tr></thead>
        <tbody>
          <tr><td><b>When</b> does the workflow start?</td><td><code>on:</code> (the trigger)</td><td>the job name</td></tr>
          <tr><td><b>Whether</b> a job runs</td><td><code>if:</code> (the condition / branch check)</td><td>the job name</td></tr>
          <tr><td><b>In what order</b></td><td><code>needs:</code></td><td>the job name</td></tr>
          <tr><td><b>On which machine</b></td><td><code>runs-on:</code></td><td>the job name</td></tr>
          <tr><td><b>What it actually does</b></td><td><code>steps:</code> / <code>run:</code> / <code>script:</code></td><td>the job name</td></tr>
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>📖 Reading a step — <code>uses</code>, <code>@version</code> &amp; the TWO versions</h2>
      <div className="sub">
        One step can have <b>two version numbers</b> that confuse everyone. Here’s exactly what each part means.
      </div>
      <div className="syntax-box">
        <div className="syntax-code">uses: actions/setup-node<span className="sx-blue">@v4</span></div>
        <div className="syntax-tags">
          <span className="sx-tag">actions = owner</span>
          <span className="sx-tag">setup-node = the action</span>
          <span className="sx-tag blue">@v4 = the ACTION’s version (the installer tool)</span>
        </div>
        <div className="syntax-code" style={{ marginTop: 10 }}>{'  with:'}<br/>{'    node-version: '}<span className="sx-green">22</span></div>
        <div className="syntax-tags">
          <span className="sx-tag green">22 = the NODE.JS version it installs</span>
        </div>
      </div>

      <div className="defs" style={{ marginTop: 12 }}>
        <div className="def">
          <span className="qtype micro-badge">@v4 vs 22 — TWO DIFFERENT THINGS</span>
          <p><b>@v4</b> = the version of the <b>setup-node action</b> (the installer tool). <b>22</b> = the version of <b>Node.js</b> it installs. Like an installer (v4) installing an app (Node 22) — completely independent versions, maintained by different people.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">uses vs run</span>
          <p><b><code>uses:</code></b> = a prebuilt action (has an <code>@version</code>); pass it inputs under <code>with:</code>. <b><code>run:</code></b> = a shell command you write yourself (no version — it’s just a command). The <code>@version</code> only ever appears on <code>uses:</code>.</p>
        </div>
      </div>

      <table className="cmp-table">
        <thead><tr><th>How you pin the action version</th><th>Meaning</th></tr></thead>
        <tbody>
          <tr><td><code>@v4</code></td><td>latest 4.x — gets fixes, never jumps to v5 ⭐ recommended</td></tr>
          <tr><td><code>@v4.0.1</code></td><td>exactly 4.0.1 — never changes</td></tr>
          <tr><td><code>@main</code></td><td>whatever’s on main now — can change/break (avoid)</td></tr>
          <tr><td><code>@&lt;commit-sha&gt;</code></td><td>one frozen snapshot — most secure/reproducible</td></tr>
        </tbody>
      </table>

      <h2 className="ref-title" style={{ marginTop: 22 }}>⚡ Jobs run in PARALLEL — unless you add <code>needs:</code></h2>
      <div className="parallel-demo">
        <div className="pd-col">
          <div className="pd-title">Without <code>needs:</code> → parallel ⚠️</div>
          <div className="pd-bars">
            <div className="pd-bar ci">ci (testing…)</div>
            <div className="pd-bar deploy">deploy (deploying…)</div>
          </div>
          <div className="pd-note bad">❌ deploy runs WHILE ci is still testing — could ship broken code!</div>
        </div>
        <div className="pd-col">
          <div className="pd-title">With <code>needs: ci</code> → sequential ✅</div>
          <div className="pd-bars">
            <div className="pd-bar ci">ci (testing…) ✅</div>
            <div className="pd-bar deploy after">⤷ then deploy (only after ci passes)</div>
          </div>
          <div className="pd-note good">✅ deploy waits for ci. If ci FAILS → deploy is SKIPPED.</div>
        </div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>🖥️ Setting up the EC2 server (the deploy target)</h2>
      <div className="sub">
        Your workflow’s deploy step SSHes into EC2 and updates it. But first the server must be prepared <b>once</b>,
        and GitHub must be allowed to connect. Two parts:
      </div>

      <div className="ec2-parts">
        <div className="ec2-part">
          <div className="ec2-part-title">① Prepare EC2 (one-time, manual)</div>
          <p className="ec2-p">SSH into the server and set it up:</p>
          <pre className="code small-code">{`# install Node, git, and pm2
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git
sudo npm install -g pm2

# get your app + run it
cd /var/www
git clone <your-repo-url> myapp
cd myapp && npm ci && npm run build
pm2 start "npx serve -s dist -l 3000" --name myapp
pm2 save && pm2 startup`}</pre>
        </div>

        <div className="ec2-part">
          <div className="ec2-part-title">② Connect GitHub → EC2 (SSH access)</div>
          <p className="ec2-p">Make an SSH key so the pipeline can log in:</p>
          <pre className="code small-code">{`# 1. create a key pair (on your laptop)
ssh-keygen -t ed25519 -f deploy_key

# 2. add the PUBLIC key on EC2 (allows GitHub in)
echo "<deploy_key.pub contents>" >> ~/.ssh/authorized_keys

# 3. add the PRIVATE key to GitHub Secrets ↓`}</pre>
          <table className="cmp-table" style={{ marginTop: 8 }}>
            <thead><tr><th>GitHub Secret</th><th>Value</th></tr></thead>
            <tbody>
              <tr><td><code>SSH_KEY</code></td><td>the private key (deploy_key)</td></tr>
              <tr><td><code>SSH_USER</code></td><td><code>ubuntu</code></td></tr>
              <tr><td><code>PROD_HOST</code></td><td>your EC2 public IP</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="cic-failnote" style={{ background: '#3fb95012', borderColor: '#3fb95055', color: '#9be8b8' }}>
        🔑 <b>First deploy is manual, the rest are automatic.</b> You set up EC2 once (Part ①). After that, every
        <code> git push</code> → the pipeline SSHes in and runs <code>git pull → build → pm2 restart</code> for you. You never touch EC2 again unless something breaks.
      </div>

      <div className="defs" style={{ marginTop: 14 }}>
        <div className="def">
          <span className="qtype micro-badge">EC2 SECURITY GROUP</span>
          <p>EC2’s firewall must allow: <b>port 22 (SSH)</b> so GitHub can deploy, and <b>port 80/443 or 3000</b> so users can reach the app. Closed ports = failed deploys or an unreachable site.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">NO EC2? FREE ALTERNATIVES</span>
          <p>For learning, you don’t need EC2. Deploy free to <b>Vercel</b>, <b>Netlify</b>, or <b>GitHub Pages</b> — they give a live URL with almost no setup. Or use AWS’s <b>free tier</b> (t2.micro) to practice EC2 for real.</p>
        </div>
      </div>

      <h2 className="ref-title" style={{ marginTop: 26 }}>🔐 The keys &amp; secrets — what each is &amp; where to get it</h2>
      <div className="sub">
        SSH keys come in <b>pairs</b>: a <b>public</b> key (goes on the server — like a lock) and a <b>private</b> key
        (kept secret — like the matching key). Here’s every key/secret, where it comes from, and what it’s for.
      </div>

      <div className="keypair-visual">
        <div className="kp-side">
          <div className="kp-title">🔓 PUBLIC key <span className="dim">(deploy_key.pub)</span></div>
          <div className="kp-where">goes ON the EC2 server</div>
          <div className="kp-loc">~/.ssh/authorized_keys</div>
          <div className="kp-note">safe to share — it’s the “lock”</div>
        </div>
        <div className="kp-link">🔗 a matching pair</div>
        <div className="kp-side">
          <div className="kp-title">🔑 PRIVATE key <span className="dim">(deploy_key)</span></div>
          <div className="kp-where">stored in GitHub Secrets</div>
          <div className="kp-loc">Secret: SSH_KEY</div>
          <div className="kp-note">NEVER share — it’s the “key”</div>
        </div>
      </div>

      <table className="cmp-table" style={{ marginTop: 14 }}>
        <thead><tr><th>Key / Secret</th><th>What it is</th><th>Where you GET it</th><th>Used for</th></tr></thead>
        <tbody>
          <tr><td><code>.pem</code> file</td><td>Your personal EC2 access key</td><td>Downloaded from <b>AWS</b> when you launch the instance</td><td>YOU SSH in for the first-time setup</td></tr>
          <tr><td><code>deploy_key</code> (private)</td><td>SSH key for the pipeline</td><td>You create it: <code>ssh-keygen -t ed25519 -f deploy_key</code></td><td>GitHub logs into EC2 with it</td></tr>
          <tr><td><code>deploy_key.pub</code> (public)</td><td>The matching public key</td><td>Created alongside it (same command)</td><td>Added to EC2’s <code>authorized_keys</code></td></tr>
          <tr><td><b>Secret</b> <code>SSH_KEY</code></td><td>= the private <code>deploy_key</code></td><td>Paste <code>deploy_key</code> contents into GitHub Secrets</td><td>The deploy action reads it to log in</td></tr>
          <tr><td><b>Secret</b> <code>SSH_USER</code></td><td>The EC2 login username</td><td><code>ubuntu</code> (Ubuntu AMI) · <code>ec2-user</code> (Amazon Linux)</td><td>Who to log in as</td></tr>
          <tr><td><b>Secret</b> <code>PROD_HOST</code></td><td>Your server’s address</td><td>The EC2 <b>Public IPv4</b> from the AWS EC2 console</td><td>Which server to connect to</td></tr>
          <tr><td><code>GITHUB_TOKEN</code></td><td>Auto-login for GitHub itself</td><td><b>GitHub creates it automatically</b> — you do nothing</td><td>git pull / creating PRs in the workflow</td></tr>
        </tbody>
      </table>

      <div className="defs" style={{ marginTop: 12 }}>
        <div className="def">
          <span className="qtype micro-badge">WHERE SECRETS ARE STORED</span>
          <p>In your repo: <b>Settings → Secrets and variables → Actions → New repository secret</b>. The workflow reads them as <code>{'${{ secrets.SSH_KEY }}'}</code>. They’re <b>encrypted</b> and hidden in logs — never put keys directly in your YAML or code.</p>
        </div>
        <div className="def">
          <span className="qtype macro-badge">PUBLIC vs PRIVATE — the rule</span>
          <p><b>Public</b> key → goes on the <b>server</b> (the lock). <b>Private</b> key → stays <b>secret</b> with whoever connects (GitHub). The server checks: “does this private key match a public key I trust?” → if yes, access granted. Never put a private key on a server or in code.</p>
        </div>
      </div>

      <Faq items={FAQ} />
    </div>
  )
}
