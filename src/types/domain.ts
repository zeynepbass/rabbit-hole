import type { EdgeKind, NodeKind } from './graph'

export const MAP_CATEGORIES = ['Psikoloji', 'Bilim', 'Felsefe', 'Tarih', 'Doğa', 'Sanat', 'Teknoloji', 'Dil'] as const
export type MapCategory = (typeof MAP_CATEGORIES)[number]

export type Visibility = 'public' | 'private' | 'draft'

export type MapCover = { type: 'image'; src: string } | { type: 'constellation'; seed: number }

export interface User {
  id: string
  name: string
  username: string
  email: string
  bio: string
  avatarUrl: string | null
  location: string
  website: string
  createdAt: string
}

export interface KnowledgeMap {
  id: string
  ownerId: string
  title: string
  description: string
  category: MapCategory
  visibility: Visibility
  cover: MapCover
  nodeCount: number
  edgeCount: number
  likes: number
  createdAt: string
  updatedAt: string
}

export interface Topic {
  id: string
  ownerId: string
  title: string
  description: string
  category: MapCategory
  kind: NodeKind
  relatedIds: string[]
  favorite: boolean
  createdAt: string
  updatedAt: string
}

export interface CatalogLink {
  to: string
  relation: EdgeKind
  reason: string
}

export interface CatalogTopic {
  slug: string
  title: string
  kind: NodeKind
  category: MapCategory
  summary: string
  mapCount: number
  links: CatalogLink[]
}

export interface Journey {
  id: string
  ownerId: string
  title: string
  stops: string[]
  position: number
  createdAt: string
  updatedAt: string
}

export type DiscoveryEventKind = 'visited' | 'added' | 'question' | 'connection' | 'source' | 'journey'

export interface DiscoveryEvent {
  id: string
  userId: string
  kind: DiscoveryEventKind
  title: string
  detail: string
  mapId: string | null
  mapTitle: string | null
  topicSlug: string | null
  createdAt: string
}

export interface FeaturedJourney {
  id: string
  title: string
  author: string
  stops: string[]
  minutes: number
}
