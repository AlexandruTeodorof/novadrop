Warning: --project-id is deprecated and will be removed in v4. Use --remote=<ref> instead
Target: project novadrop (zkmvyfrlcgieougfoufh) · production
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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_configs: {
        Row: {
          api_key: string
          created_at: string
          provider: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          created_at?: string
          provider: string
          updated_at?: string
          user_id: string
        }
        Update: {
          api_key?: string
          created_at?: string
          provider?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          payload?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      challenges: {
        Row: {
          description: string
          duration_min: number
          id: string
          max_participants: number | null
          partner_id: string
          points: number
          size: string
          spectator_count: number
          tags: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          duration_min: number
          id?: string
          max_participants?: number | null
          partner_id: string
          points: number
          size?: string
          spectator_count?: number
          tags?: string[]
          title: string
        }
        Update: {
          description?: string
          duration_min?: number
          id?: string
          max_participants?: number | null
          partner_id?: string
          points?: number
          size?: string
          spectator_count?: number
          tags?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenges_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      codes: {
        Row: {
          challenge_id: string | null
          code: string
          drop_id: string | null
          expires_at: string
          fan_id: string | null
          id: string
          issued_at: string
          partner_id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          challenge_id?: string | null
          code: string
          drop_id?: string | null
          expires_at: string
          fan_id?: string | null
          id?: string
          issued_at?: string
          partner_id: string
          used_at?: string | null
        }
        Update: {
          challenge_id?: string | null
          code?: string
          drop_id?: string | null
          expires_at?: string
          fan_id?: string | null
          id?: string
          issued_at?: string
          partner_id?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "codes_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "codes_drop_id_fkey"
            columns: ["drop_id"]
            isOneToOne: false
            referencedRelation: "drops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "codes_fan_id_fkey"
            columns: ["fan_id"]
            isOneToOne: false
            referencedRelation: "fans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "codes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      drops: {
        Row: {
          cap: number
          claimed_count: number
          ends_at: string
          id: string
          min_tier: string
          partner_id: string
          starts_at: string
          target_free_min: number | null
          target_tag: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          cap: number
          claimed_count?: number
          ends_at: string
          id?: string
          min_tier?: string
          partner_id: string
          starts_at?: string
          target_free_min?: number | null
          target_tag?: string | null
          title: string
          type: string
        }
        Update: {
          cap?: number
          claimed_count?: number
          ends_at?: string
          id?: string
          min_tier?: string
          partner_id?: string
          starts_at?: string
          target_free_min?: number | null
          target_tag?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "drops_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      fan_locations: {
        Row: {
          accuracy: number | null
          fan_id: string
          lat: number
          lng: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          fan_id: string
          lat: number
          lng: number
          updated_at?: string
        }
        Update: {
          accuracy?: number | null
          fan_id?: string
          lat?: number
          lng?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fan_locations_fan_id_fkey"
            columns: ["fan_id"]
            isOneToOne: true
            referencedRelation: "fans"
            referencedColumns: ["id"]
          },
        ]
      }
      fans: {
        Row: {
          created_at: string
          id: string
          interests: string[]
          is_seeded: boolean
          nickname: string
          picked_show_ids: string[]
          points: number
          free_minutes: number | null
        }
        ComputedFields: "free_minutes"
        Insert: {
          created_at?: string
          id: string
          interests?: string[]
          is_seeded?: boolean
          nickname?: string
          picked_show_ids?: string[]
          points?: number
        }
        Update: {
          created_at?: string
          id?: string
          interests?: string[]
          is_seeded?: boolean
          nickname?: string
          picked_show_ids?: string[]
          points?: number
        }
        Relationships: []
      }
      partners: {
        Row: {
          auth_user_id: string
          id: string
          lat: number
          lng: number
          name: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id: string
          id?: string
          lat?: number
          lng?: number
          name: string
          zone: string
        }
        Update: {
          auth_user_id?: string
          id?: string
          lat?: number
          lng?: number
          name?: string
          zone?: string
        }
        Relationships: []
      }
      quest_stops: {
        Row: {
          answered_at: string | null
          correct_option: number
          fan_answer: number | null
          id: string
          options: NonNullable<Json>
          quest_id: string
          question: string
          stop_order: number
          zone: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          correct_option: number
          fan_answer?: number | null
          id?: string
          options: NonNullable<Json>
          quest_id: string
          question: string
          stop_order: number
          zone: string
        }
        Update: {
          answered_at?: string | null
          correct_option?: number
          fan_answer?: number | null
          id?: string
          options?: NonNullable<Json>
          quest_id?: string
          question?: string
          stop_order?: number
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "quest_stops_quest_id_fkey"
            columns: ["quest_id"]
            isOneToOne: false
            referencedRelation: "quests"
            referencedColumns: ["id"]
          },
        ]
      }
      quests: {
        Row: {
          created_at: string
          density_snapshot: Json | null
          expires_at: string
          fan_id: string
          id: string
          points: number
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          density_snapshot?: Json | null
          expires_at: string
          fan_id: string
          id?: string
          points?: number
          status?: string
        }
        Update: {
          created_at?: string
          density_snapshot?: Json | null
          expires_at?: string
          fan_id?: string
          id?: string
          points?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "quests_fan_id_fkey"
            columns: ["fan_id"]
            isOneToOne: false
            referencedRelation: "fans"
            referencedColumns: ["id"]
          },
        ]
      }
      shows: {
        Row: {
          artist_name: string
          id: string
          stage: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          artist_name: string
          id?: string
          stage: string
          starts_at: string
        }
        Update: {
          artist_name?: string
          id?: string
          stage?: string
          starts_at?: string
        }
        Relationships: []
      }
      wrong_tries: {
        Row: {
          attempted_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          id?: string
          user_id: string
        }
        Update: {
          attempted_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      zone_landmarks: {
        Row: {
          id: string
          landmark_description: string
          landmark_name: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          landmark_description: string
          landmark_name: string
          zone: string
        }
        Update: {
          id?: string
          landmark_description?: string
          landmark_name?: string
          zone?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      answer_quest_stop: {
        Args: { p_answer: number; p_quest_id: string; p_stop_order: number }
        Returns: Json
      }
      claim_drop: { Args: { p_drop_id: string }; Returns: Json }
      count_recent_wrong_tries: { Args: { p_user_id: string }; Returns: number }
      drop_audience: {
        Args: {
          p_free_min: number
          p_min_tier: string
          p_partner_id: string
          p_tag: string
        }
        Returns: number
      }
      fan_matches_target: {
        Args: {
          fan_row: Omit<
            Database["public"]["Tables"]["fans"]["Row"],
            Database["public"]["Tables"]["fans"]["ComputedFields"]
          >
          p_free_min: number
          p_min_tier: string
          p_tag: string
        }
        Returns: boolean
      }
      festival_day: { Args: { ts?: string }; Returns: string }
      free_minutes: {
        Args: {
          fan_row: Omit<
            Database["public"]["Tables"]["fans"]["Row"],
            Database["public"]["Tables"]["fans"]["ComputedFields"]
          >
        }
        Returns: number
      }
      generate_code: { Args: Record<PropertyKey, never>; Returns: string }
      get_zone_density: { Args: Record<PropertyKey, never>; Returns: Json }
      give_up_deal: { Args: { p_code_id: string }; Returns: Json }
      issue_challenge_code: { Args: { p_challenge_id: string }; Returns: Json }
      launch_drop: {
        Args: {
          p_cap: number
          p_duration_min: number
          p_free_min: number
          p_min_tier: string
          p_tag: string
          p_title: string
          p_type: string
        }
        Returns: Json
      }
      redeem_challenge_code: { Args: { p_code_input: string }; Returns: Json }
      redeem_drop_code: { Args: { p_code_input: string }; Returns: Json }
      tier_of: { Args: { p: number }; Returns: string }
      update_fan_location: {
        Args: { p_accuracy: number; p_lat: number; p_lng: number }
        Returns: Json
      }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
