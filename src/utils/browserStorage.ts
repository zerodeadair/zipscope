// Optional browser preferences must never prevent access to the dashboard.
export function readStored<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try { const raw = localStorage.getItem(key); if (raw === null) return fallback; const value: unknown = JSON.parse(raw); return valid(value) ? value : fallback; }
  catch { return fallback; }
}
export function readText(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function writeStored(key: string, value: string): boolean {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
