// Platform detection: mobile projects get mobile acceptance criteria, web projects keep the web ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { platformOf } from '../plugins/sumi/hooks/scripts/lib.mjs';

const dir = (files = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'sumi-platform-'));
  for (const [f, body] of Object.entries(files)) writeFileSync(join(d, f), body);
  return d;
};
const PUBSPEC = 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n';

test('platformOf: config wins, any non-web value is mobile', () => {
  assert.equal(platformOf(dir(), { platform: 'flutter-android-ios' }), 'mobile');
  assert.equal(platformOf(dir(), { platform: 'ios' }), 'mobile');
  assert.equal(platformOf(dir({ 'pubspec.yaml': PUBSPEC }), { platform: 'web' }), 'web');
});

test('platformOf: falls back to the stack and pubspec.yaml', () => {
  assert.equal(platformOf(dir(), { stack: ['flutter'] }), 'mobile');
  assert.equal(platformOf(dir({ 'pubspec.yaml': PUBSPEC }), {}), 'mobile');
  assert.equal(platformOf(dir({ 'pubspec.yaml': 'name: pure_dart\ndependencies:\n  http: ^1.0.0\n' }), {}), 'web');
  assert.equal(platformOf(dir(), { stack: ['nuxt'] }), 'web');
});

test('session-start tells a mobile project which criteria apply', () => {
  const run = (config) => {
    const d = dir();
    mkdirSync(join(d, '.sumi'));
    writeFileSync(join(d, '.sumi', 'config.json'), JSON.stringify(config));
    const script = fileURLToPath(new URL('../plugins/sumi/hooks/scripts/session-start.mjs', import.meta.url));
    const r = spawnSync('node', [script], { input: JSON.stringify({ cwd: d }), env: { ...process.env, CLAUDE_PROJECT_DIR: d, HOME: d }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  };
  assert.match(run({ platform: 'flutter-android-ios' }), /Platform: mobile app/);
  assert.doesNotMatch(run({ stack: ['nuxt'] }), /Platform: mobile/);
});
