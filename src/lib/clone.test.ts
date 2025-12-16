import { describe, expect, it } from 'vitest';

import { clone } from './clone';

describe('clone', () => {
  it('should shallow clone a plain object', () => {
    const original = { a: 1, b: { c: 2 }, d: [3, 4] };
    const cloned = clone(original);

    expect(cloned).toEqual(original);
    expect(cloned).not.toBe(original);
    expect(cloned.b).toStrictEqual(original.b);
    expect(cloned.d).toStrictEqual(original.d);
  });

  it('should return the same array for an array input', () => {
    const original = [1, { a: 2 }, 3];
    const cloned = clone(original);

    expect(cloned).toBe(original);
    expect(cloned).toEqual(original);
  });

  it('should return the same value for primitive types', () => {
    expect(clone(123)).toBe(123);
    expect(clone('hello')).toBe('hello');
    expect(clone(true)).toBe(true);
    expect(clone(null)).toBe(null);
    expect(clone(undefined)).toBe(undefined);
  });

  it('should return the same value for functions', () => {
    const func = () => {};
    expect(clone(func)).toBe(func);
  });

  it('should return the same value for Date objects', () => {
    const date = new Date();
    expect(clone(date)).toBe(date);
  });

  it('should return the same value for RegExp objects', () => {
    const regex = /abc/g;
    expect(clone(regex)).toBe(regex);
  });

  it('should clone objects created with Object.create(null)', () => {
    const original = Object.create(null);
    original.a = 1;
    original.b = { c: 2 };
    const cloned = clone(original);

    expect(cloned).toEqual(original);
    expect(cloned).not.toBe(original);
    expect(cloned.b).toBe(original.b);
    expect(Object.getPrototypeOf(cloned)).toBe(null);
  });

  it('should handle objects with inherited properties (only clones own properties)', () => {
    const proto = { inherited: 'value' };
    const original = Object.create(proto);
    original.own = 1;
    const cloned = clone(original);

    expect(Object.prototype.hasOwnProperty.call(cloned, 'own')).toBe(true);
    expect(cloned.own).toBe(1);
    expect(Object.prototype.hasOwnProperty.call(cloned, 'inherited')).toBe(false);
    expect(Object.getPrototypeOf(cloned)).toBe(proto);
    expect(cloned.inherited).toBe('value'); // Inherited property should still be accessible
  });

  it('should handle objects with symbol keys', () => {
    const sym = Symbol('test');
    const original = { a: 1, [sym]: 'symbol_value' };
    const cloned = clone(original);

    expect(cloned).toEqual(original);
    expect(cloned).not.toBe(original);
    expect(cloned[sym]).toBe(original[sym]);
  });

  it('should handle empty objects', () => {
    const original = {};
    const cloned = clone(original);

    expect(cloned).toEqual({});
    expect(cloned).not.toBe(original);
  });
});
