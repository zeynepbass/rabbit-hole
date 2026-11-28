import { buildSeed, DEMO_CREDENTIALS, DEMO_USER_ID } from '@/data/seed'
import type { DiscoveryEvent, Journey, KnowledgeMap, Topic, User } from '@/types/domain'
import type { GraphDocument } from '@/types/graph'
import { hashPassword } from './password'
import { listKeys, readJson, removeKey, writeJson } from './storage'

export interface StoredUser extends User {
  passwordHash: string
  salt: string
}

interface Collections {
  users: StoredUser[]
  maps: KnowledgeMap[]
  topics: Topic[]
  journeys: Journey[]
  events: DiscoveryEvent[]
}

type Name = keyof Collections

let seeding: Promise<void> | null = null

async function seed() {
  if (readJson<boolean>('seeded', false)) return
  const data = buildSeed(Date.now())
  const salt = crypto.randomUUID()
  const users: StoredUser[] = data.users.map((u) => ({ ...u, passwordHash: '', salt: '' }))
  const demo = users.find((u) => u.id === DEMO_USER_ID)
  if (demo) {
    demo.salt = salt
    demo.passwordHash = await hashPassword(DEMO_CREDENTIALS.password, salt)
  }
  writeJson('users', users)
  writeJson('maps', data.maps)
  writeJson('topics', data.topics)
  writeJson('journeys', data.journeys)
  writeJson('events', data.events)
  for (const g of data.graphs) writeJson(`graph:${g.mapId}`, g)
  writeJson('seeded', true)
}

export function ready() {
  seeding ??= seed().catch((error: unknown) => {
    seeding = null
    throw error
  })
  return seeding
}

export const db = {
  all<N extends Name>(name: N): Collections[N] {
    return readJson<Collections[N]>(name, [] as unknown as Collections[N])
  },
  save<N extends Name>(name: N, rows: Collections[N]) {
    writeJson(name, rows)
  },
  graph(mapId: string) {
    return readJson<GraphDocument | null>(`graph:${mapId}`, null)
  },
  saveGraph(doc: GraphDocument) {
    writeJson(`graph:${doc.mapId}`, doc)
  },
  deleteGraph(mapId: string) {
    removeKey(`graph:${mapId}`)
  },
  graphIds() {
    return listKeys('graph:').map((k) => k.slice('graph:'.length))
  },
}

export function resetForTests() {
  seeding = null
}
