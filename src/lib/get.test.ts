import { describe, expect, it } from 'vitest';

import { get } from './get';

describe('get', () => {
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
  };

  it('should return the value for a top-level property', () => {
    expect(get(testObject, 'a')).toBe(1);
    expect(get(testObject, 'l')).toBe('hello');
    expect(get(testObject, 'm')).toBe(true);
  });

  it('should return the value for a nested property using dot notation', () => {
    expect(get(testObject, 'b.c')).toBe(2);
    expect(get(testObject, 'b.d.e')).toBe(3);
  });

  it('should return the value for a nested property using array path', () => {
    expect(get(testObject, ['b', 'c'])).toBe(2);
    expect(get(testObject, ['b', 'd', 'e'])).toBe(3);
  });

  it('should return the value for an array element using dot notation', () => {
    expect(get(testObject, 'f.1')).toBe(5);
    expect(get(testObject, 'f.0.g')).toBe(4);
    expect(get(testObject, 'f.2.0.h')).toBe(6);
  });

  it('should return the value for an array element using array path', () => {
    expect(get(testObject, ['f', 1])).toBe(5);
    expect(get(testObject, ['f', 0, 'g'])).toBe(4);
    expect(get(testObject, ['f', 2, 0, 'h'])).toBe(6);
  });

  it('should return null if the path leads to null', () => {
    expect(get(testObject, 'j')).toBeNull();
  });

  it('should return undefined if the path leads to undefined', () => {
    expect(get(testObject, 'k')).toBeUndefined();
  });

  it('should return undefined for a non-existent path', () => {
    expect(get(testObject, 'z')).toBeUndefined();
    expect(get(testObject, 'b.x')).toBeUndefined();
    expect(get(testObject, 'b.d.x.y')).toBeUndefined();
    expect(get(testObject, 'f.3')).toBeUndefined();
  });

  it('should return the default value for a non-existent path', () => {
    expect(get(testObject, 'z', 'default')).toBe('default');
    expect(get(testObject, 'b.x', 99)).toBe(99);
    expect(get(testObject, 'b.d.x.y', false)).toBe(false);
  });

  it('should return the default value when the resolved value is undefined', () => {
    expect(get(testObject, 'k', 'default')).toBe('default');
    expect(get(testObject, 'b.nonExistent', 'fallback')).toBe('fallback');
  });

  it('should return null when the resolved value is null, even with a default value', () => {
    expect(get(testObject, 'j', 'default')).toBeNull();
  });

  it('should handle an empty object', () => {
    const emptyObj = {};
    expect(get(emptyObj, 'a')).toBeUndefined();
    expect(get(emptyObj, 'a', 'default')).toBe('default');
  });

  it('should handle a null or undefined object', () => {
    expect(get(null, 'a')).toBeUndefined();
    expect(get(undefined, 'a')).toBeUndefined();
    expect(get(null, 'a', 'default')).toBe('default');
    expect(get(undefined, 'a', 'default')).toBe('default');
  });

  it('should handle primitive values as the object', () => {
    expect(get(123, 'a')).toBeUndefined();
    expect(get('string', 'a')).toBeUndefined();
    expect(get(true, 'a')).toBeUndefined();
    expect(get(123, 'a', 'default')).toBe('default');
  });

  it('should handle paths with numeric keys that are strings', () => {
    const obj = { '1': { '2': 3 } };
    expect(get(obj, '1.2')).toBe(3);
    expect(get(obj, ['1', '2'])).toBe(3);
  });

  it('should handle paths with special characters if they are part of the key', () => {
    const obj = { 'key-with-dash': { 'another key': 'value' } };
    expect(get(obj, 'key-with-dash.another key')).toBe('value');
    expect(get(obj, ['key-with-dash', 'another key'])).toBe('value');
  });
});
