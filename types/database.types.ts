export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          category_id: string | null
          color_override: string | null
          created_at: string
          date: string
          end_time: string | null
          energy: number | null
          focus_session_id: string | null
          id: string
          is_anchor: boolean
          is_reconstructed: boolean
          label: string
          mood: number | null
          notes: string | null
          start_time: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category_id?: string | null
          color_override?: string | null
          created_at?: string
          date: string
          end_time?: string | null
          energy?: number | null
          focus_session_id?: string | null
          id?: string
          is_anchor?: boolean
          is_reconstructed?: boolean
          label: string
          mood?: number | null
          notes?: string | null
          start_time: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          color_override?: string | null
          created_at?: string
          date?: string
          end_time?: string | null
          energy?: number | null
          focus_session_id?: string | null
          id?: string
          is_anchor?: boolean
          is_reconstructed?: boolean
          label?: string
          mood?: number | null
          notes?: string | null
          start_time?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "activity_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_activities_focus_session"
            columns: ["focus_session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_categories: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          is_system: boolean
          name: string
          sort_order: number
          user_id: string | null
        }
        Insert: {
          color: string
          created_at?: string
          icon?: string
          id?: string
          is_system?: boolean
          name: string
          sort_order?: number
          user_id?: string | null
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          is_system?: boolean
          name?: string
          sort_order?: number
          user_id?: string | null
        }
        Relationships: []
      }
      activity_tags: {
        Row: {
          activity_id: string
          tag_id: string
        }
        Insert: {
          activity_id: string
          tag_id: string
        }
        Update: {
          activity_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_tags_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_tags_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "v_today_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          color: string
          created_at: string
          description: string | null
          end_time: string
          external_id: string | null
          goal_id: string | null
          id: string
          is_all_day: boolean
          recurrence_rule: string | null
          source: string
          start_time: string
          task_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          end_time: string
          external_id?: string | null
          goal_id?: string | null
          id?: string
          is_all_day?: boolean
          recurrence_rule?: string | null
          source?: string
          start_time: string
          task_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          end_time?: string
          external_id?: string | null
          goal_id?: string | null
          id?: string
          is_all_day?: boolean
          recurrence_rule?: string | null
          source?: string
          start_time?: string
          task_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_today_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_summary: {
        Row: {
          active_mins: number
          date: string
          energy_avg: number | null
          focus_mins: number
          habits_done: number
          habits_total: number
          mood_avg: number | null
          score: number | null
          sleep_time: string | null
          tasks_done: number
          updated_at: string
          user_id: string
          wake_time: string | null
        }
        Insert: {
          active_mins?: number
          date: string
          energy_avg?: number | null
          focus_mins?: number
          habits_done?: number
          habits_total?: number
          mood_avg?: number | null
          score?: number | null
          sleep_time?: string | null
          tasks_done?: number
          updated_at?: string
          user_id: string
          wake_time?: string | null
        }
        Update: {
          active_mins?: number
          date?: string
          energy_avg?: number | null
          focus_mins?: number
          habits_done?: number
          habits_total?: number
          mood_avg?: number | null
          score?: number | null
          sleep_time?: string | null
          tasks_done?: number
          updated_at?: string
          user_id?: string
          wake_time?: string | null
        }
        Relationships: []
      }
      focus_sessions: {
        Row: {
          break_mins: number
          created_at: string
          date: string
          duration_mins: number
          end_time: string | null
          id: string
          interruptions: number
          label: string | null
          notes: string | null
          rating: number | null
          start_time: string
          task_id: string | null
          user_id: string
        }
        Insert: {
          break_mins?: number
          created_at?: string
          date: string
          duration_mins?: number
          end_time?: string | null
          id?: string
          interruptions?: number
          label?: string | null
          notes?: string | null
          rating?: number | null
          start_time: string
          task_id?: string | null
          user_id: string
        }
        Update: {
          break_mins?: number
          created_at?: string
          date?: string
          duration_mins?: number
          end_time?: string | null
          id?: string
          interruptions?: number
          label?: string | null
          notes?: string | null
          rating?: number | null
          start_time?: string
          task_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "focus_sessions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_today_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          color: string
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          parent_goal_id: string | null
          priority: number
          sort_order: number
          status: string
          target_date: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          parent_goal_id?: string | null
          priority?: number
          sort_order?: number
          status?: string
          target_date?: string | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          parent_goal_id?: string | null
          priority?: number
          sort_order?: number
          status?: string
          target_date?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_parent_goal_id_fkey"
            columns: ["parent_goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_logs: {
        Row: {
          count: number
          date: string
          habit_id: string
          id: string
          logged_at: string
          note: string | null
          user_id: string
        }
        Insert: {
          count?: number
          date: string
          habit_id: string
          id?: string
          logged_at?: string
          note?: string | null
          user_id: string
        }
        Update: {
          count?: number
          date?: string
          habit_id?: string
          id?: string
          logged_at?: string
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "v_today_habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          color: string
          created_at: string
          current_streak: number
          description: string | null
          frequency: string
          frequency_days: number[] | null
          goal_id: string | null
          icon: string
          id: string
          is_archived: boolean
          longest_streak: number
          reminder_time: string | null
          sort_order: number
          started_on: string
          target_count: number
          title: string
          total_logged: number
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          current_streak?: number
          description?: string | null
          frequency?: string
          frequency_days?: number[] | null
          goal_id?: string | null
          icon?: string
          id?: string
          is_archived?: boolean
          longest_streak?: number
          reminder_time?: string | null
          sort_order?: number
          started_on?: string
          target_count?: number
          title: string
          total_logged?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          current_streak?: number
          description?: string | null
          frequency?: string
          frequency_days?: number[] | null
          goal_id?: string | null
          icon?: string
          id?: string
          is_archived?: boolean
          longest_streak?: number
          reminder_time?: string | null
          sort_order?: number
          started_on?: string
          target_count?: number
          title?: string
          total_logged?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habits_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          content: string
          created_at: string
          date: string
          energy: number | null
          gratitude: string[] | null
          id: string
          mood: number | null
          updated_at: string
          user_id: string
          wins: string[] | null
        }
        Insert: {
          content?: string
          created_at?: string
          date: string
          energy?: number | null
          gratitude?: string[] | null
          id?: string
          mood?: number | null
          updated_at?: string
          user_id: string
          wins?: string[] | null
        }
        Update: {
          content?: string
          created_at?: string
          date?: string
          energy?: number | null
          gratitude?: string[] | null
          id?: string
          mood?: number | null
          updated_at?: string
          user_id?: string
          wins?: string[] | null
        }
        Relationships: []
      }
      milestones: {
        Row: {
          created_at: string
          done_at: string | null
          due_date: string | null
          goal_id: string
          id: string
          is_done: boolean
          sort_order: number
          title: string
        }
        Insert: {
          created_at?: string
          done_at?: string | null
          due_date?: string | null
          goal_id: string
          id?: string
          is_done?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          done_at?: string | null
          due_date?: string | null
          goal_id?: string
          id?: string
          is_done?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          channel: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          is_sent: boolean
          remind_at: string
          title: string
          user_id: string
        }
        Insert: {
          channel?: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          is_sent?: boolean
          remind_at: string
          title: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          is_sent?: boolean
          remind_at?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      tags: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      task_tags: {
        Row: {
          tag_id: string
          task_id: string
        }
        Insert: {
          tag_id: string
          task_id: string
        }
        Update: {
          tag_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_tags_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_tags_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_today_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          actual_mins: number | null
          completed_at: string | null
          created_at: string
          due_date: string | null
          estimated_mins: number | null
          goal_id: string | null
          id: string
          is_recurring: boolean
          notes: string | null
          parent_task_id: string | null
          priority: number
          recurrence_rule: string | null
          scheduled_date: string | null
          scheduled_time: string | null
          sort_order: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          actual_mins?: number | null
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          estimated_mins?: number | null
          goal_id?: string | null
          id?: string
          is_recurring?: boolean
          notes?: string | null
          parent_task_id?: string | null
          priority?: number
          recurrence_rule?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_mins?: number | null
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          estimated_mins?: number | null
          goal_id?: string | null
          id?: string
          is_recurring?: boolean
          notes?: string | null
          parent_task_id?: string | null
          priority?: number
          recurrence_rule?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "v_today_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          avatar_url: string | null
          created_at: string
          day_start_hour: number
          default_view: string
          display_name: string | null
          evening_prompt_time: string
          theme: string
          timezone: string
          updated_at: string
          user_id: string
          week_start: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          day_start_hour?: number
          default_view?: string
          display_name?: string | null
          evening_prompt_time?: string
          theme?: string
          timezone?: string
          updated_at?: string
          user_id: string
          week_start?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          day_start_hour?: number
          default_view?: string
          display_name?: string | null
          evening_prompt_time?: string
          theme?: string
          timezone?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      v_last_30_days: {
        Row: {
          active_mins: number | null
          date: string | null
          energy_avg: number | null
          focus_mins: number | null
          habits_done: number | null
          habits_total: number | null
          mood_avg: number | null
          score: number | null
          sleep_time: string | null
          tasks_done: number | null
          updated_at: string | null
          user_id: string | null
          wake_time: string | null
        }
        Insert: {
          active_mins?: number | null
          date?: string | null
          energy_avg?: number | null
          focus_mins?: number | null
          habits_done?: number | null
          habits_total?: number | null
          mood_avg?: number | null
          score?: number | null
          sleep_time?: string | null
          tasks_done?: number | null
          updated_at?: string | null
          user_id?: string | null
          wake_time?: string | null
        }
        Update: {
          active_mins?: number | null
          date?: string | null
          energy_avg?: number | null
          focus_mins?: number | null
          habits_done?: number | null
          habits_total?: number | null
          mood_avg?: number | null
          score?: number | null
          sleep_time?: string | null
          tasks_done?: number | null
          updated_at?: string | null
          user_id?: string | null
          wake_time?: string | null
        }
        Relationships: []
      }
      v_today_activities: {
        Row: {
          category_color: string | null
          category_icon: string | null
          category_id: string | null
          category_name: string | null
          color_override: string | null
          created_at: string | null
          date: string | null
          end_time: string | null
          energy: number | null
          focus_session_id: string | null
          id: string | null
          is_anchor: boolean | null
          is_reconstructed: boolean | null
          label: string | null
          mood: number | null
          notes: string | null
          start_time: string | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "activity_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_activities_focus_session"
            columns: ["focus_session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      v_today_habits: {
        Row: {
          color: string | null
          created_at: string | null
          current_streak: number | null
          description: string | null
          frequency: string | null
          frequency_days: number[] | null
          goal_id: string | null
          icon: string | null
          id: string | null
          is_archived: boolean | null
          is_done_today: boolean | null
          longest_streak: number | null
          reminder_time: string | null
          sort_order: number | null
          started_on: string | null
          target_count: number | null
          title: string | null
          today_count: number | null
          today_logged_at: string | null
          total_logged: number | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "habits_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      v_today_tasks: {
        Row: {
          actual_mins: number | null
          completed_at: string | null
          created_at: string | null
          due_date: string | null
          estimated_mins: number | null
          goal_color: string | null
          goal_id: string | null
          goal_title: string | null
          id: string | null
          is_recurring: boolean | null
          notes: string | null
          parent_task_id: string | null
          priority: number | null
          recurrence_rule: string | null
          scheduled_date: string | null
          scheduled_time: string | null
          sort_order: number | null
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "v_today_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      refresh_daily_summary: {
        Args: { p_date: string; p_user_id: string }
        Returns: undefined
      }
      update_habit_streaks: { Args: { p_habit_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
