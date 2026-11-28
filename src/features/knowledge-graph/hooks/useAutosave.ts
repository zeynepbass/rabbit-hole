import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '@/lib/errors'
import { qk } from '@/lib/query-keys'
import { graphService } from '@/services/graph.service'
import { toEdgeRecord, toNodeRecord } from '../store/graph-ops'
import { useEditorStore } from '../store/editor-store'

export type SaveStatus = { state: 'saved'; at: string } | { state: 'pending' } | { state: 'saving' } | { state: 'error'; message: string }

const DEBOUNCE_MS = 800

export function useAutosave(mapId: string, initialSavedAt: string, enabled: boolean) {
  const qc = useQueryClient()
  const [status, setStatus] = useState<SaveStatus>({ state: 'saved', at: initialSavedAt })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const savedRevision = useRef(0)

  const save = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    const { nodes, edges, revision, mapId: current } = useEditorStore.getState()
    if (current !== mapId || revision === savedRevision.current) return
    setStatus({ state: 'saving' })
    try {
      const doc = await graphService.save(mapId, nodes.map(toNodeRecord), edges.map(toEdgeRecord))
      savedRevision.current = revision
      qc.setQueryData(qk.graph(mapId), doc)
      void qc.invalidateQueries({ queryKey: ['maps'] })
      setStatus(useEditorStore.getState().revision === revision ? { state: 'saved', at: doc.savedAt } : { state: 'pending' })
    } catch (error) {
      setStatus({ state: 'error', message: getErrorMessage(error) })
    }
  }, [mapId, qc])

  useEffect(() => {
    if (!enabled) return
    savedRevision.current = useEditorStore.getState().revision
    const unsubscribe = useEditorStore.subscribe((s, prev) => {
      if (s.revision === prev.revision || s.mapId !== mapId) return
      if (s.revision === savedRevision.current) {
        setStatus((st) => (st.state === 'pending' ? { state: 'saved', at: new Date().toISOString() } : st))
        return
      }
      setStatus({ state: 'pending' })
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void save(), DEBOUNCE_MS)
    })
    return () => {
      unsubscribe()
      if (timer.current) clearTimeout(timer.current)
    }
  }, [enabled, mapId, save])

  useEffect(() => {
    const dirty = status.state === 'pending' || status.state === 'saving' || status.state === 'error'
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [status.state])

  useEffect(
    () => () => {
      if (timer.current) void save()
    },
    [save],
  )

  return { status, save }
}
