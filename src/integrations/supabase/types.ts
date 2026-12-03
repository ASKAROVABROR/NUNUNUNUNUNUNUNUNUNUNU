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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      analysis_usage: {
        Row: {
          count: number
          day: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exercise_sessions: {
        Row: {
          day: string
          elapsed_seconds: number
          goal_seconds: number
          kcal_per_second: number
          kind: string
          running_since: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          elapsed_seconds?: number
          goal_seconds: number
          kcal_per_second: number
          kind: string
          running_since?: string | null
          status: string
          user_id: string
        }
        Update: {
          day?: string
          elapsed_seconds?: number
          goal_seconds?: number
          kcal_per_second?: number
          kind?: string
          running_since?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      meals: {
        Row: {
          carbs_g: number
          created_at: string
          fat_g: number
          id: string
          image_url: string | null
          kcal: number
          name: string
          portion_g: number
          protein_g: number
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          carbs_g?: number
          created_at?: string
          fat_g?: number
          id?: string
          image_url?: string | null
          kcal: number
          name: string
          portion_g?: number
          protein_g?: number
          source?: string
          user_id: string
        }
        Update: {
          carbs_g?: number
          created_at?: string
          fat_g?: number
          id?: string
          image_url?: string | null
          kcal?: number
          name?: string
          portion_g?: number
          protein_g?: number
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      payment_settings: {
        Row: {
          destination: string
          id: boolean
          recipient: string
        }
        ComputedFields: never
        Insert: {
          destination?: string
          id?: boolean
          recipient?: string
        }
        Update: {
          destination?: string
          id?: boolean
          recipient?: string
        }
        Relationships: []
      }
      premium_requests: {
        Row: {
          contact: string
          created_at: string
          id: string
          message: string
          receipt_path: string | null
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact: string
          created_at?: string
          id?: string
          message?: string
          receipt_path?: string | null
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          contact?: string
          created_at?: string
          id?: string
          message?: string
          receipt_path?: string | null
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "premium_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity: number
          age: number
          daily_kcal_target: number
          full_name: string
          gender: string
          goal: string
          height_cm: number
          onboarded: boolean
          plan: string
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          activity?: number
          age?: number
          daily_kcal_target?: number
          full_name?: string
          gender?: string
          goal?: string
          height_cm?: number
          onboarded?: boolean
          plan?: string
          user_id: string
          weight_kg?: number
        }
        Update: {
          activity?: number
          age?: number
          daily_kcal_target?: number
          full_name?: string
          gender?: string
          goal?: string
          height_cm?: number
          onboarded?: boolean
          plan?: string
          user_id?: string
          weight_kg?: number
        }
        Relationships: []
      }
      telegram_login_requests: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          poll_hash: string
          status: string
          telegram_user: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          poll_hash: string
          status?: string
          telegram_user?: Json | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          poll_hash?: string
          status?: string
          telegram_user?: Json | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_premium_request: {
        Args: { _request_id: string }
        Returns: undefined
      }
      consume_analysis: { Args: Record<PropertyKey, never>; Returns: number }
      exercise_action: {
        Args: { _action: string; _kind?: string }
        Returns: {
          day: string
          elapsed_seconds: number
          goal_seconds: number
          kcal_per_second: number
          kind: string
          running_since: string | null
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "exercise_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      refund_analysis: { Args: { _user_id: string }; Returns: undefined }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
