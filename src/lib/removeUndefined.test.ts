import { describe, expect, it } from 'vitest';

import { removeUndefined } from './removeUndefined';

describe('removeUndefined', () => {
  it('should remove undefined values from a flat object', () => {
    const obj = { a: 1, b: undefined, c: 3 };
    const expected = { a: 1, c: 3 };
    expect(removeUndefined(obj)).toEqual(expected);
  });

  it('should remove undefined values from a nested object', () => {
    const obj = {
      a: 1,
      b: undefined,
      c: { d: 2, e: undefined, f: { g: 3, h: undefined } },
      i: 4,
    };
    const expected = { a: 1, c: { d: 2, f: { g: 3 } }, i: 4 };
    expect(removeUndefined(obj)).toEqual(expected);
  });

  it('should remove undefined values from an array', () => {
    const arr = [1, undefined, 3, undefined, 5];
    const expected = [1, 3, 5];
    expect(removeUndefined(arr)).toEqual(expected);
  });

  it('should remove undefined values from a nested array and object', () => {
    const obj = { a: [1, undefined, { b: undefined, c: 3 }], d: undefined };
    const expected = { a: [1, { c: 3 }] };
    expect(removeUndefined(obj)).toEqual(expected);
  });

  it('should handle null values correctly (not remove them)', () => {
    const obj = { a: 1, b: null, c: undefined, d: { e: null, f: undefined } };
    const expected = { a: 1, b: null, d: { e: null } };
    expect(removeUndefined(obj)).toEqual(expected);
  });

  it('should return the original object if no undefined values are present', () => {
    const obj = { a: 1, b: 2, c: { d: 3 } };
    expect(removeUndefined(obj)).toEqual(obj);
  });

  it('should handle empty objects and arrays', () => {
    expect(removeUndefined({})).toEqual({});
    expect(removeUndefined([])).toEqual([]);
  });

  it('should return primitive values as is', () => {
    expect(removeUndefined(1)).toEqual(1);
    expect(removeUndefined('string')).toEqual('string');
    expect(removeUndefined(true)).toEqual(true);
    expect(removeUndefined(null)).toEqual(null);
  });

  it('should not mutate the original object', () => {
    const original = { a: 1, b: undefined, c: { d: 2, e: undefined } };
    const cloned = JSON.parse(JSON.stringify(original)); // Deep clone for comparison
    removeUndefined(original);
    expect(original).toEqual(cloned);
  });
});
