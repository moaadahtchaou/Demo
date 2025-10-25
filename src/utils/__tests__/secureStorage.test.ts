import { describe, it, expect, beforeEach } from 'vitest';
import { createSecureStorage } from '../secureStorage';

describe('secureStorage', () => {
  let storage = createSecureStorage('test');

  beforeEach(() => {
    storage.clearNamespace();
  });

  it('sets and gets values', () => {
    storage.set('k1', { a: 1 });
    const v = storage.get<{ a: number }>('k1');
    expect(v).toEqual({ a: 1 });
  });

  it('returns default when missing', () => {
    const v = storage.get('missing', 42);
    expect(v).toBe(42);
  });

  it('removes values', () => {
    storage.set('k2', 'abc');
    storage.remove('k2');
    expect(storage.get('k2')).toBeNull();
  });

  it('expires values with ttl', async () => {
    storage.set('ttlKey', 'tmp', { ttlMs: 50 });
    expect(storage.get('ttlKey')).toBe('tmp');
    await new Promise(r => setTimeout(r, 60));
    expect(storage.get('ttlKey')).toBeNull();
  });
});