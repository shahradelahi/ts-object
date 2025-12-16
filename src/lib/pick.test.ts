import { describe, expect, it } from 'vitest';

import { pick } from './pick';

describe('pick', () => {
  const testObject = {
    a: 1,
    b: 'hello',
    c: true,
    d: undefined,
    e: null,
    f: { nested: 'value' },
    g: [1, 2, 3],
  };

  it('should pick specified top-level properties', () => {
    const result = pick(testObject, ['a', 'b']);
    expect(result).toEqual({ a: 1, b: 'hello' });
    expect(result).not.toBe(testObject);
  });

  it('should pick properties that have undefined values', () => {
    const result = pick(testObject, ['a', 'd']);
    expect(result).toEqual({ a: 1, d: undefined });
  });

  it('should pick properties that have null values', () => {
    const result = pick(testObject, ['a', 'e']);
    expect(result).toEqual({ a: 1, e: null });
  });

  it('should return an empty object if no keys are specified', () => {
    const result = pick(testObject, []);
    expect(result).toEqual({});
  });

  it('should return an empty object if specified keys do not exist', () => {
    const result = pick(testObject, ['x', 'y'] as any[]);
    expect(result).toEqual({});
  });

  it('should only pick own enumerable properties', () => {
    const proto = { inherited: 'value' };
    const obj = Object.create(proto);
    obj.own = 'ownValue';
    obj.a = 1;

    Object.defineProperty(obj, 'nonEnumerable', {
      value: 'secret',
      enumerable: false,
    });

    const result = pick(obj, ['own', 'a', 'inherited', 'nonEnumerable'] as any[]);
    expect(result).toEqual({ own: 'ownValue', a: 1 });
    expect('inherited' in result).toBe(false);
    expect('nonEnumerable' in result).toBe(false);
  });

  it('should handle an empty source object', () => {
    const emptyObj = {};
    const result = pick(emptyObj, ['a', 'b'] as (keyof typeof emptyObj)[]);
    expect(result).toEqual({});
  });

  it('should pick properties from non-plain objects that are enumerable', () => {
    class MyClass {
      a = 1;
      b = 2;
    }
    const instance = new MyClass();
    const result = pick(instance, ['a']);
    expect(result).toEqual({ a: 1 });

    const arr = [1, 2, 3];
    const resultArray = pick(arr as any, ['0']);
    expect(resultArray).toEqual({ '0': 1 });

    const date = new Date();
    const resultDate = pick(date as any, ['getFullYear']);
    expect(resultDate).toEqual({});
  });

  it('should not pick non-enumerable properties', () => {
    const obj = { a: 1 };
    Object.defineProperty(obj, 'b', { value: 2, enumerable: false });
    const result = pick(obj, ['a', 'b'] as any[]);
    expect(result).toEqual({ a: 1 });
  });

  it('should not mutate the original object', () => {
    const original = { a: 1, b: 2 };
    const cloned = { ...original };
    pick(original, ['a']);
    expect(original).toEqual(cloned);
  });

  it('should handle symbol keys (Object.prototype.hasOwnProperty.call handles symbols)', () => {
    const sym = Symbol('test');
    const obj = { a: 1, [sym]: 'symbol_value' };
    const result = pick(obj, ['a', sym]);
    expect(result).toEqual({ a: 1, [sym]: 'symbol_value' });
  });
});
