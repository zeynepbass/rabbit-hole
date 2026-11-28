import { AVATAR_MAX_BYTES, AVATAR_TYPES } from './schema'

export function validateAvatar(file: File) {
  if (!AVATAR_TYPES.includes(file.type)) return 'Yalnızca PNG, JPEG ya da WebP görsel yükleyebilirsin.'
  if (file.size > AVATAR_MAX_BYTES) return 'Görsel en fazla 2 MB olabilir.'
  return null
}

export function resizeAvatar(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(url)
        reject(new Error('Görsel işlenemedi.'))
        return
      }
      const side = Math.min(img.width, img.height)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Görsel okunamadı.'))
    }
    img.src = url
  })
}
