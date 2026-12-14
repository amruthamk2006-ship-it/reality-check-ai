// Single place that knows where the backend lives.
// Demo mode (default) never touches the network. To connect the FastAPI backend:
//   VITE_USE_DEMO=false  and  VITE_API_BASE_URL=http://localhost:8000
export const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')
export const USE_DEMO = String(import.meta.env.VITE_USE_DEMO ?? 'true') !== 'false'

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}

export async function request(path, { method = 'GET', body, signal, headers } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method, signal,
      headers: { ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the analysis server. Check that the backend is running.', 0)
  }
  if (!res.ok) throw new ApiError(`Server responded with ${res.status}`, res.status)
  return res.json()
}
