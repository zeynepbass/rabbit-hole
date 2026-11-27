export function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'Beklenmeyen bir hata oluştu.'
}
