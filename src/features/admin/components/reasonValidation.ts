export function validateReason(reason: string): string | null {
  const length = reason.trim().length
  return length < 5 || length > 300 ? 'يجب أن يكون السبب بين 5 و300 حرفًا.' : null
}
