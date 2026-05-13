const BASE = '/api'

export async function apiGet(path: string) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

export async function apiPost(path: string, body: any) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

export async function apiUpload(path: string, file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}${path}`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Upload failed ${res.status}`)
  }
  return res.json()
}

export const FEATURE_LABELS: Record<string, string> = {
  CRIM: 'Crime Rate', ZN: 'Residential Zone', INDUS: 'Industry %',
  CHAS: 'River Adj.', NOX: 'NOX Conc.', RM: 'Avg Rooms',
  AGE: 'Pre-1940 %', DIS: 'Distance', RAD: 'Hwy Access',
  TAX: 'Tax Rate', PTRATIO: 'Pupil/Teacher', B: 'B Index', LSTAT: 'Low Status %',
}

export const FEATURE_DEFAULTS: Record<string, number> = {
  CRIM: 0.02, ZN: 0.0, INDUS: 7.07, CHAS: 0.0, NOX: 0.469,
  RM: 6.421, AGE: 78.9, DIS: 4.967, RAD: 2.0, TAX: 242.0,
  PTRATIO: 17.8, B: 396.9, LSTAT: 9.14,
}

export const FEATURE_RANGES: Record<string, [number, number, number]> = {
  // [min, max, step]
  CRIM: [0, 90, 0.01], ZN: [0, 100, 0.5], INDUS: [0, 28, 0.1],
  CHAS: [0, 1, 1], NOX: [0.38, 0.87, 0.001], RM: [3, 9, 0.01],
  AGE: [0, 100, 0.1], DIS: [1, 12, 0.01], RAD: [1, 24, 1],
  TAX: [180, 720, 1], PTRATIO: [12, 22, 0.1], B: [0, 396.9, 0.1],
  LSTAT: [1, 38, 0.1],
}
