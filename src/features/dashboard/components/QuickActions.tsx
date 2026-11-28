import { zodResolver } from '@hookform/resolvers/zod'
import { BookOpen, CircleHelp, Orbit, Route } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/atoms/Button'
import { Kbd } from '@/components/atoms/Chip'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { useCreateMap } from '@/features/knowledge-maps/api'
import { useHotkey, isTypingTarget } from '@/hooks/useHotkey'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'

type Mode = 'question' | 'source' | null

const questionSchema = z.object({ title: z.string().trim().min(5, 'Sorunu biraz daha aç: en az 5 karakter.').max(80, 'En fazla 80 karakter.') })
const sourceSchema = z.object({
  reference: z.string().trim().min(2, 'Kaynağın adını yaz.').max(120, 'En fazla 120 karakter.'),
  title: z.string().trim().min(2, 'Harita adı en az 2 karakter olmalı.').max(80, 'En fazla 80 karakter.'),
})

function QuestionForm({ onDone }: { onDone: (id: string) => void }) {
  const create = useCreateMap()
  const form = useForm({ resolver: zodResolver(questionSchema), defaultValues: { title: '' } })
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async ({ title }) => {
        try {
          const t = title.endsWith('?') ? title : `${title}?`
          const map = await create.mutateAsync({ input: { title: t, description: '', category: 'Felsefe', visibility: 'draft', cover: { type: 'constellation', seed: title.length * 97 } }, options: { rootKind: 'question' } })
          onDone(map.id)
        } catch (e) {
          toast.error(getErrorMessage(e))
        }
      })}
    >
      <FormField label="Merak ettiğin soru" error={form.formState.errors.title?.message}>
        <Input autoFocus placeholder="Ör. Neden rüya görürüz?" {...form.register('title')} />
      </FormField>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="ghost">Vazgeç</Button>
        </DialogClose>
        <Button type="submit" variant="primary" loading={create.isPending}>
          Haritayı başlat
        </Button>
      </DialogFooter>
    </form>
  )
}

function SourceForm({ onDone }: { onDone: (id: string) => void }) {
  const create = useCreateMap()
  const form = useForm({ resolver: zodResolver(sourceSchema), defaultValues: { reference: '', title: '' } })
  const { errors } = form.formState
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit(async ({ reference, title }) => {
        try {
          const map = await create.mutateAsync({ input: { title, description: `${reference} üzerine notlar.`, category: 'Bilim', visibility: 'draft', cover: { type: 'constellation', seed: reference.length * 131 } }, options: { reference } })
          onDone(map.id)
        } catch (e) {
          toast.error(getErrorMessage(e))
        }
      })}
    >
      <FormField label="Kaynak (kitap, makale ya da bağlantı)" error={errors.reference?.message}>
        <Input autoFocus placeholder="Ör. Kahneman, Hızlı ve Yavaş Düşünme (2011)" {...form.register('reference')} />
      </FormField>
      <FormField label="Harita adı" error={errors.title?.message}>
        <Input placeholder="Ör. İki Sistemli Zihin" {...form.register('title')} />
      </FormField>
      <DialogFooter className="mt-0">
        <DialogClose asChild>
          <Button variant="ghost">Vazgeç</Button>
        </DialogClose>
        <Button type="submit" variant="primary" loading={create.isPending}>
          Haritayı oluştur
        </Button>
      </DialogFooter>
    </form>
  )
}

export function QuickActions() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>(null)
  const open = (id: string) => {
    setMode(null)
    toast.success('Harita hazır. İlk bağlantını kur!')
    void navigate(`/app/maps/${id}`)
  }
  const actions = [
    { key: 'N', title: 'Boş harita', text: 'Tek bir merakla başla', icon: Orbit, tone: 'text-cyan bg-cyan/12', run: () => void navigate('/app/maps?new=1') },
    { key: 'Q', title: 'Bir sorudan başla', text: '“Neden…?” ile açılan harita', icon: CircleHelp, tone: 'text-rose bg-rose/14', run: () => setMode('question') },
    { key: 'R', title: 'Kaynaktan oluştur', text: 'Kitap, makale ya da bağlantı', icon: BookOpen, tone: 'text-slate bg-slate/14', run: () => setMode('source') },
    { key: 'J', title: 'Yolculuk başlat', text: 'Bir keşif zinciri anlat', icon: Route, tone: 'text-ember bg-ember/14', run: () => void navigate('/app/journeys') },
  ]
  useHotkey(
    (e) => !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target) && !document.querySelector('[role="dialog"],[role="menu"]') && actions.some((a) => a.key === e.key.toUpperCase()),
    (e) => {
      e.preventDefault()
      actions.find((a) => a.key === e.key.toUpperCase())?.run()
    },
  )
  return (
    <>
      <div className="grid overflow-hidden rounded-r3 border border-b1 bg-s1 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ key, title, text, icon: Icon, tone, run }, i) => (
          <button
            key={key}
            type="button"
            onClick={run}
            aria-keyshortcuts={key}
            className={cn('flex items-center gap-4 p-4 text-left transition-colors hover:bg-s2', i > 0 && 'border-t border-b1 sm:border-t-0', i % 2 === 1 && 'sm:border-l', i >= 2 && 'sm:border-t xl:border-t-0', i > 0 && 'xl:border-l')}
          >
            <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', tone)}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">{title}</span>
              <span className="block truncate text-[13px] text-t2">{text}</span>
            </span>
            <Kbd className="hidden md:inline-flex">{key}</Kbd>
          </button>
        ))}
      </div>
      <Dialog open={mode !== null} onOpenChange={(o) => !o && setMode(null)}>
        <DialogContent variant="sheet" title={mode === 'question' ? 'Bir sorudan başla' : 'Kaynaktan oluştur'} description={mode === 'question' ? 'Soru haritanın merkezine yerleşir; cevaplar etrafında büyür.' : 'Kaynak, haritanın ana konusuna bağlı bir düğüm olarak eklenir.'}>
          {mode === 'question' ? <QuestionForm onDone={open} /> : mode === 'source' ? <SourceForm onDone={open} /> : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
