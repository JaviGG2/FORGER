export interface StoredBallot {
  id: string
  ballotNo: number
  name: string
  votes: Record<string, string>
  createdAt: string
}

export type TrendDirection = 'up' | 'down' | 'flat'

export interface TrendNominee {
  title: string
  trend: TrendDirection
}

export interface TrendCategory {
  id: string
  nominees: TrendNominee[]
}

export interface TrendsSnapshot {
  updatedAt: string
  totalBallots: number
  minBallots: number
  windowSize: number
  categories: TrendCategory[]
}

interface AdminSession {
  token: string
  expiresAt: string
}

interface ApiErrorBody {
  error?: string
  code?: string
}

export class Fgs26ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'Fgs26ApiError'
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, init)
  } catch {
    throw new Fgs26ApiError(0, 'NETWORK', 'No se pudo conectar con el servidor.')
  }

  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const error = (body || {}) as ApiErrorBody
    throw new Fgs26ApiError(
      response.status,
      error.code || 'REQUEST_FAILED',
      error.error || 'No se pudo completar la operación.',
    )
  }

  return body as T
}

const jsonHeaders = { 'Content-Type': 'application/json' }

export async function checkNameAvailable(name: string) {
  const data = await request<{ available: boolean }>('/api/ballots/check-name', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ name }),
  })
  return data.available
}

export async function createBallot(name: string, votes: Record<string, string>) {
  const data = await request<{ ballot: StoredBallot }>('/api/ballots', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ name, votes }),
  })
  return data.ballot
}

export async function fetchTrends(signal?: AbortSignal) {
  return request<TrendsSnapshot>('/api/results/trends', { signal })
}

export async function createAdminSession(password: string) {
  return request<AdminSession>('/api/admin/session', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ password }),
  })
}

export async function fetchBallots(token: string) {
  const data = await request<{ ballots: StoredBallot[] }>('/api/admin/ballots', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data.ballots
}

export async function resetBallots(token: string) {
  return request<{ deleted: number }>('/api/admin/ballots', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}
