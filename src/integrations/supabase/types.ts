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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academy_career_events: {
        Row: {
          created_at: string
          evaluation_score: number | null
          event_date: string
          event_type: string
          id: string
          note: string | null
          player_id: string
          recorded_by: string | null
        }
        Insert: {
          created_at?: string
          evaluation_score?: number | null
          event_date?: string
          event_type: string
          id?: string
          note?: string | null
          player_id: string
          recorded_by?: string | null
        }
        Update: {
          created_at?: string
          evaluation_score?: number | null
          event_date?: string
          event_type?: string
          id?: string
          note?: string | null
          player_id?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_career_events_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "academy_players"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_news: {
        Row: {
          fetched_at: string
          id: string
          keyword: string | null
          published_at: string | null
          source: string
          summary: string | null
          title: string
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source: string
          summary?: string | null
          title: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source?: string
          summary?: string | null
          title?: string
          url?: string
        }
        Relationships: []
      }
      academy_players: {
        Row: {
          birth_date: string | null
          created_at: string
          current_team: string | null
          full_name: string
          id: string
          joined_date: string | null
          notes: string | null
          position: string | null
          sell_on_pct: number | null
          status: string
          tm_id: string | null
          total_training_cost_eur: number | null
          updated_at: string
        }
        Insert: {
          birth_date?: string | null
          created_at?: string
          current_team?: string | null
          full_name: string
          id?: string
          joined_date?: string | null
          notes?: string | null
          position?: string | null
          sell_on_pct?: number | null
          status?: string
          tm_id?: string | null
          total_training_cost_eur?: number | null
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          current_team?: string | null
          full_name?: string
          id?: string
          joined_date?: string | null
          notes?: string | null
          position?: string | null
          sell_on_pct?: number | null
          status?: string
          tm_id?: string | null
          total_training_cost_eur?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      academy_sync_log: {
        Row: {
          error: string | null
          id: string
          items_found: number | null
          items_new: number | null
          ran_at: string
          source: string
          status: string
        }
        Insert: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source: string
          status: string
        }
        Update: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      deal_economics: {
        Row: {
          agent_fee_eur: number
          annual_performance_bonus_eur: number
          appearance_bonus_eur: number
          base_salary_eur: number
          contract_years: number
          created_at: string
          goal_bonus_eur: number
          id: string
          image_rights_eur: number
          notes: string | null
          sell_on_cap_eur: number | null
          signing_fee_eur: number
          transfer_id: string
          updated_at: string
        }
        Insert: {
          agent_fee_eur?: number
          annual_performance_bonus_eur?: number
          appearance_bonus_eur?: number
          base_salary_eur?: number
          contract_years?: number
          created_at?: string
          goal_bonus_eur?: number
          id?: string
          image_rights_eur?: number
          notes?: string | null
          sell_on_cap_eur?: number | null
          signing_fee_eur?: number
          transfer_id: string
          updated_at?: string
        }
        Update: {
          agent_fee_eur?: number
          annual_performance_bonus_eur?: number
          appearance_bonus_eur?: number
          base_salary_eur?: number
          contract_years?: number
          created_at?: string
          goal_bonus_eur?: number
          id?: string
          image_rights_eur?: number
          notes?: string | null
          sell_on_cap_eur?: number | null
          signing_fee_eur?: number
          transfer_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      ffp_snapshots: {
        Row: {
          created_at: string
          id: string
          note: string | null
          snapshot_date: string
          squad_cost_ratio_pct: number
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          snapshot_date?: string
          squad_cost_ratio_pct: number
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          snapshot_date?: string
          squad_cost_ratio_pct?: number
          status?: string
        }
        Relationships: []
      }
      finance_monthly: {
        Row: {
          cash_eur: number
          created_at: string
          debt_eur: number
          ebitda_eur: number
          id: string
          month: string
          monthly_burn_eur: number | null
          notes: string | null
          opex_eur: number
          revenue_eur: number
          source: string | null
          transfer_net_eur: number
          updated_at: string
          wages_eur: number
        }
        Insert: {
          cash_eur?: number
          created_at?: string
          debt_eur?: number
          ebitda_eur?: number
          id?: string
          month: string
          monthly_burn_eur?: number | null
          notes?: string | null
          opex_eur?: number
          revenue_eur?: number
          source?: string | null
          transfer_net_eur?: number
          updated_at?: string
          wages_eur?: number
        }
        Update: {
          cash_eur?: number
          created_at?: string
          debt_eur?: number
          ebitda_eur?: number
          id?: string
          month?: string
          monthly_burn_eur?: number | null
          notes?: string | null
          opex_eur?: number
          revenue_eur?: number
          source?: string | null
          transfer_net_eur?: number
          updated_at?: string
          wages_eur?: number
        }
        Relationships: []
      }
      finance_news: {
        Row: {
          fetched_at: string
          id: string
          keyword: string | null
          published_at: string | null
          source: string
          title: string
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source: string
          title: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      finance_sync_log: {
        Row: {
          error: string | null
          id: string
          items_found: number | null
          items_new: number | null
          ran_at: string
          source: string
          status: string
        }
        Insert: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source: string
          status: string
        }
        Update: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      loan_details: {
        Row: {
          appearances_count: number
          created_at: string
          has_purchase_option: boolean
          id: string
          loan_end: string
          loan_fee_eur: number
          loan_start: string
          loan_status: string
          min_appearances: number | null
          option_deadline: string | null
          option_price_eur: number | null
          option_type: string | null
          recall_clause: string | null
          salary_contribution_pct: number
          transfer_id: string
          updated_at: string
        }
        Insert: {
          appearances_count?: number
          created_at?: string
          has_purchase_option?: boolean
          id?: string
          loan_end: string
          loan_fee_eur?: number
          loan_start: string
          loan_status?: string
          min_appearances?: number | null
          option_deadline?: string | null
          option_price_eur?: number | null
          option_type?: string | null
          recall_clause?: string | null
          salary_contribution_pct?: number
          transfer_id: string
          updated_at?: string
        }
        Update: {
          appearances_count?: number
          created_at?: string
          has_purchase_option?: boolean
          id?: string
          loan_end?: string
          loan_fee_eur?: number
          loan_start?: string
          loan_status?: string
          min_appearances?: number | null
          option_deadline?: string | null
          option_price_eur?: number | null
          option_type?: string | null
          recall_clause?: string | null
          salary_contribution_pct?: number
          transfer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loan_details_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: true
            referencedRelation: "transfers"
            referencedColumns: ["id"]
          },
        ]
      }
      match_news: {
        Row: {
          fetched_at: string
          id: string
          keyword: string | null
          published_at: string | null
          source: string
          title: string
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source: string
          title: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      match_results: {
        Row: {
          competition: string
          created_at: string
          goals_against: number
          goals_for: number
          home_away: string
          id: string
          match_date: string
          notes: string | null
          opponent: string
          points: number
          possession_pct: number | null
          ppda: number | null
          shots: number | null
          shots_on_target: number | null
          source: string | null
          updated_at: string
          xg_against: number | null
          xg_for: number | null
        }
        Insert: {
          competition?: string
          created_at?: string
          goals_against?: number
          goals_for?: number
          home_away: string
          id?: string
          match_date: string
          notes?: string | null
          opponent: string
          points?: number
          possession_pct?: number | null
          ppda?: number | null
          shots?: number | null
          shots_on_target?: number | null
          source?: string | null
          updated_at?: string
          xg_against?: number | null
          xg_for?: number | null
        }
        Update: {
          competition?: string
          created_at?: string
          goals_against?: number
          goals_for?: number
          home_away?: string
          id?: string
          match_date?: string
          notes?: string | null
          opponent?: string
          points?: number
          possession_pct?: number | null
          ppda?: number | null
          shots?: number | null
          shots_on_target?: number | null
          source?: string | null
          updated_at?: string
          xg_against?: number | null
          xg_for?: number | null
        }
        Relationships: []
      }
      match_sync_log: {
        Row: {
          error: string | null
          id: string
          items_found: number | null
          items_new: number | null
          ran_at: string
          source: string
          status: string
        }
        Insert: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source: string
          status: string
        }
        Update: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      medical_injuries: {
        Row: {
          body_part: string | null
          created_at: string
          days_out: number
          id: string
          injury_type: string
          is_recurrence: boolean
          notes: string | null
          player_name: string
          return_date: string | null
          severity: string
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          body_part?: string | null
          created_at?: string
          days_out?: number
          id?: string
          injury_type?: string
          is_recurrence?: boolean
          notes?: string | null
          player_name: string
          return_date?: string | null
          severity?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Update: {
          body_part?: string | null
          created_at?: string
          days_out?: number
          id?: string
          injury_type?: string
          is_recurrence?: boolean
          notes?: string | null
          player_name?: string
          return_date?: string | null
          severity?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      medical_news: {
        Row: {
          fetched_at: string
          id: string
          keyword: string | null
          published_at: string | null
          source: string
          title: string
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source: string
          title: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      medical_sync_log: {
        Row: {
          error: string | null
          id: string
          items_found: number | null
          items_new: number | null
          ran_at: string
          source: string
          status: string
        }
        Insert: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source: string
          status: string
        }
        Update: {
          error?: string | null
          id?: string
          items_found?: number | null
          items_new?: number | null
          ran_at?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      player_availability: {
        Row: {
          created_at: string
          id: string
          is_core_player: boolean
          note: string | null
          on_date: string
          player_name: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_core_player?: boolean
          note?: string | null
          on_date?: string
          player_name: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_core_player?: boolean
          note?: string | null
          on_date?: string
          player_name?: string
          status?: string
        }
        Relationships: []
      }
      squad_snapshots: {
        Row: {
          avg_age: number | null
          avg_market_value_eur: number | null
          created_at: string
          homegrown_count: number | null
          id: string
          intl_players_count: number | null
          notes: string | null
          snapshot_date: string
          source: string
          squad_size: number | null
          total_market_value_eur: number
          updated_at: string
        }
        Insert: {
          avg_age?: number | null
          avg_market_value_eur?: number | null
          created_at?: string
          homegrown_count?: number | null
          id?: string
          intl_players_count?: number | null
          notes?: string | null
          snapshot_date?: string
          source?: string
          squad_size?: number | null
          total_market_value_eur: number
          updated_at?: string
        }
        Update: {
          avg_age?: number | null
          avg_market_value_eur?: number | null
          created_at?: string
          homegrown_count?: number | null
          id?: string
          intl_players_count?: number | null
          notes?: string | null
          snapshot_date?: string
          source?: string
          squad_size?: number | null
          total_market_value_eur?: number
          updated_at?: string
        }
        Relationships: []
      }
      training_loads: {
        Row: {
          acwr: number | null
          created_at: string
          distance_m: number | null
          hrv_morning: number | null
          hsr_m: number | null
          id: string
          player_load: number | null
          player_name: string
          session_date: string
          source: string | null
          sprints: number | null
        }
        Insert: {
          acwr?: number | null
          created_at?: string
          distance_m?: number | null
          hrv_morning?: number | null
          hsr_m?: number | null
          id?: string
          player_load?: number | null
          player_name: string
          session_date?: string
          source?: string | null
          sprints?: number | null
        }
        Update: {
          acwr?: number | null
          created_at?: string
          distance_m?: number | null
          hrv_morning?: number | null
          hsr_m?: number | null
          id?: string
          player_load?: number | null
          player_name?: string
          session_date?: string
          source?: string | null
          sprints?: number | null
        }
        Relationships: []
      }
      transfer_alerts: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          alert_type: string
          created_at: string
          due_date: string | null
          id: string
          message: string
          severity: string
          transfer_id: string | null
        }
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          alert_type: string
          created_at?: string
          due_date?: string | null
          id?: string
          message: string
          severity?: string
          transfer_id?: string | null
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          alert_type?: string
          created_at?: string
          due_date?: string | null
          id?: string
          message?: string
          severity?: string
          transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transfer_alerts_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "transfers"
            referencedColumns: ["id"]
          },
        ]
      }
      transfer_news: {
        Row: {
          fetched_at: string
          id: string
          keyword: string | null
          published_at: string | null
          source: string
          title: string
          url: string
        }
        Insert: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source: string
          title: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          keyword?: string | null
          published_at?: string | null
          source?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      transfers: {
        Row: {
          add_ons_eur: number
          agent: string | null
          buying_club: string | null
          created_at: string
          deadline: string | null
          deal_type: string
          fixed_fee_eur: number
          id: string
          notes: string | null
          owner_name: string | null
          player_name: string
          player_tm_id: string | null
          season: string | null
          sell_on_pct: number | null
          selling_club: string | null
          status: string
          updated_at: string
        }
        Insert: {
          add_ons_eur?: number
          agent?: string | null
          buying_club?: string | null
          created_at?: string
          deadline?: string | null
          deal_type: string
          fixed_fee_eur?: number
          id?: string
          notes?: string | null
          owner_name?: string | null
          player_name: string
          player_tm_id?: string | null
          season?: string | null
          sell_on_pct?: number | null
          selling_club?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          add_ons_eur?: number
          agent?: string | null
          buying_club?: string | null
          created_at?: string
          deadline?: string | null
          deal_type?: string
          fixed_fee_eur?: number
          id?: string
          notes?: string | null
          owner_name?: string | null
          player_name?: string
          player_tm_id?: string | null
          season?: string | null
          sell_on_pct?: number | null
          selling_club?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      v_finance_kpis: {
        Row: {
          cash_eur: number | null
          debt_eur: number | null
          ebitda_ltm: number | null
          ebitda_margin_pct: number | null
          net_debt_to_ebitda: number | null
          revenue_ltm: number | null
          runway_months: number | null
          transfer_net_ltm: number | null
          wage_ratio_pct: number | null
          wages_ltm: number | null
        }
        Relationships: []
      }
      v_medical_kpis: {
        Row: {
          acwr_compliance_pct: number | null
          avg_hrv_morning: number | null
          avg_player_load: number | null
          core_availability_pct: number | null
          match_inj: number | null
          reinjury_rate_pct: number | null
          severe_injuries: number | null
          squad_days_lost: number | null
          total_injuries: number | null
          training_inj: number | null
          training_vs_match_ratio_pct: number | null
        }
        Relationships: []
      }
      v_sporting_kpis: {
        Row: {
          form_last5_points: number | null
          goals_against_l10: number | null
          goals_for_l10: number | null
          matches_last10: number | null
          matches_total: number | null
          points_per_game_l10: number | null
          possession_pct_l10: number | null
          ppda_l10: number | null
          shot_conversion_pct_l10: number | null
          xg_against_avg_l10: number | null
          xg_diff_per_90_l10: number | null
          xg_for_avg_l10: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      compute_transfer_alerts: { Args: never; Returns: number }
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
