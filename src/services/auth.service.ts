import { createId } from '@/lib/id'
import type { User } from '@/types/domain'
import { db, ready, type StoredUser } from './db'
import { mockLatency } from './latency'
import { hashPassword } from './password'
import { readJson, removeKey, writeJson } from './storage'

const SESSION_DAYS = 14
const RESET_MINUTES = 30

interface Session {
  token: string
  userId: string
  expiresAt: string
}

export class AuthError extends Error {
  readonly field?: 'email' | 'password' | 'username'

  constructor(message: string, field?: 'email' | 'password' | 'username') {
    super(message)
    this.name = 'AuthError'
    this.field = field
  }
}

const toPublic = ({ passwordHash: _h, salt: _s, ...user }: StoredUser): User => user

function readSession(): Session | null {
  const session = readJson<Session | null>('session', null)
  if (!session) return null
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    removeKey('session')
    return null
  }
  return session
}

export function currentUserId() {
  const session = readSession()
  if (!session) throw new AuthError('Oturumun sona erdi. Lütfen yeniden giriş yap.')
  return session.userId
}

function startSession(userId: string) {
  const session: Session = {
    token: crypto.randomUUID(),
    userId,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString(),
  }
  writeJson('session', session)
}

export interface RegisterInput {
  name: string
  username: string
  email: string
  password: string
}

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    await ready()
    const session = readSession()
    if (!session) return null
    const user = db.all('users').find((u) => u.id === session.userId)
    if (!user) {
      removeKey('session')
      return null
    }
    return toPublic(user)
  },

  async login(email: string, password: string): Promise<User> {
    await ready()
    await mockLatency(300, 600)
    const user = db.all('users').find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!user || !user.passwordHash || (await hashPassword(password, user.salt)) !== user.passwordHash) {
      throw new AuthError('E-posta ya da şifre hatalı.', 'password')
    }
    startSession(user.id)
    return toPublic(user)
  },

  async register(input: RegisterInput): Promise<User> {
    await ready()
    await mockLatency(300, 600)
    const users = db.all('users')
    const email = input.email.trim().toLowerCase()
    const username = input.username.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === email)) throw new AuthError('Bu e-posta ile zaten bir hesap var.', 'email')
    if (users.some((u) => u.username === username)) throw new AuthError('Bu kullanıcı adı alınmış.', 'username')
    const salt = crypto.randomUUID()
    const user: StoredUser = {
      id: createId('u'),
      name: input.name.trim(),
      username,
      email,
      bio: '',
      avatarUrl: null,
      location: '',
      website: '',
      createdAt: new Date().toISOString(),
      salt,
      passwordHash: await hashPassword(input.password, salt),
    }
    db.save('users', [...users, user])
    startSession(user.id)
    return toPublic(user)
  },

  async isUsernameAvailable(username: string) {
    await ready()
    const name = username.trim().toLowerCase()
    const sessionUser = readSession()?.userId
    return !db.all('users').some((u) => u.username === name && u.id !== sessionUser)
  },

  async logout() {
    removeKey('session')
  },

  async requestPasswordReset(email: string): Promise<{ email: string; demoToken: string | null }> {
    await ready()
    await mockLatency(300, 600)
    const normalized = email.trim().toLowerCase()
    const user = db.all('users').find((u) => u.email.toLowerCase() === normalized && u.passwordHash)
    if (!user) return { email: normalized, demoToken: null }
    const token = crypto.randomUUID()
    writeJson('password-reset', { token, userId: user.id, expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000).toISOString() })
    return { email: normalized, demoToken: token }
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await ready()
    await mockLatency(300, 600)
    const reset = readJson<{ token: string; userId: string; expiresAt: string } | null>('password-reset', null)
    if (!reset || reset.token !== token || new Date(reset.expiresAt).getTime() < Date.now()) {
      throw new AuthError('Sıfırlama bağlantısı geçersiz ya da süresi dolmuş. Lütfen yeni bir bağlantı iste.')
    }
    const users = db.all('users')
    const index = users.findIndex((u) => u.id === reset.userId)
    if (index < 0) throw new AuthError('Kullanıcı bulunamadı.')
    const salt = crypto.randomUUID()
    users[index] = { ...users[index], salt, passwordHash: await hashPassword(password, salt) }
    db.save('users', users)
    removeKey('password-reset')
  },

  async updateProfile(patch: Partial<Pick<User, 'name' | 'username' | 'bio' | 'avatarUrl' | 'location' | 'website'>>): Promise<User> {
    await ready()
    await mockLatency()
    const userId = currentUserId()
    const users = db.all('users')
    const index = users.findIndex((u) => u.id === userId)
    if (index < 0) throw new AuthError('Kullanıcı bulunamadı.')
    if (patch.username) {
      const username = patch.username.trim().toLowerCase()
      if (users.some((u) => u.username === username && u.id !== userId)) throw new AuthError('Bu kullanıcı adı alınmış.', 'username')
      patch.username = username
    }
    const next = { ...users[index], ...patch }
    users[index] = next
    db.save('users', users)
    return toPublic(next)
  },

  async getUserByUsername(username: string): Promise<User | null> {
    await ready()
    const user = db.all('users').find((u) => u.username === username)
    return user ? toPublic(user) : null
  },

  async listCreators(): Promise<User[]> {
    await ready()
    return db.all('users').map(toPublic)
  },
}
