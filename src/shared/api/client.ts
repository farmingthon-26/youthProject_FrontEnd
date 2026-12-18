const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = `HTTP ${response.status}`
    try {
      const body = (await response.json()) as {
        detail?: string | Array<{ loc?: Array<string | number>; msg?: string }>
      }
      if (typeof body.detail === 'string') {
        message = body.detail
      } else if (Array.isArray(body.detail)) {
        message = body.detail
          .map((d) => {
            const loc = Array.isArray(d.loc) ? d.loc.slice(1).join('.') : ''
            return loc ? `${loc}: ${d.msg ?? ''}` : (d.msg ?? '')
          })
          .filter(Boolean)
          .join('\n')
      }
    } catch {
      const text = await response.text().catch(() => '')
      if (text) message = text
    }
    throw new ApiError(response.status, message)
  }

  return (await response.json()) as T
}
