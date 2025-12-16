import { describe, expect, it } from 'vitest';

import { joinPath, parsePath, toPath } from './path';

describe('parsePath', () => {
  it('should parse a dot-separated string path', () => {
    expect(parsePath('a.b.c')).toEqual(['a', 'b', 'c']);
  });

  it('should parse a bracket-notation string path', () => {
    expect(parsePath('a[0].b[1]')).toEqual(['a', '0', 'b', '1']);
  });

  it('should parse a mixed dot and bracket-notation string path', () => {
    expect(parsePath('a.0.b[1].c')).toEqual(['a', '0', 'b', '1', 'c']);
  });

  it('should handle an array of strings and numbers as path parts', () => {
    expect(parsePath(['a', 0, 'b', '1'])).toEqual(['a', 0, 'b', '1']);
  });

  it('should handle an empty string path', () => {
    expect(parsePath('')).toEqual([]);
  });

  it('should handle an empty array path', () => {
    expect(parsePath([])).toEqual([]);
  });

  it('should handle paths with special characters if they are part of the key', () => {
    expect(parsePath('key-with-dash.another key')).toEqual(['key-with-dash', 'another key']);
  });

  it('should handle paths that start or end with a bracket/dot', () => {
    expect(parsePath('.a.b')).toEqual(['a', 'b']);
    expect(parsePath('a.b.')).toEqual(['a', 'b']);
    expect(parsePath('[0].a')).toEqual(['0', 'a']);
    expect(parsePath('a[0]')).toEqual(['a', '0']);
  });
});

describe('toPath', () => {
  it('should convert a dot-separated string path to an array', () => {
    expect(toPath('a.b.c')).toEqual(['a', 'b', 'c']);
  });

  it('should return the same array for an array path', () => {
    expect(toPath(['a', 0, 'b'])).toEqual(['a', 0, 'b']);
  });

  it('should handle empty string', () => {
    expect(toPath('')).toEqual([]);
  });

  it('should handle empty array', () => {
    expect(toPath([])).toEqual([]);
  });
});

describe('joinPath', () => {
  it('should join array segments using a custom separator', () => {
    expect(joinPath(['a', 'b', 'c'], { separator: '_' })).toBe('a_b_c');
  });

  it('should join mixed string and numeric segments using a custom separator and treating numbers as keys', () => {
    expect(joinPath(['a', 0, 'b', 1, 'c'], { separator: '-', numericAsKey: true })).toBe(
      'a-0-b-1-c'
    );
  });

  it('should join only numeric segments as keys with a custom separator', () => {
    expect(joinPath([0, 1, 2], { separator: '_', numericAsKey: true })).toBe('0_1_2');
  });

  it('should join mixed string and numeric segments using a custom separator', () => {
    expect(joinPath(['a', 0, 'b', 1, 'c'], { separator: '-' })).toBe('a[0]-b[1]-c');
  });

  it('should handle a single string segment with a custom separator', () => {
    expect(joinPath(['a'], { separator: '-' })).toBe('a');
  });

  it('should handle segments with special characters and a custom separator', () => {
    expect(joinPath(['key-with-dash', 'another key'], { separator: '/' })).toBe(
      'key-with-dash/another key'
    );
  });

  it('should join array segments into a dot-separated string', () => {
    expect(joinPath(['a', 'b', 'c'])).toBe('a.b.c');
  });

  it('should join mixed string and numeric segments', () => {
    expect(joinPath(['a', 0, 'b', 1, 'c'])).toBe('a[0].b[1].c');
  });

  it('should handle an empty array', () => {
    expect(joinPath([])).toBe('');
  });

  it('should handle a single string segment', () => {
    expect(joinPath(['a'])).toBe('a');
  });

  it('should handle a single numeric segment', () => {
    expect(joinPath([0])).toBe('0');
  });

  it('should handle segments with special characters', () => {
    expect(joinPath(['key-with-dash', 'another key'])).toBe('key-with-dash.another key');
  });
});
