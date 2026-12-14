import { USE_DEMO, request } from './api'

/** POST /api/upload  ->  { file_id }. In demo mode the file stays in the browser. */
export async function uploadMedia(file, { signal } = {}) {
  if (USE_DEMO) return { fileId: `local-${file.name}-${file.size}`, local: true }
  const fd = new FormData()
  fd.append('file', file)
  const data = await request('/api/upload', { method: 'POST', body: fd, signal })
  return { fileId: data.file_id, local: false }
}
