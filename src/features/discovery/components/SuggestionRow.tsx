import { ArrowRight, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { NodeShape } from '@/components/atoms/NodeShape'
import { EDGE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import type { Suggestion } from '@/services/discovery.service'

interface Props {
  suggestion: Suggestion
  onAdd?: (s: Suggestion) => void
  onFollow?: (s: Suggestion) => void
  highlight?: boolean
  aside?: ReactNode
}

export function SuggestionRow({ suggestion, onAdd, onFollow, highlight, aside }: Props) {
  const { topic, relation, reason } = suggestion
  const body = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-b1 bg-deep">
        <NodeShape kind={topic.kind} size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate text-[15px] font-semibold', topic.kind === 'question' && 'italic')}>{topic.title}</span>
        <span className="block truncate text-[13px] text-t2">
          {reason} · <span className="font-mono text-xs text-t3">{EDGE_KIND_META[relation].verb}</span>
        </span>
      </span>
    </>
  )
  return (
    <div className={cn('group relative flex items-center gap-3 rounded-r3 border border-b1 bg-s1 p-3 transition-colors hover:border-b3', highlight && 'border-cyan/50 shadow-glow-c')}>
      {onFollow ? (
        <button type="button" onClick={() => onFollow(suggestion)} className="flex min-w-0 flex-1 items-center gap-3 text-left after:absolute after:inset-0">
          {body}
        </button>
      ) : (
        <Link to={`/app/discover/${topic.slug}`} className="flex min-w-0 flex-1 items-center gap-3 after:absolute after:inset-0">
          {body}
        </Link>
      )}
      {aside ?? <span className="hidden font-mono text-xs text-t3 sm:block">{topic.mapCount} harita</span>}
      {onAdd ? (
        <button
          type="button"
          onClick={() => onAdd(suggestion)}
          aria-label={`${topic.title} konusunu haritana ekle`}
          className="relative z-10 grid size-10 shrink-0 place-items-center rounded-lg border border-b2 bg-s2 text-t2 hover:border-cyan hover:text-cyan"
        >
          <Plus className="size-4" />
        </button>
      ) : onFollow ? (
        <ArrowRight className="size-4 shrink-0 text-t3 group-hover:text-cyan" aria-hidden="true" />
      ) : null}
    </div>
  )
}
