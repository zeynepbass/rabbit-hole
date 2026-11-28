import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/atoms/Button'
import { Input, Select, Textarea } from '@/components/atoms/Input'
import { Constellation } from '@/components/molecules/Constellation'
import { FormField } from '@/components/molecules/FormField'
import { SegmentedControl } from '@/components/molecules/SegmentedControl'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { MAP_CATEGORIES, type KnowledgeMap } from '@/types/domain'
import { COVER_IMAGES, mapFormSchema, VISIBILITY_LABEL, type MapFormValues } from '../schema'

const randomSeed = () => Math.floor(Math.random() * 10_000)

interface MapFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  map?: KnowledgeMap
  pending?: boolean
  onSubmit: (values: MapFormValues) => Promise<unknown>
}

function MapForm({ map, pending, onSubmit, onCancel }: Omit<MapFormDialogProps, 'open' | 'onOpenChange'> & { onCancel: () => void }) {
  const [initialSeed] = useState(randomSeed)
  const form = useForm<MapFormValues>({
    resolver: zodResolver(mapFormSchema),
    defaultValues: map
      ? { title: map.title, description: map.description, category: map.category, visibility: map.visibility, cover: map.cover }
      : { title: '', description: '', category: 'Psikoloji', visibility: 'private', cover: { type: 'constellation', seed: initialSeed } },
  })
  const cover = useWatch({ control: form.control, name: 'cover' })
  const { errors } = form.formState

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      form.setError('root', { message: getErrorMessage(error) })
    }
  })

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {errors.root?.message ? (
        <p role="alert" className="rounded-r2 border border-danger/30 bg-danger/12 px-3.5 py-2.5 text-sm text-danger-text">
          {errors.root.message}
        </p>
      ) : null}
      <FormField label="Başlık" error={errors.title?.message}>
        <Input autoFocus placeholder="Ör. Zihnin Kısayolları" {...form.register('title')} />
      </FormField>
      <FormField label="Açıklama" error={errors.description?.message} hint="Haritanın neyi keşfettiğini bir cümleyle anlat.">
        <Textarea rows={3} placeholder="Bu harita…" {...form.register('description')} />
      </FormField>
      <FormField label="Kategori" error={errors.category?.message}>
        <Select {...form.register('category')}>
          {MAP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </FormField>
      <fieldset>
        <legend className="mb-[7px] text-[13px] font-medium text-t2">Görünürlük</legend>
        <Controller
          control={form.control}
          name="visibility"
          render={({ field }) => (
            <SegmentedControl
              label="Görünürlük"
              value={field.value}
              onChange={field.onChange}
              options={(['private', 'public', 'draft'] as const).map((v) => ({ value: v, label: VISIBILITY_LABEL[v] }))}
            />
          )}
        />
      </fieldset>
      <fieldset>
        <legend className="mb-[7px] text-[13px] font-medium text-t2">Kapak</legend>
        <div role="radiogroup" aria-label="Kapak görseli" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          <button
            type="button"
            role="radio"
            aria-checked={cover.type === 'constellation'}
            aria-label="Üretken takımyıldız kapağı"
            onClick={() => form.setValue('cover', { type: 'constellation', seed: cover.type === 'constellation' ? cover.seed : randomSeed() }, { shouldDirty: true })}
            className={cn('relative aspect-[1.9] overflow-hidden rounded-lg border border-b2', cover.type === 'constellation' && 'ring-2 ring-cyan')}
          >
            <Constellation seed={cover.type === 'constellation' ? cover.seed : 7} className="size-full" />
            {cover.type === 'constellation' ? <Check className="absolute top-1 right-1 size-4 rounded-full bg-cyan p-0.5 text-on-cyan" aria-hidden="true" /> : null}
          </button>
          {COVER_IMAGES.map((img) => {
            const active = cover.type === 'image' && cover.src === img.src
            return (
              <button
                key={img.src}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${img.label} kapağı`}
                onClick={() => form.setValue('cover', { type: 'image', src: img.src }, { shouldDirty: true })}
                className={cn('relative aspect-[1.9] overflow-hidden rounded-lg border border-b2', active && 'ring-2 ring-cyan')}
              >
                <img src={img.src} alt="" loading="lazy" className="size-full object-cover" />
                {active ? <Check className="absolute top-1 right-1 size-4 rounded-full bg-cyan p-0.5 text-on-cyan" aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>
        {cover.type === 'constellation' ? (
          <Button variant="ghost" size="sm" className="mt-2 -ml-3" onClick={() => form.setValue('cover', { type: 'constellation', seed: randomSeed() }, { shouldDirty: true })}>
            <Shuffle /> Yeni takımyıldız üret
          </Button>
        ) : null}
      </fieldset>
      <DialogFooter className="mt-1">
        <DialogClose asChild>
          <Button variant="ghost" onClick={onCancel}>
            Vazgeç
          </Button>
        </DialogClose>
        <Button type="submit" variant="primary" loading={pending}>
          {map ? 'Değişiklikleri kaydet' : 'Haritayı oluştur'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function MapFormDialog({ open, onOpenChange, map, pending, onSubmit }: MapFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        variant="sheet"
        className="md:max-w-[560px] md:w-[560px]"
        title={map ? 'Haritayı düzenle' : 'Yeni bilgi haritası'}
        description={map ? 'Başlık, açıklama, kategori ve kapak bilgilerini güncelle.' : 'Tek bir merakla başla; düğümleri sonra eklersin.'}
      >
        {open ? <MapForm map={map} pending={pending} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  )
}
