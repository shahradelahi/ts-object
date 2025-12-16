import { describe, expect, it } from 'vitest';

import { flattenObject } from './flattenObject';

describe('flatten', () => {
  it('should flatten a simple nested object with default separator', () => {
    const obj = {
      a: 1,
      b: {
        c: 2,
        d: 3,
      },
    };
    expect(flattenObject(obj)).toEqual({
      a: 1,
      'b.c': 2,
      'b.d': 3,
    });
  });

  it('should flatten an object with arrays and numeric keys', () => {
    const obj = {
      a: 1,
      b: [{ c: 2 }, 3, [4, { e: 5 }]],
    };
    expect(flattenObject(obj)).toEqual({
      a: 1,
      'b.0.c': 2,
      'b.1': 3,
      'b.2.0': 4,
      'b.2.1.e': 5,
    });
  });

  it('should handle different separators', () => {
    const obj = {
      a: 1,
      b: {
        c: 2,
      },
    };
    expect(flattenObject(obj, { separator: '/' })).toEqual({
      a: 1,
      'b/c': 2,
    });
  });

  it('should return a shallow clone if maxDepth is 0', () => {
    const obj = {
      a: 1,
      b: { c: 2 },
      d: [3, 4],
    };
    const result = flattenObject(obj, { maxDepth: 0 });
    expect(result).toEqual({ a: 1, b: { c: 2 }, d: [3, 4] });
    expect(result).not.toBe(obj);
    expect(result['b']).toBe(obj.b);
    expect(result['d']).toBe(obj.d);
  });

  it('should flatten to a specific maxDepth', () => {
    const obj = {
      a: 1,
      b: {
        c: {
          d: 4,
        },
        e: 5,
      },
      f: [
        {
          g: 6,
        },
      ],
    };
    expect(flattenObject(obj, { maxDepth: 1 })).toEqual({
      a: 1,
      b: { c: { d: 4 }, e: 5 },
      f: [
        {
          g: 6,
        },
      ],
    });

    expect(flattenObject(obj, { maxDepth: 2 })).toEqual({
      a: 1,
      'b.c': { d: 4 },
      'b.e': 5,
      'f.0': { g: 6 },
    });
  });

  it('should handle empty objects', () => {
    const obj = {};
    expect(flattenObject(obj)).toEqual({});
  });

  it('should handle objects with empty nested objects', () => {
    const obj = { a: 1, b: {}, c: { d: {} } };
    expect(flattenObject(obj)).toEqual({ a: 1, b: {}, 'c.d': {} });
  });

  it('should handle objects with empty nested arrays', () => {
    const obj = { a: 1, b: [], c: { d: [] } };
    expect(flattenObject(obj)).toEqual({ a: 1, b: [], 'c.d': [] });
  });

  it('should handle null and undefined values', () => {
    const obj = {
      a: 1,
      b: null,
      c: undefined,
      d: { e: null, f: undefined },
    };
    expect(flattenObject(obj)).toEqual({
      a: 1,
      b: null,
      c: undefined,
      'd.e': null,
      'd.f': undefined,
    });
  });

  it('should not flatten non-plain objects (e.g., Date, RegExp)', () => {
    const date = new Date();
    const regex = /abc/g;
    const obj = {
      a: date,
      b: regex,
      c: { d: date, e: regex },
    };
    expect(flattenObject(obj)).toEqual({
      a: date,
      b: regex,
      'c.d': date,
      'c.e': regex,
    });
  });

  it('should handle complex nested structures', () => {
    const obj = {
      user: {
        id: 123,
        details: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          address: {
            street: '123 Main St',
            city: 'Anytown',
            zip: '12345',
          },
        },
        roles: ['admin', 'editor'],
        preferences: null,
      },
      metadata: {
        createdAt: '2023-01-01',
        tags: ['important', 'new'],
      },
    };
    expect(flattenObject(obj)).toEqual({
      'user.id': 123,
      'user.details.name': 'John Doe',
      'user.details.email': 'john.doe@example.com',
      'user.details.address.street': '123 Main St',
      'user.details.address.city': 'Anytown',
      'user.details.address.zip': '12345',
      'user.roles.0': 'admin',
      'user.roles.1': 'editor',
      'user.preferences': null,
      'metadata.createdAt': '2023-01-01',
      'metadata.tags.0': 'important',
      'metadata.tags.1': 'new',
    });
  });

  it('should return an empty object for primitive input', () => {
    expect(flattenObject(123 as any)).toEqual({});
    expect(flattenObject('string' as any)).toEqual({});
    expect(flattenObject(true as any)).toEqual({});
    expect(flattenObject(null as any)).toEqual({});
    expect(flattenObject(undefined as any)).toEqual({});
  });

  it('should not mutate the original object', () => {
    const original = {
      a: 1,
      b: {
        c: 2,
      },
    };
    const cloned = JSON.parse(JSON.stringify(original));
    flattenObject(original);
    expect(original).toEqual(cloned);
  });
});
