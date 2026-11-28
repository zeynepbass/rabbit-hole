import { ReactFlowProvider } from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import './editor.css'
import { ArrowLeft, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/atoms/Button'
import { buttonVariants } from '@/components/atoms/button-variants'
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog'
import { OrbitLoader } from '@/components/molecules/PageLoader'
import { ErrorState } from '@/components/molecules/StateViews'
import { useCurrentUser } from '@/features/auth/api'
import { useDuplicateMap, useMap, useUpdateMap } from '@/features/knowledge-maps/api'
import { getErrorMessage } from '@/lib/errors'
import { graphService, parseGraphFile } from '@/services/graph.service'
import type { GraphDocument } from '@/types/graph'
import type { KnowledgeMap } from '@/types/domain'
import { useGraph } from './api'
import { Counter, ConnectBanner, Legend, ZoomControls } from './components/CanvasOverlays'
import { EdgeKindDialog } from './components/EdgeKindDialog'
import { EditorCanvas } from './components/EditorCanvas'
import { EditorTopBar } from './components/EditorTopBar'
import { NodeListPanel } from './components/NodeListPanel'
import { NodePanel, type PanelTab } from './components/NodePanel'
import { MobileDock, ToolRail } from './components/ToolRail'
import { useAutosave } from './hooks/useAutosave'
import { useEditorActions } from './hooks/useEditorActions'
import { useEditorShortcuts } from './hooks/useEditorShortcuts'
import { toEdgeRecord, toNodeRecord } from './store/graph-ops'
import { useEditorStore } from './store/editor-store'

function EmptyCanvas({ onAdd }: { onAdd: () => void }) {
  const readOnly = useEditorStore((s) => s.readOnly)
  const empty = useEditorStore((s) => s.nodes.length === 0)
  if (!empty) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-6 text-center">
      <div className="pointer-events-auto max-w-sm">
        <img src="/illustrations/empty-state-first-node.svg" alt="" className="mx-auto mb-5 h-36" />
        <h2 className="h3">Boş bir gökyüzü</h2>
        <p className="mt-2 text-sm text-t2">Her evren tek bir merakla başlar. Ör. “Neden rüya görürüz?”</p>
        {readOnly ? null : (
          <Button variant="primary" className="mt-5" onClick={onAdd}>
            <Plus /> İlk düğümü ekle
          </Button>
        )}
      </div>
    </div>
  )
}

