'use client'

import { useRef, useEffect, useState } from 'react'
import TimelineBlock from './TimelineBlock'
import type { ActivityBlock, TimelineConfig } from '@/types/timeline'

type Props = {
  activities: ActivityBlock[]
  config?: Partial<TimelineConfig>
  onBlockClick?: (block: ActivityBlock) => void
  date?: string   // 'YYYY-MM-DD' — if today, show now-line
}

const DEFAULT_CONFIG: TimelineConfig = {
  start_hour:  4,
  end_hour:    24,
  px_per_hour: 80,
}

function formatHourLabel(hour: number): string {
  if (hour === 0 || hour === 24) return '12am'
  if (hour === 12) return '12pm'
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`
}

function timeToFraction(iso: string, startHour: number): number {
  const d = new Date(iso)
  return d.getHours() + d.getMinutes() / 60 - startHour
}

export default function Timeline({ activities, config: configProp, onBlockClick, date }: Props) {
  const config    = { ...DEFAULT_CONFIG, ...configProp }
  const totalHours = config.end_hour - config.start_hour
  const totalHeight = totalHours * config.px_per_hour

  const nowRef    = useRef<HTMLDivElement>(null)
  const [nowTop, setNowTop] = useState<number | null>(null)

  const isToday = date === new Date().toISOString().slice(0, 10)

  // Compute and update now-line position every minute
  useEffect(() => {
    function computeNow() {
      const now    = new Date()
      const nowH   = now.getHours() + now.getMinutes() / 60
      if (nowH < config.start_hour || nowH > config.end_hour) {
        setNowTop(null)
        return
      }
      setNowTop((nowH - config.start_hour) * config.px_per_hour)
    }

    if (!isToday) return
    computeNow()
    const timer = setInterval(computeNow, 60_000)
    return () => clearInterval(timer)
  }, [isToday, config.start_hour, config.end_hour, config.px_per_hour])

  // Scroll to current time on mount
  useEffect(() => {
    if (nowRef.current) {
      nowRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [nowTop])

  // Build block layout — compute top + height from timestamps
  const blocks = activities
    .filter(a => {
      const startH = timeToFraction(a.start_time, config.start_hour) + config.start_hour
      return startH < config.end_hour
    })
    .map(a => {
      const startFrac = timeToFraction(a.start_time, config.start_hour)
      const endFrac   = a.end_time
        ? timeToFraction(a.end_time, config.start_hour)
        : startFrac + 0.5   // no end_time → 30 min placeholder

      const top    = Math.max(0, startFrac) * config.px_per_hour
      const height = Math.max(
        20,
        (Math.min(endFrac, totalHours) - Math.max(startFrac, 0)) * config.px_per_hour - 2
      )

      return { ...a, top, height }
    })

  const hours = Array.from(
    { length: totalHours + 1 },
    (_, i) => config.start_hour + i
  )

  return (
    <div className="flex w-full select-none">

      {/* ── Time axis ─────────────────────────────── */}
      <div className="flex-shrink-0 w-12 relative" style={{ height: totalHeight }}>
        {hours.map(hour => (
          <div
            key={hour}
            className="absolute right-2 -translate-y-1/2 text-[10px] text-stone-400 font-medium"
            style={{ top: (hour - config.start_hour) * config.px_per_hour }}
          >
            {formatHourLabel(hour)}
          </div>
        ))}
      </div>

      {/* ── Blocks column ─────────────────────────── */}
      <div
        className="flex-1 relative border-l border-stone-100"
        style={{ height: totalHeight }}
      >
        {/* Hour grid lines */}
        {hours.map(hour => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-stone-100"
            style={{ top: (hour - config.start_hour) * config.px_per_hour }}
          >
            {/* Half-hour tick */}
            <div
              className="absolute left-0 right-0 border-t border-stone-50 border-dashed"
              style={{ top: config.px_per_hour / 2 }}
            />
          </div>
        ))}

        {/* Activity blocks */}
        {blocks.map(block => (
          <TimelineBlock
            key={block.id}
            block={block}
            top={block.top}
            height={block.height}
            onClick={onBlockClick}
          />
        ))}

        {/* Now line */}
        {isToday && nowTop !== null && (
          <div
            ref={nowRef}
            className="absolute left-0 right-0 z-10 pointer-events-none"
            style={{ top: nowTop }}
          >
            <div className="relative flex items-center">
              <div className="w-2 h-2 rounded-full bg-red-500 -translate-x-1 flex-shrink-0" />
              <div className="flex-1 h-[1.5px] bg-red-500" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}