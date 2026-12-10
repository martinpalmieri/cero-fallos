// Minimal Web Storage stand-in for node tests of browser-only modules.
export function createStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
    keys: () => [...map.keys()],
  };
}

export function grantedRecord(version, at = new Date().toISOString()) {
  return JSON.stringify({ decision: "granted", policyVersion: version, decidedAt: at });
}
