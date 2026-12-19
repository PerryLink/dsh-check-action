import test from 'node:test';
import assert from 'node:assert/strict';
import { formatGithubPrAnnotations } from '../src/v2-pr-annotations.mjs';

test('formatGithubPrAnnotations emits inline PR diff annotations and flags expired waivers', () => {
  const res = formatGithubPrAnnotations(
    [
      { rule: 'R01', severity: 'error', file: 'package.json', line: 12, message: 'missing exports' },
      { rule: 'K02', severity: 'warning', file: 'src/index.ts', line: 4, message: 'waived warning' },
    ],
    [
      { rule: 'K02', expires: '2027-01-01' },
      { rule: 'R99', expires: '2025-01-01' },
    ],
    '2026-12-18T00:00:00Z',
  );
  assert.equal(res.hasErrors, true);
  assert.equal(res.annotations.length, 2);
  assert.ok(res.annotations[0].includes('WAIVER_EXPIRED'));
  assert.ok(res.annotations[1].includes('::error file=package.json,line=12,title=R01::missing exports'));
});
