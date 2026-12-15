// Minimal in-memory localStorage so the persisted store works under Node.
const data = new Map<string, string>();
const storage: Storage = {
  get length() {
    return data.size;
  },
  clear: () => data.clear(),
  getItem: (k) => data.get(k) ?? null,
  key: (i) => [...data.keys()][i] ?? null,
  removeItem: (k) => void data.delete(k),
  setItem: (k, v) => void data.set(k, String(v)),
};
(globalThis as { localStorage?: Storage }).localStorage = storage;
