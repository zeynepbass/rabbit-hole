const PREFIX = 'rh:v1:'

export class StorageError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'StorageError'
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(PREFIX + key)
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    throw new StorageError('Kayıtlı veriler okunamadı. Tarayıcı depolaması bozulmuş olabilir.')
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    throw new StorageError('Değişiklikler kaydedilemedi: tarayıcı depolama alanı dolu olabilir.')
  }
}

export function removeKey(key: string) {
  localStorage.removeItem(PREFIX + key)
}

export function listKeys(prefix: string) {
  const out: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k?.startsWith(PREFIX + prefix)) out.push(k.slice(PREFIX.length))
  }
  return out
}
