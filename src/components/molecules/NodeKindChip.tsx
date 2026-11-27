import { NodeShape } from '@/components/atoms/NodeShape'
import { NODE_KIND_META } from '@/lib/graph-kinds'
import { cn } from '@/lib/utils'
import type { NodeKind } from '@/types/graph'

export function NodeKindChip({ kind, className }: { kind: NodeKind; className?: string }) {
  const meta = NODE_KIND_META[kind]
  return (
    <span
      className={cn('inline-flex h-[26px] items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium', className)}
      style={{ color: meta.color, borderColor: `${meta.color}55`, background: `${meta.color}1F` }}
    >
      <NodeShape kind={kind} size={12} />
      {meta.label}
    </span>
  )
}
