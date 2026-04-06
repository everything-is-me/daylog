'use client'

import type { ActivityBlock } from '@/types/timeline'

type Props = {
  block: ActivityBlock
  top: number
  height: number
  onClick?: (block: ActivityBlock) => void
}

function formatTime(iso: string) {
  const d = new Date(iso)
  const h = d.getHours()
  const m = d.getMinutes().toString().padStart(2, '0')
  const ampm = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 || 12
  return `${hour}:${m}${ampm}`
}

function formatDuration(start: string, end: string) {
  const mins = Math.round(
    (new Date(end).getTime() - new Date(start).getTime()) / 60000
  )
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

// Darken a hex color for text on light bg
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 100, g: 100, b: 100 }
}

export default function TimelineBlock({ block, top, height, onClick }: Props) {
  const rgb = hexToRgb(block.category_color)
  const bgColor  = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`
  const fgColor  = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`
  const bdrColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`

  const isTall  = height >= 48   // show duration
  const isShort = height < 28    // minimal label only

  return (
    <div
      onClick={() => onClick?.(block)}
      className="absolute left-1 right-1 rounded-md cursor-pointer
                 transition-all duration-150 hover:brightness-95 hover:shadow-sm
                 select-none overflow-hidden"
      style={{
        top,
        height: Math.max(height, 20),
        backgroundColor: bgColor,
        border: `1px solid ${bdrColor}`,
      }}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-md"
        style={{ backgroundColor: fgColor }}
      />

      <div className="pl-3 pr-2 py-1 h-full flex flex-col justify-center gap-0.5">
        {/* Label */}
        <p
          className="font-medium leading-tight truncate"
          style={{
            color: fgColor,
            fontSize: isShort ? '10px' : '12px',
          }}
        >
          {block.label}
        </p>

        {/* Time range + duration — only if tall enough */}
        {isTall && (
          <p className="text-[10px] leading-tight truncate"
             style={{ color: `rgba(${rgb.r},${rgb.g},${rgb.b},0.75)` }}>
            {formatTime(block.start_time)}
            {block.end_time && ` → ${formatTime(block.end_time)}`}
            {block.end_time && (
              <span className="ml-1 opacity-70">
                · {formatDuration(block.start_time, block.end_time)}
              </span>
            )}
          </p>
        )}

        {/* Anchor dot */}
        {block.is_anchor && (
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: fgColor }}
            title="Anchor — logged in real time"
          />
        )}
      </div>
    </div>
  )
}