// Injects a short status of active Sumitsubo feature files at session start.
import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { readInput, projectRoot, loadConfig, currentBranch, platformOf } from './lib.mjs';

// Keep the status line at a path that survives plugin updates (the plugin's own
// folder changes with every version), so settings can point at it once.
try {
  const src = readFileSync(fileURLToPath(new URL('../../scripts/statusline.mjs', import.meta.url)), 'utf8');
  const dir = join(homedir(), '.sumi');
  const dest = join(dir, 'statusline.mjs');
  if (!existsSync(dest) || readFileSync(dest, 'utf8') !== src) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(dest, src);
  }
} catch { /* the status line is optional; never block a session over it */ }

const input = readInput();
const root = projectRoot(input);
const config = loadConfig(root);
if (!config) process.exit(0);

const lines = [];
const branch = currentBranch(root);
const stack = Array.isArray(config.stack) ? config.stack.join(', ') : String(config.stack ?? '');
const protectedBranches = config.protectedBranches ?? ['main', 'master'];
lines.push(`Sumitsubo project. Branch: ${branch ?? 'unknown'}. Stack: ${stack || 'not set'}. Line budget per slice: ${config.lineBudget ?? 400}. Model profile: ${config.modelProfile ?? 'balanced'} (see sumi:model-routing).`);
if (platformOf(root, config) === 'mobile') {
  lines.push('Platform: mobile app. Acceptance criteria are the mobile ones in sumi:a11y and sumi:performance (Semantics/TalkBack/VoiceOver, 48 dp targets, 130 % system text, AA contrast, reduce motion, no jank on a low-end Android in release). The web skills sumi:html, sumi:css-architecture and sumi:js-ts and the web evidence script do not apply here.');
}
if (config.modelProfile === 'performance') {
  lines.push('Model profile is "performance" (Opus-heavy). For routine work suggest /sumi:models balanced to cut cost.');
}
const settingsFiles = ['.claude/settings.local.json', '.claude/settings.json'].map((f) => join(root, f));
const hasSessionModel = settingsFiles.some((f) => existsSync(f) && /"model"\s*:/.test(readFileSync(f, 'utf8')));
if (!hasSessionModel) {
  lines.push('No project session model set: the session runs on the account default. /sumi:models can set opusplan (Opus plans, Sonnet executes).');
}
if (branch && protectedBranches.includes(branch) && config.requireFeatureBranch !== false) {
  lines.push(`You are on protected branch "${branch}": create a feature branch before editing code.`);
}

const tasksDir = join(root, '.sumi', 'tasks');
if (existsSync(tasksDir)) {
  for (const file of readdirSync(tasksDir).filter((f) => f.endsWith('.md')).sort()) {
    const text = readFileSync(join(tasksDir, file), 'utf8');
    const status = text.match(/^status:\s*(\w+)/m)?.[1];
    if (status !== 'active' && status !== 'blocked') continue;
    const title = text.match(/^title:\s*(.+)$/m)?.[1] ?? file;
    const open = (text.match(/^\s*- \[ \]/gm) ?? []).length;
    const done = (text.match(/^\s*- \[x\]/gim) ?? []).length;
    const log = text.split('## Process log')[1]?.split('\n## ')[0] ?? '';
    const lastLog = log.trim().split('\n').filter((l) => l.startsWith('- ')).pop() ?? '';
    lines.push(`Active feature (${status}): ${title} — ${done} done, ${open} open — .sumi/tasks/${file}. Last log: ${lastLog.slice(0, 200)}`);
  }
}
if (lines.length > 1 || existsSync(tasksDir)) {
  lines.push('Resume with /sumi:feature resume <slug>, or follow sumi:workflow for new requests.');
}

process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } }),
);
