// Repo hook (PreToolUse, Bash and PowerShell): stops Claude pushing to main.
// Usage in .claude/settings.json: node .claude/hooks/protect-main.mjs ask|deny
//   ask  = client repos: main is the live site, so Jack must approve each push.
//   deny = shared repos where main only changes through pull requests.
// Merging a PR with `gh pr merge` always asks.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const MAIN = /^(refs\/heads\/)?(main|master)$/;
const tokenize = (s) => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((t) => t.replace(/^(["'])(.*)\1$/, '$2'));
const segments = (cmd) => cmd.split(/&&|\|\||[;|\n]/).map((s) => s.trim()).filter(Boolean);
const base = (t = '') => t.split(/[\\/]/).pop().toLowerCase().replace(/\.(exe|cmd)$/, '').replace(/(.)@.*$/, '$1').replace(/^firebase-tools$/, 'firebase');
// Skip wrappers like npx, npm exec, sudo, env, PowerShell's "&", so "npx firebase deploy" is still seen as firebase.
const WRAP = new Set(['npx', 'pnpx', 'bunx', 'sudo', 'env', 'command', 'exec', '&', 'call']);
function unwrap(t) {
  let i = 0;
  while (i < t.length) {
    const b = base(t[i]);
    if (WRAP.has(b)) { i++; while (i < t.length && t[i].startsWith('-')) i += t[i] === '-p' || t[i] === '--package' ? 2 : 1; continue; }
    if (['npm', 'pnpm', 'yarn'].includes(b) && ['exec', 'dlx', 'x'].includes(t[i + 1])) { i += 2; while (i < t.length && t[i].startsWith('-')) i++; continue; }
    if (t[i] === '--' || /^[A-Z_]+=/.test(t[i])) { i++; continue; }
    break;
  }
  return t.slice(i);
}

function currentBranch(dir) {
  try { return execFileSync('git', ['-C', dir, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return ''; }
}

export function check(cmd, cwd = process.cwd(), branchOf = currentBranch) {
  const push = [], merge = [];
  for (const seg of segments(cmd)) {
    const raw = tokenize(seg);
    for (const tok of raw) if (tok.includes(' ')) { const r = check(tok, cwd, branchOf); push.push(...r.push); merge.push(...r.merge); }
    const t = unwrap(raw);
    const tool = base(t[0]);
    if (tool === 'gh' && t[1] === 'pr' && t[2] === 'merge') merge.push('merging a pull request into main');
    if (tool !== 'git') continue;
    let i = 1, dir = cwd;
    while (i < t.length && t[i].startsWith('-')) {
      if (t[i] === '-C') { dir = t[i + 1]; i += 2; } else i += t[i] === '-c' ? 2 : 1;
    }
    if (t[i] !== 'push') continue;
    const args = t.slice(i + 1);
    const refspecs = args.filter((a) => !a.startsWith('-')).slice(1).map((r) => r.replace(/^\+/, ''));
    if (args.some((a) => a === '--all' || a === '--mirror')) push.push('pushing every branch, including main');
    else if (refspecs.some((r) => MAIN.test(r) || MAIN.test(r.split(':').pop()))) push.push('pushing to main');
    else if (!refspecs.length || refspecs.includes('HEAD')) {
      const b = branchOf(dir);
      if (!b || MAIN.test(b)) push.push(b ? 'pushing while on main' : 'pushing from an unknown branch');
    }
  }
  return { push, merge };
}

function main() {
  const mode = process.argv[2] === 'ask' ? 'ask' : 'deny';
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return; }
  const cmd = String(input.tool_input?.command || '');
  if (!cmd) return;
  const { push, merge } = check(cmd, input.cwd || process.cwd());
  if (!push.length && !merge.length) return;
  const decision = push.length ? mode : 'ask';
  const why = [...push, ...merge].join('; ');
  const reason = decision === 'deny'
    ? `Blocked: ${why}. In this repo main only changes through a pull request. Push your own branch and open a PR instead.`
    : `Main is the live site (${why}). Only continue if Jack said to merge or publish.`;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason },
  }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) main();
