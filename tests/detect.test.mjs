// Stack detection in the installer: a Flutter app is detected, a pure Dart package is not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectStack, STACKS } from '../bin/sumitsubo.mjs';
import { withDependencies } from '../bin/rules.mjs';

const dir = (files) => {
  const d = mkdtempSync(join(tmpdir(), 'sumi-detect-'));
  for (const [f, body] of Object.entries(files)) writeFileSync(join(d, f), body);
  return d;
};

test('detectStack finds flutter from pubspec.yaml', () => {
  assert.ok(STACKS.includes('flutter'));
  assert.deepEqual(detectStack(dir({ 'pubspec.yaml': 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n  sqflite: ^2.4.6\n' })), ['flutter']);
  assert.deepEqual(detectStack(dir({ 'pubspec.yaml': 'name: lib\ndependencies:\n  http: ^1.2.0\n' })), []);
  assert.deepEqual(detectStack(dir({ 'nuxt.config.ts': '' })), ['nuxt']);
});

test('rules export brings sumi-mobile with sumi-flutter', () => {
  assert.deepEqual(withDependencies(['sumi', 'sumi-flutter']), ['sumi', 'sumi-flutter', 'sumi-mobile']);
});
