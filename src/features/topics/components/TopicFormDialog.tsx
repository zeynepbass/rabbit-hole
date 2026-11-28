import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/atoms/Button'
import { Input, Select, Textarea } from '@/components/atoms/Input'
import { NodeShape } from '@/components/atoms/NodeShape'
import { FormField } from '@/components/molecules/FormField'
import { SegmentedControl } from '@/components/molecules/SegmentedControl'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/errors'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { MAP_CATEGORIES, type Topic } from '@/types/domain'
import { NODE_KINDS } from '@/types/graph'
import { topicFormSchema, type TopicFormValues } from '../schema'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  topic?: Topic
  pending?: boolean
  onSubmit: (values: TopicFormValues) => Promise<unknown>
}

function TopicForm({ topic, pending, onSubmit }: Pick<Props, 'topic' | 'pending' | 'onSubmit'>) {
  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicFormSchema),
    defaultValues: topic
      ? { title: topic.title, description: topic.description, category: topic.category, kind: topic.kind }
      : { title: '', description: '', category: 'Psikoloji', kind: 'concept' },
  })
  const { errors } = form.formState
  const kind = useWatch({ control: form.control, name: 'kind' })
  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      form.setError('title', { message: getErrorMessage(error) })
    }
  })
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FormField label="Konu adı" error={errors.title?.message}>
        <Input autoFocus placeholder="Ör. Kayıp Kaçınma" {...form.register('title')} />
      </FormField>
      <FormField label="Açıklama" error={errors.description?.message}>
        <Textarea rows={3} placeholder="Bu konu neyi anlatıyor?" {...form.register('description')} />
      </FormField>
      <FormField label="Kategori" error={errors.category?.message}>
        <Select {...form.register('category')}>
          {MAP_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </FormField>
      <fieldset>
        <legend className="mb-[7px] text-[13px] font-medium text-t2">Tür</legend>
        <Controller
          control={form.control}
          name="kind"
          render={({ field }) => (
            <SegmentedControl
              label="Konu türü"
              value={field.value}
              onChange={field.onChange}
              options={NODE_KINDS.map((k) => ({ value: k, label: <NodeShape kind={k} size={16} />, ariaLabel: NODE_KIND_META[k].label }))}
            />
          )}
        />
        <p className="mt-1.5 text-xs text-t3">{NODE_KIND_META[kind].label}</p>
      </fieldset>
      <DialogFooter className="mt-1">
        <DialogClose asChild>
          <Button variant="ghost">Vazgeç</Button>
        </DialogClose>
        <Button type="submit" variant="primary" loading={pending}>
          {topic ? 'Kaydet' : 'Konuyu oluştur'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function TopicFormDialog({ open, onOpenChange, topic, pending, onSubmit }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="sheet" title={topic ? 'Konuyu düzenle' : 'Yeni konu'} description="Konular, haritalarından bağımsız kişisel kütüphanendir.">
        {open ? <TopicForm topic={topic} pending={pending} onSubmit={onSubmit} /> : null}
      </DialogContent>
    </Dialog>
  )
}
