// Global safety guard (PreToolUse hook for Bash and PowerShell).
// Refuses Firestore deletes. Asks Jack before commands that are hard to undo.
// Registered in ~/.claude/settings.json. See README "Guards".
import { readFileSync } from 'node:fs';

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

const SAFE_DIRS = /^(node_modules|dist|build|\.next|out|coverage|\.cache|\.parcel-cache|tmp|temp|\.turbo|test-results|playwright-report)$/i;
const safeTarget = (p) => {
  if (!p || /^(\/|~|\.|\.\.|\*|\$home|[a-z]:\\?)$/i.test(p) || p.includes('*')) return false;
  if (/[\\/](temp|tmp)[\\/]|scratchpad/i.test(p)) return true;
  return SAFE_DIRS.test(base(p.replace(/[\\/]+$/, '')));
};

export function check(cmd) {
  const deny = [], ask = [];
  for (const seg of segments(cmd)) {
    const raw = tokenize(seg);
    // Look inside quoted strings too (bash -c "...", powershell -Command "...").
    for (const tok of raw) if (tok.includes(' ')) { const r = check(tok); deny.push(...r.deny); ask.push(...r.ask); }
    const t = unwrap(raw);
    const lower = t.map((x) => x.toLowerCase());
    const has = (re) => lower.some((x) => re.test(x));
    const tool = base(t[0]);

    if (tool === 'git') {
      let i = 1;
      while (i < t.length && t[i].startsWith('-')) i += t[i] === '-C' || t[i] === '-c' ? 2 : 1;
      const sub = t[i], args = lower.slice(i + 1);
      if (sub === 'push' && args.some((a) => /^(-f|--force|--force-with-lease.*|--force-if-includes)$/.test(a) || a.startsWith('+')))
        ask.push('force push (can overwrite work on GitHub)');
      if ((sub === 'push' || sub === 'commit') && args.includes('--no-verify')) ask.push(`git ${sub} --no-verify (skips safety checks)`);
      if (sub === 'reset' && args.includes('--hard')) ask.push('git reset --hard (throws away uncommitted work)');
      if (sub === 'clean' && args.some((a) => /^-[a-z]*f/.test(a))) ask.push('git clean -f (deletes untracked files)');
      if ((sub === 'checkout' || sub === 'restore') && args.some((a) => a === '.' || a === '--')) ask.push(`git ${sub} . (discards uncommitted changes)`);
      if (sub === 'branch' && args.some((a) => a === '-d' && t.includes('-D'))) ask.push('git branch -D (deletes a branch without checks)');
      if (sub === 'stash' && args.some((a) => a === 'drop' || a === 'clear')) ask.push('git stash drop/clear (deletes saved work)');
    }

    if (tool === 'firebase') {
      if (has(/^firestore:(databases:)?delete$/)) deny.push('Firestore delete. Never delete Firestore data from Claude; do it yourself in the Firebase console if you really mean it.');
      if (lower.includes('deploy')) ask.push('firebase deploy (changes the live Firebase project, including security rules)');
    }
    if (tool === 'wrangler' && (lower.includes('deploy') || lower.includes('publish'))) ask.push('wrangler deploy (publishes straight to Cloudflare, skipping the preview branch)');
    if (tool === 'gh' && lower[1] === 'repo' && lower[2] === 'delete') ask.push('gh repo delete');

    const isRm = ['rm', 'rmdir', 'rd', 'del', 'remove-item', 'ri'].includes(tool);
    const recursive = has(/^(-[a-z]*r[a-z]*|--recursive|-recurse|\/s)$/i);
    if (isRm && recursive) {
      const targets = t.slice(1).filter((x) => !x.startsWith('-') && !/^\/[a-z]$/i.test(x));
      if (!targets.length || !targets.every(safeTarget)) ask.push(`recursive delete of ${targets.join(' ') || '(unknown path)'}`);
    }
  }
  return { deny, ask };
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return; }
  const cmd = String(input.tool_input?.command || '');
  if (!cmd) return;
  const { deny, ask } = check(cmd);
  if (!deny.length && !ask.length) return;
  const decision = deny.length ? 'deny' : 'ask';
  const reason = (deny.length ? deny : ask).join('; ');
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: `Safety guard: ${reason}` },
  }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) main();
