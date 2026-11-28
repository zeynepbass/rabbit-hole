import { FilePen, Globe, Lock } from 'lucide-react'
import { Chip } from '@/components/atoms/Chip'
import type { Visibility } from '@/types/domain'
import { VISIBILITY_LABEL } from '../schema'

const ICON = { public: Globe, private: Lock, draft: FilePen }

export function VisibilityChip({ visibility, className }: { visibility: Visibility; className?: string }) {
  const Icon = ICON[visibility]
  return (
    <Chip tone={visibility === 'public' ? 'moss' : 'default'} className={className}>
      <Icon aria-hidden="true" />
      {VISIBILITY_LABEL[visibility]}
    </Chip>
  )
}
