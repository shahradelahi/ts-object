import { describe, expect, it } from 'vitest';

import { unflattenObject } from './unflattenObject';

describe('unflatten', () => {
  it('should unflatten a simple object', () => {
    const flatObj = { a: 1, b: 'hello', c: true };
    const expected = { a: 1, b: 'hello', c: true };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should unflatten a nested object', () => {
    const flatObj = { a: 1, 'b.c': 2, 'b.d.e': 3 };
    const expected = { a: 1, b: { c: 2, d: { e: 3 } } };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should unflatten an object with arrays', () => {
    const flatObj = { 'a.0': 1, 'a.1': 2, 'b.c.0.d': 3 };
    const expected = { a: [1, 2], b: { c: [{ d: 3 }] } };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should handle mixed dot and bracket notation', () => {
    const flatObj = {
      'user[name]': 'Alice',
      'user[address][city]': 'New York',
      'user[address][phones][0]': '123-456-7890',
      'user[address][phones][1]': '987-654-3210',
      'items[0][id]': 101,
      'items[0][name]': 'Item A',
      'items[1][id]': 102,
      'items[1][name]': 'Item B',
    };
    const expected = {
      user: {
        name: 'Alice',
        address: {
          city: 'New York',
          phones: ['123-456-7890', '987-654-3210'],
        },
      },
      items: [
        { id: 101, name: 'Item A' },
        { id: 102, name: 'Item B' },
      ],
    };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should handle null and undefined values', () => {
    const flatObj = { a: null, b: undefined, 'c.d': null };
    const expected = { a: null, b: undefined, c: { d: null } };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should return an empty object for an empty flattened object', () => {
    const flatObj = {};
    expect(unflattenObject(flatObj)).toEqual({});
  });

  it('should handle non-object input gracefully', () => {
    // @ts-expect-error: Intentionally testing invalid input
    expect(unflattenObject(null)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(unflattenObject(undefined)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(unflattenObject(123)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(unflattenObject('string')).toEqual({});
  });

  it('should handle paths where a numeric part is intended as a string key when convertNumericKeysToString is true', () => {
    const flatObj = { 'config.0.setting': 'value', 'data.1': 'test' };
    const expected = { config: { '0': { setting: 'value' } }, data: { '1': 'test' } };
    expect(unflattenObject(flatObj, { convertNumericKeysToString: true })).toEqual(expected);
  });

  it('should correctly re-create an array at root level if paths indicate it', () => {
    const flatObj = { '0.a': 1, '1.b': 2 };
    const expected = [{ a: 1 }, { b: 2 }];
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should handle a mix of object and array paths correctly at the same level', () => {
    const flatObj = {
      'data.user.name': 'Alice',
      'data.items.0.id': 1,
      'data.items.1.name': 'Two',
    };
    const expected = {
      data: {
        user: { name: 'Alice' },
        items: [
          {
            id: 1,
          },
          {
            name: 'Two',
          },
        ],
      },
    };
    expect(unflattenObject(flatObj)).toEqual(expected);
  });

  it('should handle complex nested structures from flatten output', () => {
    const original = {
      user: {
        id: 1,
        profile: {
          name: 'Alice',
          contact: {
            email: 'alice@example.com',
            phones: [
              { type: 'home', number: '111-222-3333' },
              { type: 'work', number: '444-555-6666' },
            ],
          },
        },
        preferences: { theme: 'dark', notifications: true },
      },
      products: [
        { productId: 10, quantity: 1 },
        { productId: 20, quantity: 5 },
      ],
      status: 'active',
      settings: null,
      values: undefined,
    };

    // This mimics the output from a hypothetical `flatten` function
    const flattened = {
      'user.id': 1,
      'user.profile.name': 'Alice',
      'user.profile.contact.email': 'alice@example.com',
      'user.profile.contact.phones.0.type': 'home',
      'user.profile.contact.phones.0.number': '111-222-3333',
      'user.profile.contact.phones.1.type': 'work',
      'user.profile.contact.phones.1.number': '444-555-6666',
      'user.preferences.theme': 'dark',
      'user.preferences.notifications': true,
      'products.0.productId': 10,
      'products.0.quantity': 1,
      'products.1.productId': 20,
      'products.1.quantity': 5,
      status: 'active',
      settings: null,
      values: undefined,
    };

    expect(unflattenObject(flattened)).toEqual(original);
  });

  it('should unflatten up to a specified maxDepth', () => {
    const flatObj = {
      'a.b.c.d': 1,
      'a.b.e': 2,
      'x.y.z': 3,
      'p.q.r.s.t': 4,
    };

    expect(unflattenObject(flatObj, { maxDepth: 0 })).toEqual(flatObj);

    const expected1 = {
      a: { 'b.c.d': 1, 'b.e': 2 },
      x: { 'y.z': 3 },
      p: { 'q.r.s.t': 4 },
    };
    expect(unflattenObject(flatObj, { maxDepth: 1 })).toEqual(expected1);

    const expected2 = {
      a: { b: { 'c.d': 1, e: 2 } },
      x: { y: { z: 3 } }, // 'z' is at depth 2, so it gets unflattened
      p: { q: { 'r.s.t': 4 } },
    };
    expect(unflattenObject(flatObj, { maxDepth: 2 })).toEqual(expected2);

    const expected3 = {
      a: { b: { c: { d: 1 }, e: 2 } },
      x: { y: { z: 3 } },
      p: { q: { r: { 's.t': 4 } } },
    };
    expect(unflattenObject(flatObj, { maxDepth: 3 })).toEqual(expected3);

    const expectedInfinity = {
      a: { b: { c: { d: 1 }, e: 2 } },
      x: { y: { z: 3 } },
      p: { q: { r: { s: { t: 4 } } } },
    };
    expect(unflattenObject(flatObj, { maxDepth: Infinity })).toEqual(expectedInfinity);
    expect(unflattenObject(flatObj)).toEqual(expectedInfinity); // test default behavior
  });
});