function Editor({ map, graph }: { map: KnowledgeMap; graph: GraphDocument }) {
  const actions = useEditorActions()
  const navigate = useNavigate()
  const readOnly = useEditorStore((s) => s.readOnly)
  const searchRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [listOpen, setListOpen] = useState(false)
  const [minimap, setMinimap] = useState(true)
  const [panelTab, setPanelTab] = useState<PanelTab>('detail')
  const [confirmReload, setConfirmReload] = useState(false)
  const { status, save } = useAutosave(map.id, graph.savedAt, !readOnly)
  const updateMap = useUpdateMap()
  const duplicate = useDuplicateMap()

  useEditorShortcuts({
    actions,
    onSave: () => void save(),
    onFocusSearch: () => searchRef.current?.focus(),
    onToggleList: () => setListOpen((o) => !o),
  })

  const onExport = () => {
    const { nodes, edges } = useEditorStore.getState()
    const blob = new Blob([JSON.stringify({ version: 1, title: map.title, exportedAt: new Date().toISOString(), nodes: nodes.map(toNodeRecord), edges: edges.map(toEdgeRecord) }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${map.title.toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/gi, '-')}.rabbithole.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Harita JSON olarak indirildi.')
  }

  const onImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 5_000_000) throw new Error('Dosya 5 MB sınırını aşıyor.')
      const doc = parseGraphFile(await file.text())
      useEditorStore.getState().replaceGraph(doc)
      setTimeout(actions.fit, 50)
      toast.success(`${doc.nodes.length} düğüm ve ${doc.edges.length} bağlantı içe aktarıldı.`, { action: { label: 'Geri al', onClick: () => useEditorStore.getState().undo() } })
    } catch (error) {
      toast.error(`İçe aktarılamadı: ${getErrorMessage(error)}`)
    }
  }

  const reload = async () => {
    setConfirmReload(false)
    try {
      const doc = await graphService.load(map.id)
      useEditorStore.getState().load(doc, readOnly)
      setTimeout(actions.fit, 50)
      toast.success('Kayıtlı sürüm yeniden yüklendi.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-void">
      <a href="#rh-canvas" className="sr-only z-50 rounded-lg bg-cyan px-4 py-2 font-semibold text-on-cyan focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Tuvale geç
      </a>
      <EditorTopBar
        map={map}
        status={status}
        onRetrySave={() => void save()}
        searchRef={searchRef}
        onJump={actions.focusNode}
        onExport={onExport}
        onImport={() => fileRef.current?.click()}
        onReload={() => (status.state === 'saved' ? void reload() : setConfirmReload(true))}
        publishing={updateMap.isPending}
        duplicating={duplicate.isPending}
        onPublish={() =>
          updateMap.mutate(
            { id: map.id, patch: { visibility: 'public' } },
            { onSuccess: () => toast.success('Harita yayınlandı; artık Keşfet sayfasında görünüyor.'), onError: (err) => toast.error(getErrorMessage(err)) },
          )
        }
        onDuplicate={() =>
          duplicate.mutate(map.id, {
            onSuccess: (copy) => {
              toast.success('Harita kopyalandı. Artık düzenleyebilirsin.')
              void navigate(`/app/maps/${copy.id}`)
            },
            onError: (err) => toast.error(getErrorMessage(err)),
          })
        }
      />
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => void onImportFile(e)} aria-label="İçe aktarılacak JSON dosyası" tabIndex={-1} />
      <main className="flex min-h-0 flex-1">
        <div id="rh-canvas" className="relative min-w-0 flex-1" tabIndex={-1}>
          <EditorCanvas
            actions={actions}
            showMinimap={minimap}
            onOpenNotes={(id) => {
              useEditorStore.getState().select(id)
              setPanelTab('notes')
            }}
          />
          <ToolRail actions={actions} listOpen={listOpen} onToggleList={() => setListOpen((o) => !o)} minimap={minimap} onToggleMinimap={() => setMinimap((m) => !m)} />
          <MobileDock actions={actions} listOpen={listOpen} onToggleList={() => setListOpen((o) => !o)} />
          <Counter />
          <ConnectBanner />
          <ZoomControls actions={actions} />
          {minimap ? <Legend /> : null}
          <EmptyCanvas onAdd={() => actions.addAt('main', { x: 0, y: 0 })} />
          {listOpen ? <NodeListPanel actions={actions} onClose={() => setListOpen(false)} /> : null}
        </div>
        <NodePanel actions={actions} mapDescription={map.description} tab={panelTab} onTab={setPanelTab} />
      </main>
      <EdgeKindDialog />
      <ConfirmDialog
        open={confirmReload}
        onOpenChange={setConfirmReload}
        title="Kaydedilmemiş değişiklikler silinsin mi?"
        description="Kayıtlı sürüm yüklenirse son kayıttan sonra yaptığın değişiklikler kaybolur."
        confirmLabel="Yeniden yükle"
        onConfirm={() => void reload()}
      />
    </div>
  )
}

export function KnowledgeGraphPage() {
  const { mapId } = useParams()
  const { data: user } = useCurrentUser()
  const mapQuery = useMap(mapId)
  const graphQuery = useGraph(mapId)
  const loadedFor = useEditorStore((s) => s.mapId)
  const loadedRef = useRef<string | null>(null)

  const map = mapQuery.data
  const graph = graphQuery.data
  const readOnly = Boolean(map && user && map.ownerId !== user.id)

  useEffect(() => {
    if (!graph || !map || !user || loadedRef.current === graph.mapId) return
    loadedRef.current = graph.mapId
    useEditorStore.getState().load(graph, readOnly)
  }, [graph, map, user, readOnly])

  useEffect(
    () => () => {
      loadedRef.current = null
      useEditorStore.setState({ mapId: null })
    },
    [],
  )

  useEffect(() => {
    if (map) document.title = `${map.title} · RABBIT HOLE`
    return () => {
      document.title = 'RABBIT HOLE · Merakın haritası'
    }
  }, [map])

  const error = mapQuery.error ?? graphQuery.error
  if (error) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <div>
          <ErrorState title="Harita açılamadı" error={error} onRetry={() => void Promise.all([mapQuery.refetch(), graphQuery.refetch()])} />
          <div className="text-center">
            <Link to="/app/maps" className={buttonVariants({ variant: 'ghost' })}>
              <ArrowLeft /> Haritalarıma dön
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (!map || !graph || loadedFor !== map.id) {
    return (
      <main className="grid min-h-dvh place-items-center bg-void" aria-busy="true">
        <div role="status" className="flex flex-col items-center gap-4">
          <OrbitLoader className="size-20" />
          <p className="font-mono text-xs tracking-widest text-t3 uppercase">Graf yükleniyor{map ? ` · ${map.nodeCount} düğüm` : ''}</p>
        </div>
      </main>
    )
  }

  return (
    <ReactFlowProvider>
      <Editor key={map.id} map={map} graph={graph} />
    </ReactFlowProvider>
  )
}
