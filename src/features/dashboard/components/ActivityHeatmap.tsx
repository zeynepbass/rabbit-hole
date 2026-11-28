import { memo } from 'react'
import { formatDate } from '@/lib/format'
import { HEATMAP_WEEKS } from '@/services/stats.service'

const LEVEL = ['bg-s3/70', 'bg-cyan/25', 'bg-cyan/45', 'bg-cyan/70', 'bg-cyan']
const monthFmt = new Intl.DateTimeFormat('tr-TR', { month: 'short' })

export const ActivityHeatmap = memo(function ActivityHeatmap({ activity }: { activity: { date: string; count: number }[] }) {
  const total = activity.reduce((s, d) => s + d.count, 0)
  const activeDays = activity.filter((d) => d.count > 0).length
  const weeks = Array.from({ length: HEATMAP_WEEKS }, (_, w) => activity.slice(w * 7, w * 7 + 7))
  const labels = weeks.map((w, i) => {
    const d = new Date(w[0].date)
    const prev = i ? new Date(weeks[i - 1][0].date) : null
    return !prev || prev.getMonth() !== d.getMonth() ? monthFmt.format(d) : ''
  })
  return (
    <figure className="max-w-[440px]">
      <div role="img" aria-label={`Son ${HEATMAP_WEEKS} haftada ${activeDays} aktif gün, toplam ${total} etkinlik`} className="grid grid-flow-col grid-rows-7 gap-[5px]">
        {activity.map((d) => (
          <span key={d.date} title={`${formatDate(d.date)} · ${d.count} etkinlik`} className={`aspect-square rounded-[4px] ${LEVEL[Math.min(d.count, 4)]}`} />
        ))}
      </div>
      <figcaption className="mt-2 grid text-xs text-t3" style={{ gridTemplateColumns: `repeat(${HEATMAP_WEEKS}, minmax(0, 1fr))` }} aria-hidden="true">
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </figcaption>
    </figure>
  )
})
