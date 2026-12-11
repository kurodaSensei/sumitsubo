// Token generator: one JSON → CSS and Dart; Swift and Kotlin are reserved names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { argb, css, dart } from '../plugins/sumi-design/skills/design-tokens/scripts/tokens.mjs';

const T = {
  color: { surface: { light: '#ffffff', dark: '#111111' }, 'text-muted': '#555555' },
  font: { display: "'Urbanist', system-ui" },
  motion: { quick: 180 },
  space: { 4: 16 },
  radius: { control: 12 },
};

test('argb converts hex and oklch to Flutter colors', () => {
  assert.equal(argb('#3b5bdb'), '0xFF3B5BDB');
  assert.equal(argb('oklch(1 0 0)'), '0xFFFFFFFF');
  assert.equal(argb('oklch(0 0 0)'), '0xFF000000');
});

test('css keeps values and puts dark overrides under [data-theme="dark"]', () => {
  const out = css(T);
  assert.match(out, /--color-surface: #ffffff;/);
  assert.match(out, /\[data-theme="dark"\] \{\n\s+--color-surface: #111111;/);
  assert.doesNotMatch(out.split('[data-theme')[1], /text-muted/);
  assert.match(out, /--motion-quick: 180ms;/);
  assert.match(out, /--space-4: 16px;/);
});

test('dart emits theme instances and typed constants', () => {
  const out = dart(T);
  assert.match(out, /static const light = TokenColors\(\n\s+surface: Color\(0xFFFFFFFF\),\n\s+textMuted: Color\(0xFF555555\),/);
  assert.match(out, /static const dark = TokenColors\(\n\s+surface: Color\(0xFF111111\),/);
  assert.match(out, /static const display = 'Urbanist';/);
  assert.match(out, /static const quick = Duration\(milliseconds: 180\);/);
  assert.match(out, /abstract final class TokenSpace \{\n\s+static const double space4 = 16;/);
  assert.match(out, /static const double control = 12;/);
});

test('cli writes a file and refuses planned formats', () => {
  const d = mkdtempSync(join(tmpdir(), 'sumi-tokens-'));
  writeFileSync(join(d, 't.json'), JSON.stringify(T));
  const script = fileURLToPath(new URL('../plugins/sumi-design/skills/design-tokens/scripts/tokens.mjs', import.meta.url));
  const ok = spawnSync('node', [script, join(d, 't.json'), '--format', 'dart', '--out', join(d, 'tokens.dart')], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  const swift = spawnSync('node', [script, join(d, 't.json'), '--format', 'swift'], { encoding: 'utf8' });
  assert.equal(swift.status, 1);
  assert.match(swift.stderr, /planned/);
});
