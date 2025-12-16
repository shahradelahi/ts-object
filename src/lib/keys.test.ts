import { describe, expectTypeOf, it } from 'vitest';

import { keys } from './keys';

describe('keys', () => {
  it('should have correct type for a simple object', () => {
    const obj = { a: 1, b: 'hello', c: true };
    expectTypeOf(keys(obj)).toEqualTypeOf<Array<'a' | 'b' | 'c'>>();
  });

  it('should have correct type for an object with numeric keys', () => {
    const obj = { 0: 'a', 1: 'b' };
    expectTypeOf(keys(obj)).toEqualTypeOf<Array<0 | 1>>();
  });

  it('should have correct type for an empty object', () => {
    const obj = {};
    expectTypeOf(keys(obj)).toEqualTypeOf<Array<never>>();
  });

  it('should correctly infer keys of a class instance', () => {
    class MyClass {
      prop1 = 'value1';
      publicMethod() {
        return this.prop1;
      }
    }
    const instance = new MyClass();
    expectTypeOf(keys(instance)).toEqualTypeOf<Array<'prop1' | 'publicMethod'>>();
  });

  it('should correctly infer keys when some properties are non-enumerable', () => {
    const obj = {
      a: 1,
      b: 2,
    };
    Object.defineProperty(obj, 'nonEnumerable', {
      value: 3,
      enumerable: false,
    });
    expectTypeOf(keys(obj)).toEqualTypeOf<Array<'a' | 'b'>>();
  });
});
