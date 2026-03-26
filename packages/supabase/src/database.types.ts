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
      appointments: {
        Row: {
          all_day: boolean | null
          created_at: string | null
          description: string | null
          end_at: string | null
          google_event_id: string | null
          id: string
          reminder_minutes: number | null
          source: Database["public"]["Enums"]["appointment_source"] | null
          start_at: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          all_day?: boolean | null
          created_at?: string | null
          description?: string | null
          end_at?: string | null
          google_event_id?: string | null
          id?: string
          reminder_minutes?: number | null
          source?: Database["public"]["Enums"]["appointment_source"] | null
          start_at: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          all_day?: boolean | null
          created_at?: string | null
          description?: string | null
          end_at?: string | null
          google_event_id?: string | null
          id?: string
          reminder_minutes?: number | null
          source?: Database["public"]["Enums"]["appointment_source"] | null
          start_at?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string | null
          icon: string | null
          id: string
          is_default: boolean | null
          monthly_budget: number | null
          name: string
          type: Database["public"]["Enums"]["category_type"]
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_default?: boolean | null
          monthly_budget?: number | null
          name: string
          type: Database["public"]["Enums"]["category_type"]
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_default?: boolean | null
          monthly_budget?: number | null
          name?: string
          type?: Database["public"]["Enums"]["category_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          created_at: string | null
          current_amount: number | null
          deadline: string | null
          icon: string | null
          id: string
          name: string
          status: Database["public"]["Enums"]["goal_status"] | null
          target_amount: number
          type: Database["public"]["Enums"]["goal_type"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_amount?: number | null
          deadline?: string | null
          icon?: string | null
          id?: string
          name: string
          status?: Database["public"]["Enums"]["goal_status"] | null
          target_amount: number
          type: Database["public"]["Enums"]["goal_type"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_amount?: number | null
          deadline?: string | null
          icon?: string | null
          id?: string
          name?: string
          status?: Database["public"]["Enums"]["goal_status"] | null
          target_amount?: number
          type?: Database["public"]["Enums"]["goal_type"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insights: {
        Row: {
          body: string | null
          created_at: string | null
          data: Json | null
          id: string
          read_at: string | null
          severity: Database["public"]["Enums"]["insight_severity"]
          title: string
          type: Database["public"]["Enums"]["insight_type"]
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string | null
          data?: Json | null
          id?: string
          read_at?: string | null
          severity?: Database["public"]["Enums"]["insight_severity"]
          title: string
          type: Database["public"]["Enums"]["insight_type"]
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string | null
          data?: Json | null
          id?: string
          read_at?: string | null
          severity?: Database["public"]["Enums"]["insight_severity"]
          title?: string
          type?: Database["public"]["Enums"]["insight_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insights_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_snapshots: {
        Row: {
          balance: number
          category_breakdown: Json | null
          created_at: string | null
          id: string
          month: number
          total_expense: number
          total_income: number
          user_id: string
          year: number
        }
        Insert: {
          balance?: number
          category_breakdown?: Json | null
          created_at?: string | null
          id?: string
          month: number
          total_expense?: number
          total_income?: number
          user_id: string
          year: number
        }
        Update: {
          balance?: number
          category_breakdown?: Json | null
          created_at?: string | null
          id?: string
          month?: number
          total_expense?: number
          total_income?: number
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          id: string
          name: string
          notification_preferences: Json | null
          phone: string | null
          plan: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at: string | null
          updated_at: string | null
          whatsapp_verified: boolean | null
        }
        Insert: {
          created_at?: string | null
          id: string
          name: string
          notification_preferences?: Json | null
          phone?: string | null
          plan?: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at?: string | null
          updated_at?: string | null
          whatsapp_verified?: boolean | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          notification_preferences?: Json | null
          phone?: string | null
          plan?: Database["public"]["Enums"]["plan_type"] | null
          plan_expires_at?: string | null
          updated_at?: string | null
          whatsapp_verified?: boolean | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          category_id: string | null
          created_at: string | null
          date: string
          deleted_at: string | null
          description: string | null
          id: string
          raw_message: string | null
          source: Database["public"]["Enums"]["transaction_source"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          category_id?: string | null
          created_at?: string | null
          date?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          raw_message?: string | null
          source?: Database["public"]["Enums"]["transaction_source"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          category_id?: string | null
          created_at?: string | null
          date?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          raw_message?: string | null
          source?: Database["public"]["Enums"]["transaction_source"] | null
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_sessions: {
        Row: {
          code_expires_at: string | null
          context: Json | null
          created_at: string | null
          last_message_at: string | null
          phone: string
          state: Database["public"]["Enums"]["whatsapp_state"] | null
          updated_at: string | null
          user_id: string | null
          verification_code: string | null
        }
        Insert: {
          code_expires_at?: string | null
          context?: Json | null
          created_at?: string | null
          last_message_at?: string | null
          phone: string
          state?: Database["public"]["Enums"]["whatsapp_state"] | null
          updated_at?: string | null
          user_id?: string | null
          verification_code?: string | null
        }
        Update: {
          code_expires_at?: string | null
          context?: Json | null
          created_at?: string | null
          last_message_at?: string | null
          phone?: string
          state?: Database["public"]["Enums"]["whatsapp_state"] | null
          updated_at?: string | null
          user_id?: string | null
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_monthly_category_totals: {
        Row: {
          category_color: string | null
          category_icon: string | null
          category_name: string | null
          month: number | null
          total: number | null
          transaction_type:
            | Database["public"]["Enums"]["transaction_type"]
            | null
          tx_count: number | null
          user_id: string | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_user_monthly_summary: {
        Row: {
          balance: number | null
          month: number | null
          total_expense: number | null
          total_income: number | null
          tx_count: number | null
          user_id: string | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_default_categories: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      appointment_source: "WHATSAPP" | "WEB" | "GOOGLE"
      category_type: "INCOME" | "EXPENSE" | "BOTH"
      goal_status: "ACTIVE" | "COMPLETED" | "CANCELLED"
      goal_type: "SAVINGS" | "SPENDING_LIMIT"
      insight_severity: "INFO" | "WARNING" | "DANGER"
      insight_type:
        | "TREND_ALERT"
        | "GOAL_PROGRESS"
        | "SPENDING_PATTERN"
        | "PROJECTION"
      plan_type: "FREE" | "ESSENCIAL" | "COMPLETO" | "TEAM"
      transaction_source: "WHATSAPP" | "WEB" | "IMPORT"
      transaction_type: "INCOME" | "EXPENSE"
      whatsapp_state: "IDLE" | "AWAITING_CODE" | "ACTIVE"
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
    Enums: {
      appointment_source: ["WHATSAPP", "WEB", "GOOGLE"],
      category_type: ["INCOME", "EXPENSE", "BOTH"],
      goal_status: ["ACTIVE", "COMPLETED", "CANCELLED"],
      goal_type: ["SAVINGS", "SPENDING_LIMIT"],
      insight_severity: ["INFO", "WARNING", "DANGER"],
      insight_type: [
        "TREND_ALERT",
        "GOAL_PROGRESS",
        "SPENDING_PATTERN",
        "PROJECTION",
      ],
      plan_type: ["FREE", "ESSENCIAL", "COMPLETO", "TEAM"],
      transaction_source: ["WHATSAPP", "WEB", "IMPORT"],
      transaction_type: ["INCOME", "EXPENSE"],
      whatsapp_state: ["IDLE", "AWAITING_CODE", "ACTIVE"],
    },
  },
} as const
