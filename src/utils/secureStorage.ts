type StoredPayload<T> = {
  v: T;
  ts: number;
  ttl?: number; // ms
};

const hasLocalStorage = () => {
  try {
    const key = '__ls_test__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
};

const encode = (obj: unknown) => {
  const json = JSON.stringify(obj);
  // Stub "encryption". Replace with real crypto in backend.
  return typeof btoa === 'function' ? btoa(json) : json;
};

const decode = <T>(str: string): T => {
  try {
    const json = typeof atob === 'function' ? atob(str) : str;
    return JSON.parse(json) as T;
  } catch {
    // If decoding fails, treat as raw JSON
    return JSON.parse(str) as T;
  }
};

export interface SecureStorage {
  get<T>(key: string, defaultValue?: T | null): T | null;
  set<T>(key: string, value: T, options?: { ttlMs?: number }): void;
  remove(key: string): void;
  clearNamespace(): void;
}

export function createSecureStorage(namespace = 'akchat'): SecureStorage {
  const mem = new Map<string, string>();
  const useLS = hasLocalStorage();
  const prefix = `sec:${namespace}:`;

  const readRaw = (k: string) => (useLS ? window.localStorage.getItem(k) : mem.get(k) || null);
  const writeRaw = (k: string, v: string) => {
    if (useLS) window.localStorage.setItem(k, v);
    else mem.set(k, v);
  };
  const removeRaw = (k: string) => {
    if (useLS) window.localStorage.removeItem(k);
    else mem.delete(k);
  };

  return {
    get<T>(key: string, defaultValue: T | null = null): T | null {
      const raw = readRaw(prefix + key);
      if (!raw) return defaultValue;
      const payload = decode<StoredPayload<T>>(raw);
      if (payload.ttl && Date.now() - payload.ts > payload.ttl) {
        removeRaw(prefix + key);
        return defaultValue;
      }
      return payload.v ?? defaultValue;
    },
    set<T>(key: string, value: T, options?: { ttlMs?: number }): void {
      const payload: StoredPayload<T> = { v: value, ts: Date.now(), ttl: options?.ttlMs };
      writeRaw(prefix + key, encode(payload));
    },
    remove(key: string): void {
      removeRaw(prefix + key);
    },
    clearNamespace(): void {
      if (useLS) {
        const toRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i) || '';
          if (k.startsWith(prefix)) toRemove.push(k);
        }
        toRemove.forEach(k => window.localStorage.removeItem(k));
      } else {
        [...mem.keys()].filter(k => k.startsWith(prefix)).forEach(k => mem.delete(k));
      }
    },
  };
}

const defaultStorage = createSecureStorage('akchat');
export default defaultStorage;