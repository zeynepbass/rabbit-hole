import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog'
import { getErrorMessage } from '@/lib/errors'
import type { Topic } from '@/types/domain'
import { useCreateTopic, useDeleteTopic, useUpdateTopic } from './api'
import { TopicFormDialog } from './components/TopicFormDialog'

export function useTopicActions({ onDeleted }: { onDeleted?: () => void } = {}) {
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Topic | null>(null)
  const [deleting, setDeleting] = useState<Topic | null>(null)
  const create = useCreateTopic()
  const update = useUpdateTopic()
  const remove = useDeleteTopic()

  const dialogs = (
    <>
      <TopicFormDialog
        open={creating}
        onOpenChange={setCreating}
        pending={create.isPending}
        onSubmit={async (values) => {
          const t = await create.mutateAsync(values)
          setCreating(false)
          toast.success(`“${t.title}” kütüphanene eklendi.`)
        }}
      />
      <TopicFormDialog
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(null)}
        topic={editing ?? undefined}
        pending={update.isPending}
        onSubmit={async (values) => {
          if (!editing) return
          await update.mutateAsync({ id: editing.id, patch: values })
          setEditing(null)
          toast.success('Konu güncellendi.')
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`“${deleting?.title ?? ''}” silinsin mi?`}
        description={`Konu kütüphanenden kaldırılacak${deleting?.relatedIds.length ? ` ve ${deleting.relatedIds.length} konu bağlantısı kopacak` : ''}. Haritalarındaki düğümler etkilenmez.`}
        confirmLabel="Konuyu sil"
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success(`“${deleting.title}” silindi.`)
              setDeleting(null)
              onDeleted?.()
            },
            onError: (e) => toast.error(getErrorMessage(e)),
          })
        }
      />
    </>
  )

  const toggleFavorite = (t: Topic) =>
    update.mutate({ id: t.id, patch: { favorite: !t.favorite } }, { onError: (e) => toast.error(getErrorMessage(e)) })

  return { dialogs, openCreate: () => setCreating(true), edit: setEditing, remove: setDeleting, toggleFavorite }
}
