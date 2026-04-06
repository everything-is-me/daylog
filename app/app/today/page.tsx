'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Timeline from '@/components/timeline/Timeline'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import type { ActivityBlock } from '@/types/timeline'

// Sample data — remove once real data flows in
const SAMPLE_ACTIVITIES: ActivityBlock[] = [
  {
    id: '1',
    label: 'Sleep',
    category_name: 'Sleep',
    category_color: '#534AB7',
    start_time: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(6, 30, 0, 0)).toISOString(),
    is_anchor: true,
  },
  {
    id: '2',
    label: 'Morning routine',
    category_name: 'Morning routine',
    category_color: '#378ADD',
    start_time: new Date(new Date().setHours(6, 30, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(7, 0, 0, 0)).toISOString(),
    is_anchor: true,
  },
  {
    id: '3',
    label: 'Workout',
    category_name: 'Workout',
    category_color: '#D85A30',
    start_time: new Date(new Date().setHours(7, 0, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
    is_anchor: true,
  },
  {
    id: '4',
    label: 'Breakfast',
    category_name: 'Breakfast',
    category_color: '#BA7517',
    start_time: new Date(new Date().setHours(8, 15, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(8, 45, 0, 0)).toISOString(),
    is_anchor: false,
  },
  {
    id: '5',
    label: 'Work / Study',
    category_name: 'Work',
    category_color: '#3C3489',
    start_time: new Date(new Date().setHours(9, 0, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(13, 0, 0, 0)).toISOString(),
    is_anchor: true,
  },
  {
    id: '6',
    label: 'Lunch',
    category_name: 'Lunch',
    category_color: '#639922',
    start_time: new Date(new Date().setHours(13, 0, 0, 0)).toISOString(),
    end_time:   new Date(new Date().setHours(13, 45, 0, 0)).toISOString(),
    is_anchor: true,
  },
]

export default function TodayPage() {
  const [activities, setActivities] = useState<ActivityBlock[]>(SAMPLE_ACTIVITIES)
  const [selectedBlock, setSelectedBlock] = useState<ActivityBlock | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActivities() {
      const supabase = createClient()
      const { data } = await supabase
        .from('v_today_activities')
        .select('*')
        .order('start_time', { ascending: true })

      // Map DB rows → ActivityBlock shape, filtering out invalid rows
      const realActivities: ActivityBlock[] = (data ?? [])
        .filter(row => row.id && row.label && row.start_time && row.end_time && row.is_anchor !== null)
        .map(row => ({
          id:             row.id!,
          label:          row.label!,
          category_name:  row.category_name  ?? 'Custom',
          category_color: row.category_color ?? '#888780',
          start_time:     row.start_time!,
          end_time:       row.end_time!,
          is_anchor:      row.is_anchor!,
          notes:          row.notes || undefined,
          mood:           row.mood || undefined,
          energy:         row.energy || undefined,
        }))

      if (realActivities.length > 0) {
        setActivities(realActivities)
      }
      setLoading(false)
    }

    fetchActivities()
  }, [])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="min-h-screen bg-white">
      {/* Page header */}
      <div className="sticky top-0 z-20 bg-white border-b border-stone-100 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-stone-800">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </h1>
            <p className="text-xs text-stone-400 mt-0.5">
              {loading ? 'Loading activities…' : `${activities.length} activities logged`}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="max-w-lg mx-auto px-4 py-4 pb-32">
        <Timeline
          activities={activities}
          date={today}
          config={{ px_per_hour: 80 }}
          onBlockClick={setSelectedBlock}
        />

        <Sheet open={Boolean(selectedBlock)} onOpenChange={(open) => {
          if (!open) setSelectedBlock(null)
        }}>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>{selectedBlock?.label ?? 'Activity details'}</SheetTitle>
              <SheetDescription>
                {selectedBlock
                  ? `${selectedBlock.category_name} · ${new Date(selectedBlock.start_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} – ${new Date(selectedBlock.end_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                  : ''}
              </SheetDescription>
            </SheetHeader>

            <div className="px-4 pb-6">
              {selectedBlock ? (
                <>
                  <div className="mt-4 rounded-none border border-stone-200 bg-stone-50 p-4">
                    <p className="text-sm font-medium text-stone-700">Notes</p>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {selectedBlock.notes ?? 'No notes added yet.'}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-stone-600">
                    <div className="rounded-none border border-stone-200 bg-stone-50 p-3">
                      <p className="font-medium text-stone-700">Duration</p>
                      <p className="mt-1">{formatDuration(selectedBlock.start_time, selectedBlock.end_time)}</p>
                    </div>
                    <div className="rounded-none border border-stone-200 bg-stone-50 p-3">
                      <p className="font-medium text-stone-700">Anchor</p>
                      <p className="mt-1">{selectedBlock.is_anchor ? 'Real-time activity' : 'Manual entry'}</p>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}

function formatDuration(start: string, end: string) {
  const mins = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}
