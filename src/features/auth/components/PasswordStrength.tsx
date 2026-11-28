import { Check, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PASSWORD_RULES, passwordScore } from '../schemas'

const LEVELS = [
  { label: 'Çok zayıf', color: 'bg-danger' },
  { label: 'Zayıf', color: 'bg-danger' },
  { label: 'Orta', color: 'bg-ember' },
  { label: 'Güçlü', color: 'bg-moss' },
  { label: 'Çok güçlü', color: 'bg-moss' },
]

export function PasswordStrength({ value, showRules = false }: { value: string; showRules?: boolean }) {
  const score = passwordScore(value)
  const level = LEVELS[score]
  return (
    <div className="mt-2">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('h-1 flex-1 rounded-full bg-s4 transition-colors', i <= score && level.color)} />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-t3" aria-live="polite">
        Şifre gücü: <span className="text-t2">{value ? level.label : '—'}</span>
      </p>
      {showRules ? (
        <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
          {PASSWORD_RULES.map((r) => {
            const ok = r.test(value)
            return (
              <li key={r.id} className={cn('flex items-center gap-1.5', ok ? 'text-moss' : 'text-t3')}>
                {ok ? <Check className="size-3.5" aria-hidden="true" /> : <Circle className="size-3" aria-hidden="true" />}
                {r.label}
                <span className="sr-only">{ok ? '(sağlandı)' : '(eksik)'}</span>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
