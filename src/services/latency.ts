const isTest = import.meta.env.MODE === 'test'

export function mockLatency(min = 120, max = 280) {
  if (isTest) return Promise.resolve()
  return new Promise<void>((resolve) => setTimeout(resolve, min + Math.random() * (max - min)))
}

export class NotFoundError extends Error {
  constructor(what: string) {
    super(`${what} bulunamadı.`)
    this.name = 'NotFoundError'
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super('Bu işlem için yetkin yok.')
    this.name = 'ForbiddenError'
  }
}
