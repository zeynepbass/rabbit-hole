export const qk = {
  me: ['me'] as const,
  creators: ['creators'] as const,
  user: (username: string) => ['user', username] as const,
  maps: {
    mine: ['maps', 'mine'] as const,
    public: (q: object) => ['maps', 'public', q] as const,
    detail: (id: string) => ['maps', 'detail', id] as const,
  },
  graph: (mapId: string) => ['graph', mapId] as const,
  topics: {
    all: ['topics'] as const,
    detail: (id: string) => ['topics', id] as const,
  },
  discovery: {
    history: ['discovery', 'history'] as const,
    recommendations: ['discovery', 'recommendations'] as const,
    journeys: ['discovery', 'journeys'] as const,
    journey: (id: string) => ['discovery', 'journeys', id] as const,
  },
}
