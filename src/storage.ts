export function readLocal<T>(key: string, fallback: T): T {
  try {
    const json = localStorage.getItem(key);
    return json === null ? fallback : JSON.parse(json) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function remember(key: string, value: unknown) {
  try {
    writeLocal(key, value);
  } catch {
    // Editing remains available when browser storage is disabled or full.
  }
}
