interface ApiErrorLike {
  statusCode?: number
  status?: number
  response?: { status?: number }
  data?: { code?: string; statusCode?: number; data?: { code?: string } }
}

export function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const value = error as ApiErrorLike
  return value.statusCode ?? value.status ?? value.response?.status ?? value.data?.statusCode
}

export function getErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return 'UNKNOWN'
  const value = error as ApiErrorLike
  return value.data?.data?.code ?? value.data?.code ?? 'UNKNOWN'
}

export function canFallbackToLocal(error: unknown): boolean {
  const status = getErrorStatus(error)
  return status === undefined || status === 404 || status >= 500
}
