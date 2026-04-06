export type ActivityBlock = {
  id: string
  label: string
  category_name: string
  category_color: string
  start_time: string   // ISO string
  end_time:   string   // ISO string
  is_anchor:  boolean
  notes?:     string
  mood?:      number
  energy?:    number
}

export type TimelineConfig = {
  start_hour: number   // default 4  (4am)
  end_hour:   number   // default 24 (midnight)
  px_per_hour: number  // default 80
}