import { isNumber } from '@se-oss/is';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { pickBy } from './pickBy';

describe('pickBy', () => {
  const testObject = {
    a: 1,
    b: 2,
    c: 3,
    d: undefined,
    e: null,
    f: { nested: 'value' },
    g: [1, 2, 3],
  };

  it('should pick properties based on a predicate function', () => {
    const result = pickBy(testObject, (value) => isNumber(value) && value % 2 === 0);
    expect(result).toEqual({
      b: 2,
      d: undefined,
    });
    expect(result).not.toBe(testObject);
  });

  it('should pick properties with undefined values if predicate matches', () => {
    const result = pickBy(testObject, (value) => value === undefined);
    expect(result).toEqual({
      d: undefined,
    });
  });

  it('should not pick properties with null values if predicate does not match', () => {
    const result = pickBy(testObject, (value) => value === undefined);
    expect(result).toEqual({
      d: undefined,
    });
  });

  it('should return an empty object if no properties are picked', () => {
    const result = pickBy(testObject, () => false);
    expect(result).toEqual({});
  });

  it('should return a clone if all properties are picked', () => {
    const result = pickBy(testObject, () => true);
    expect(result).toEqual(testObject);
    expect(result).not.toBe(testObject);
  });

  it('should handle an empty source object', () => {
    const emptyObj = {};
    const result = pickBy(emptyObj, () => true);
    expect(result).toEqual({});
  });

  it('should only pick own enumerable properties based on predicate', () => {
    const proto = { inherited: 'value' };
    const objWithProto = Object.create(proto);
    objWithProto.ownEnumerable = 'ownValue';
    objWithProto.anotherOwn = 1;

    Object.defineProperty(objWithProto, 'nonEnumerable', {
      value: 'secret',
      enumerable: false,
    });

    // Predicate to pick 'ownEnumerable'
    const result = pickBy(objWithProto, (_value, key) => key === 'ownEnumerable');

    // `pickBy` should only iterate over 'ownEnumerable' and 'anotherOwn'.
    // 'inherited' and 'nonEnumerable' are not enumerable own properties, so they should not be processed or included.
    expect(result).toEqual({ ownEnumerable: 'ownValue' });
    expect('inherited' in result).toBe(false);
    expect('nonEnumerable' in result).toBe(false);
    expect('ownEnumerable' in result).toBe(true);
    expect('anotherOwn' in result).toBe(false);
  });

  it('should work with different object types (e.g., arrays)', () => {
    const arr = [1, undefined, 3, 4, null];
    const result = pickBy(arr as any, (value, key) => value === undefined || key === '3');
    expect(result).toEqual({
      '1': undefined,
      '3': 4,
    });
  });

  it('should not mutate the original object', () => {
    const original = { a: 1, b: 2 };
    const cloned = { ...original };
    pickBy(original, () => true);
    expect(original).toEqual(cloned);
  });

  it('should handle symbol keys', () => {
    const sym1 = Symbol('test1');
    const sym2 = Symbol('test2');
    const obj = { a: 1, [sym1]: 'symbol_value1', [sym2]: 'symbol_value2' };
    const result = pickBy(obj, (_value, key) => key === 'a' || key === sym1);
    expect(result).toEqual({ a: 1, [sym1]: 'symbol_value1' });
  });

  it('should return an empty object for primitive input', () => {
    // @ts-expect-error: Intentionally testing invalid input
    expect(pickBy(123, () => true)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(pickBy('string', () => false)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(pickBy(null, () => true)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(pickBy(undefined, () => false)).toEqual({});
  });

  // Type tests
  it('should have correct return type for a simple object', () => {
    const obj = { a: 1, b: 'hello' };
    expectTypeOf(pickBy(obj, (value) => isNumber(value))).toEqualTypeOf<Partial<typeof obj>>();
  });

  it('should have correct return type for an empty object', () => {
    const obj = {};
    expectTypeOf(pickBy(obj, () => true)).toEqualTypeOf<Partial<typeof obj>>();
  });

  it('should infer key and value types correctly in predicate', () => {
    const obj = { name: 'Alice', age: 30, active: true };
    pickBy(obj, (value, key) => {
      expectTypeOf(key).toEqualTypeOf<'name' | 'age' | 'active'>() as any;
      expectTypeOf(value).toEqualTypeOf<string | number | boolean>() as any;
      return false;
    });
  });
});
