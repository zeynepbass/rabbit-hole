import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog'
import { getErrorMessage } from '@/lib/errors'
import type { KnowledgeMap } from '@/types/domain'
import { useCreateMap, useDeleteMap, useDuplicateMap, useUpdateMap } from './api'
import { MapFormDialog } from './components/MapFormDialog'

export function useMapActions({ onCreateClose }: { onCreateClose?: () => void } = {}) {
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<KnowledgeMap | null>(null)
  const [deleting, setDeleting] = useState<KnowledgeMap | null>(null)
  const create = useCreateMap()
  const update = useUpdateMap()
  const remove = useDeleteMap()
  const duplicate = useDuplicateMap()

  const closeCreate = (open: boolean) => {
    setCreating(open)
    if (!open) onCreateClose?.()
  }

  const dialogs = (
    <>
      <MapFormDialog
        open={creating}
        onOpenChange={closeCreate}
        pending={create.isPending}
        onSubmit={async (values) => {
          const map = await create.mutateAsync({ input: values })
          closeCreate(false)
          toast.success(`“${map.title}” oluşturuldu.`)
          void navigate(`/app/maps/${map.id}`)
        }}
      />
      <MapFormDialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        map={editing ?? undefined}
        pending={update.isPending}
        onSubmit={async (values) => {
          if (!editing) return
          await update.mutateAsync({ id: editing.id, patch: values })
          setEditing(null)
          toast.success('Harita bilgileri güncellendi.')
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`“${deleting?.title ?? ''}” silinsin mi?`}
        description={`${deleting?.nodeCount ?? 0} düğüm ve ${deleting?.edgeCount ?? 0} bağlantı kalıcı olarak kaldırılacak. Bu işlem geri alınamaz.`}
        confirmLabel="Haritayı sil"
        pending={remove.isPending}
        onConfirm={() => {
          if (!deleting) return
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success(`“${deleting.title}” silindi.`)
              setDeleting(null)
            },
            onError: (error) => toast.error(getErrorMessage(error)),
          })
        }}
      />
    </>
  )

  return {
    dialogs,
    openCreate: () => setCreating(true),
    actions: {
      onEdit: setEditing,
      onDelete: setDeleting,
      onDuplicate: (map: KnowledgeMap) =>
        duplicate.mutate(map.id, {
          onSuccess: (copy) => toast.success(`“${copy.title}” taslak olarak kopyalandı.`),
          onError: (error) => toast.error(getErrorMessage(error)),
        }),
    },
  }
}
