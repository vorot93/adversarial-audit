import { expect, test } from 'bun:test';
import { parseOptions } from '../src/options.js';
import { renderConfiguration } from '../src/skill.js';
import { configVectors } from './support/config-vectors.js';

test('defaults are usable without a configured model mapping', () => {
  expect(parseOptions({})).toEqual({ ok: true, value: { reviewers: {}, maxRounds: 5 } });
});

test('preserves punctuation in every reference component', () => {
  const ref = 'p,=/team/r,=#hi,=';
  expect(parseOptions({ reviewers: { 'a,=/w,=': ref } })).toEqual({
    ok: true, value: { reviewers: { 'a,=/w,=': [[ref]] }, maxRounds: 5 },
  });
});

for (const vector of configVectors) {
  test(`configuration: ${vector.name}`, () => {
    const { options } = vector;
    const result = parseOptions(options);
    expect(result.ok).toBe(vector.valid);
    if (result.ok) {
      if (options && typeof options === 'object' && 'artifactDirectory' in options) {
        const directory = String(options.artifactDirectory).trim();
        expect(result.value.artifactDirectory).toBe(directory);
        const block = renderConfiguration(result);
        expect(JSON.parse(block.slice('## Configuration\n\n'.length)).artifactDirectory).toBe(directory);
      }
      return;
    }
    const key = vector.errorKey!;
    expect(result.message.split('\n').some(line => line.startsWith(`${key}:`) || line.startsWith(`${key}.`))).toBe(true);
  });
}

for (const maxRounds of [-1, '5', Number.POSITIVE_INFINITY, Number.NaN, null]) {
  test(`rejects round limit ${maxRounds}`, () => {
    expect(parseOptions({ maxRounds }).ok).toBe(false);
  });
}

test('rejects unknown option keys', () => {
  expect(parseOptions({ rounds: 2 }).ok).toBe(false);
});

test('retains custom settings and leaves relative artifact paths for the writer', () => {
  expect(parseOptions({
    reviewers: { 'gateway/team/writer': 'other/team/reviewer#high' },
    maxRounds: 1,
    artifactDirectory: '  ../project/notes  ',
  })).toEqual({
    ok: true,
    value: {
      reviewers: { 'gateway/team/writer': [['other/team/reviewer#high']] },
      maxRounds: 1,
      artifactDirectory: '../project/notes',
    },
  });
});

for (const input of [undefined, null, [], 'options', { artifactDirectory: '' },
  { artifactDirectory: 42 }, { reviewers: [] },
  { reviewers: { 'a/ writer': 'b/reviewer' } },
  { reviewers: { '/writer': 'b/reviewer' } },
]) {
  test(`rejects malformed options ${JSON.stringify(input)}`, () => {
    expect(parseOptions(input).ok).toBe(false);
  });
}

test('returns actionable paths for every configuration issue', () => {
  const result = parseOptions({ maxRounds: 0, artifactDirectory: '', rounds: 2 });
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error('Expected invalid options');
  expect(result.message).toContain('maxRounds:');
  expect(result.message).toContain('artifactDirectory:');
  expect(result.message).toContain('options:');
  expect(result.message.split('\n')).toHaveLength(3);
});

test('normalizes a string and a flat chain to ordered singleton slots', () => {
  expect(parseOptions({ reviewers: { 'c/w': 'z/r', 'a/w': ['y/r', 'x/r#high'] } })).toEqual({
    ok: true, value: { reviewers: { 'c/w': [['z/r']], 'a/w': [['y/r'], ['x/r#high']] }, maxRounds: 5 },
  });
});

test('reports a malformed single string at the first chain position', () => {
  const result = parseOptions({ reviewers: { 'a/w': 'bad' } });
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.message.split('\n')[0]).toStartWith('reviewers.a/w.0.0:');
});

test('normalizes slots without spending shared backups', () => {
  const slots = ['a/r', ['b/r#high', 'b/r#low', 'a/r'], ['a/r'], 'a/r'];
  expect(parseOptions({ reviewers: { 'a/w': slots, 'c/w': 'b/r' } })).toEqual({
    ok: true, value: { reviewers: {
      'a/w': [['a/r'], ['b/r#high', 'b/r#low', 'a/r'], ['a/r'], ['a/r']],
      'c/w': [['b/r']],
    }, maxRounds: 5 },
  });
});

test('points to the repeated candidate within its slot', () => {
  const result = parseOptions({ reviewers: { 'a/w': ['b/r', ['b/r', 'c/r', 'b/r']] } });
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.message).toContain('reviewers.a/w.1.0: reviewer "b/r" is listed more than once');
    expect(result.message).toContain('reviewers.a/w.1.2: reviewer "b/r" is listed more than once');
    expect(result.message).not.toContain('reviewers.a/w.1.1:');
  }
});

for (const slot of [[], [['b/r']], ['b/r', 1], [null], ['b/'], ['b/r#'], ['b/r#x#y'], ['b/r#x\u00a0'], ['b/r#high', 'b/r#high']]) {
  test(`invalid slot ${JSON.stringify(slot)} prevents dispatch`, () => {
    const result = parseOptions({ reviewers: { 'a/w': ['b/r', slot] } });
    expect(result.ok).toBe(false);
  });
}
