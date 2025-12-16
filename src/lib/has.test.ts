import { describe, expect, it } from 'vitest';

import { has } from './has';

describe('has', () => {
  const testObject = {
    a: 1,
    b: {
      c: 2,
      d: {
        e: 3,
      },
    },
    f: [
      {
        g: 4,
      },
      5,
      [
        {
          h: 6,
        },
      ],
    ],
    j: null,
    k: undefined,
    l: 'hello',
    m: true,
    z: {
      nestedUndefined: undefined,
      nestedNull: null,
    },
  };

  it('should return true for a top-level property with a defined value', () => {
    expect(has(testObject, 'a')).toBe(true);
    expect(has(testObject, 'l')).toBe(true);
    expect(has(testObject, 'm')).toBe(true);
  });

  it('should return true for a nested property using dot notation', () => {
    expect(has(testObject, 'b.c')).toBe(true);
    expect(has(testObject, 'b.d.e')).toBe(true);
  });

  it('should return true for a nested property using array path', () => {
    expect(has(testObject, ['b', 'c'])).toBe(true);
    expect(has(testObject, ['b', 'd', 'e'])).toBe(true);
  });

  it('should return true for an array element using dot notation', () => {
    expect(has(testObject, 'f.1')).toBe(true);
    expect(has(testObject, 'f.0.g')).toBe(true);
    expect(has(testObject, 'f.2.0.h')).toBe(true);
  });

  it('should return true for an array element using array path', () => {
    expect(has(testObject, ['f', 1])).toBe(true);
    expect(has(testObject, ['f', 0, 'g'])).toBe(true);
    expect(has(testObject, ['f', 2, 0, 'h'])).toBe(true);
  });

  it('should return true if the path leads to null', () => {
    expect(has(testObject, 'j')).toBe(true);
    expect(has(testObject, 'z.nestedNull')).toBe(true);
  });

  it('should return false if the path leads to undefined', () => {
    expect(has(testObject, 'k')).toBe(false);
    expect(has(testObject, 'z.nestedUndefined')).toBe(false);
  });

  it('should return false for a non-existent top-level path', () => {
    expect(has(testObject, 'nonExistent')).toBe(false);
  });

  it('should return false for a non-existent nested path', () => {
    expect(has(testObject, 'b.x')).toBe(false);
    expect(has(testObject, 'b.d.x.y')).toBe(false);
    expect(has(testObject, 'f.3')).toBe(false);
  });

  it('should handle an empty object', () => {
    const emptyObj = {};
    expect(has(emptyObj, 'a')).toBe(false);
  });

  it('should handle a null or undefined object', () => {
    expect(has(null, 'a')).toBe(false);
    expect(has(undefined, 'a')).toBe(false);
  });

  it('should handle primitive values as the object', () => {
    expect(has(123, 'a')).toBe(false);
    expect(has('string', 'a')).toBe(false);
    expect(has(true, 'a')).toBe(false);
  });

  it('should handle paths with numeric keys that are strings', () => {
    const obj = { '1': { '2': 3 } };
    expect(has(obj, '1.2')).toBe(true);
    expect(has(obj, ['1', '2'])).toBe(true);
  });

  it('should handle paths with special characters if they are part of the key', () => {
    const obj = { 'key-with-dash': { 'another key': 'value' } };
    expect(has(obj, 'key-with-dash.another key')).toBe(true);
    expect(has(obj, ['key-with-dash', 'another key'])).toBe(true);
  });
});
