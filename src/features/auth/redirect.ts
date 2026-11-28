export function safeNext(next: string | null) {
  return next && next.startsWith('/app') && !next.startsWith('//') ? next : '/app'
}
