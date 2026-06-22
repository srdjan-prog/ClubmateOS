export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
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
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          position: string | null
          role: string
          status: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          position?: string | null
          role?: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          position?: string | null
          role?: string
          status?: string
        }
        Relationships: []
      }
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
      academy_pipeline_stages: {
        Row: {
          _id: string
          count: number | null
          label: string | null
          value: number | null
          w: number | null
        }
        Insert: {
          _id?: string
          count?: number | null
          label?: string | null
          value?: number | null
          w?: number | null
        }
        Update: {
          _id?: string
          count?: number | null
          label?: string | null
          value?: number | null
          w?: number | null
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
      action_items: {
        Row: {
          assignee: string | null
          due_date: string | null
          id: string
          linked_record: Json | null
          meeting_id: string | null
          owner: string | null
          priority: string | null
          status: string | null
          title: string | null
        }
        Insert: {
          assignee?: string | null
          due_date?: string | null
          id: string
          linked_record?: Json | null
          meeting_id?: string | null
          owner?: string | null
          priority?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          assignee?: string | null
          due_date?: string | null
          id?: string
          linked_record?: Json | null
          meeting_id?: string | null
          owner?: string | null
          priority?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      activity_events: {
        Row: {
          action: string | null
          actor: string | null
          id: string
          record_id: string | null
          record_type: string | null
          summary: string | null
          timestamp: string | null
        }
        Insert: {
          action?: string | null
          actor?: string | null
          id: string
          record_id?: string | null
          record_type?: string | null
          summary?: string | null
          timestamp?: string | null
        }
        Update: {
          action?: string | null
          actor?: string | null
          id?: string
          record_id?: string | null
          record_type?: string | null
          summary?: string | null
          timestamp?: string | null
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          day: number | null
          end: string | null
          id: string
          location: string | null
          start: string | null
          title: string | null
          type: string | null
        }
        Insert: {
          day?: number | null
          end?: string | null
          id: string
          location?: string | null
          start?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          day?: number | null
          end?: string | null
          id?: string
          location?: string | null
          start?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      club: {
        Row: {
          address: string | null
          city: string | null
          colors: Json | null
          country: string | null
          founded: number | null
          id: string
          legal_name: string | null
          name: string | null
          sport: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          colors?: Json | null
          country?: string | null
          founded?: number | null
          id: string
          legal_name?: string | null
          name?: string | null
          sport?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          colors?: Json | null
          country?: string | null
          founded?: number | null
          id?: string
          legal_name?: string | null
          name?: string | null
          sport?: string | null
        }
        Relationships: []
      }
      cockpit_dimensions: {
        Row: {
          benchmarks: Json | null
          club_score: number | null
          data_pipeline: Json | null
          data_sources: Json | null
          icon_key: string | null
          id: string
          kpis: Json | null
          short_title: string | null
          suggested_view: string | null
          summary: string | null
          title: string | null
          weight: number | null
        }
        Insert: {
          benchmarks?: Json | null
          club_score?: number | null
          data_pipeline?: Json | null
          data_sources?: Json | null
          icon_key?: string | null
          id: string
          kpis?: Json | null
          short_title?: string | null
          suggested_view?: string | null
          summary?: string | null
          title?: string | null
          weight?: number | null
        }
        Update: {
          benchmarks?: Json | null
          club_score?: number | null
          data_pipeline?: Json | null
          data_sources?: Json | null
          icon_key?: string | null
          id?: string
          kpis?: Json | null
          short_title?: string | null
          suggested_view?: string | null
          summary?: string | null
          title?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      communication_logs: {
        Row: {
          channel: string | null
          confidentiality: string | null
          date: string | null
          id: string
          owner: string | null
          participants: Json | null
          related: Json | null
          subject: string | null
          summary: string | null
        }
        Insert: {
          channel?: string | null
          confidentiality?: string | null
          date?: string | null
          id: string
          owner?: string | null
          participants?: Json | null
          related?: Json | null
          subject?: string | null
          summary?: string | null
        }
        Update: {
          channel?: string | null
          confidentiality?: string | null
          date?: string | null
          id?: string
          owner?: string | null
          participants?: Json | null
          related?: Json | null
          subject?: string | null
          summary?: string | null
        }
        Relationships: []
      }
      compliance_items: {
        Row: {
          category: string | null
          due_date: string | null
          id: string
          owner: string | null
          requirement: string | null
          risk: string | null
          status: string | null
        }
        Insert: {
          category?: string | null
          due_date?: string | null
          id: string
          owner?: string | null
          requirement?: string | null
          risk?: string | null
          status?: string | null
        }
        Update: {
          category?: string | null
          due_date?: string | null
          id?: string
          owner?: string | null
          requirement?: string | null
          risk?: string | null
          status?: string | null
        }
        Relationships: []
      }
      contract_details: {
        Row: {
          contract_id: string
          details: Json | null
        }
        Insert: {
          contract_id: string
          details?: Json | null
        }
        Update: {
          contract_id?: string
          details?: Json | null
        }
        Relationships: []
      }
      contracts: {
        Row: {
          base_compensation: number | null
          bonuses: string | null
          clauses: string | null
          end: string | null
          id: string
          person_id: string | null
          person_name: string | null
          person_type: string | null
          start: string | null
          status: string | null
          type: string | null
        }
        Insert: {
          base_compensation?: number | null
          bonuses?: string | null
          clauses?: string | null
          end?: string | null
          id: string
          person_id?: string | null
          person_name?: string | null
          person_type?: string | null
          start?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          base_compensation?: number | null
          bonuses?: string | null
          clauses?: string | null
          end?: string | null
          id?: string
          person_id?: string | null
          person_name?: string | null
          person_type?: string | null
          start?: string | null
          status?: string | null
          type?: string | null
        }
        Relationships: []
      }
      custom_fields: {
        Row: {
          entity: string | null
          example: string | null
          id: string
          name: string | null
          required: boolean | null
          type: string | null
          visible_to_roles: Json | null
        }
        Insert: {
          entity?: string | null
          example?: string | null
          id: string
          name?: string | null
          required?: boolean | null
          type?: string | null
          visible_to_roles?: Json | null
        }
        Update: {
          entity?: string | null
          example?: string | null
          id?: string
          name?: string | null
          required?: boolean | null
          type?: string | null
          visible_to_roles?: Json | null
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
      decisions: {
        Row: {
          approvers: Json | null
          confidentiality: string | null
          decision_date: string | null
          decision_type: string | null
          description: string | null
          effective_date: string | null
          financial_impact: string | null
          follow_up_task_ids: Json | null
          id: string
          legal_impact: string | null
          linked_records: Json | null
          meeting_id: string | null
          owner: string | null
          rationale: string | null
          risk_notes: string | null
          status: string | null
          title: string | null
        }
        Insert: {
          approvers?: Json | null
          confidentiality?: string | null
          decision_date?: string | null
          decision_type?: string | null
          description?: string | null
          effective_date?: string | null
          financial_impact?: string | null
          follow_up_task_ids?: Json | null
          id: string
          legal_impact?: string | null
          linked_records?: Json | null
          meeting_id?: string | null
          owner?: string | null
          rationale?: string | null
          risk_notes?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          approvers?: Json | null
          confidentiality?: string | null
          decision_date?: string | null
          decision_type?: string | null
          description?: string | null
          effective_date?: string | null
          financial_impact?: string | null
          follow_up_task_ids?: Json | null
          id?: string
          legal_impact?: string | null
          linked_records?: Json | null
          meeting_id?: string | null
          owner?: string | null
          rationale?: string | null
          risk_notes?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      development_plans: {
        Row: {
          goal: string | null
          id: string
          player_id: string | null
          review_date: string | null
          status: string | null
        }
        Insert: {
          goal?: string | null
          id: string
          player_id?: string | null
          review_date?: string | null
          status?: string | null
        }
        Update: {
          goal?: string | null
          id?: string
          player_id?: string | null
          review_date?: string | null
          status?: string | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          confidentiality: string | null
          created_at: string | null
          expiry: string | null
          id: string
          owner_id: string | null
          owner_type: string | null
          status: string | null
          tags: Json | null
          title: string | null
          type: string | null
          uploaded_by: string | null
          version: number | null
        }
        Insert: {
          confidentiality?: string | null
          created_at?: string | null
          expiry?: string | null
          id: string
          owner_id?: string | null
          owner_type?: string | null
          status?: string | null
          tags?: Json | null
          title?: string | null
          type?: string | null
          uploaded_by?: string | null
          version?: number | null
        }
        Update: {
          confidentiality?: string | null
          created_at?: string | null
          expiry?: string | null
          id?: string
          owner_id?: string | null
          owner_type?: string | null
          status?: string | null
          tags?: Json | null
          title?: string | null
          type?: string | null
          uploaded_by?: string | null
          version?: number | null
        }
        Relationships: []
      }
      employees: {
        Row: {
          id: string
          name: string | null
          password: string | null
          position: string | null
        }
        Insert: {
          id: string
          name?: string | null
          password?: string | null
          position?: string | null
        }
        Update: {
          id?: string
          name?: string | null
          password?: string | null
          position?: string | null
        }
        Relationships: []
      }
      entity_catalog: {
        Row: {
          description: string | null
          entities: Json | null
          id: string
          title: string | null
        }
        Insert: {
          description?: string | null
          entities?: Json | null
          id: string
          title?: string | null
        }
        Update: {
          description?: string | null
          entities?: Json | null
          id?: string
          title?: string | null
        }
        Relationships: []
      }
      executive_snapshots: {
        Row: {
          captured_at: string | null
          captured_by: string | null
          id: string
          record_count: number | null
          scope: string | null
          season: string | null
          summary: string | null
          title: string | null
        }
        Insert: {
          captured_at?: string | null
          captured_by?: string | null
          id: string
          record_count?: number | null
          scope?: string | null
          season?: string | null
          summary?: string | null
          title?: string | null
        }
        Update: {
          captured_at?: string | null
          captured_by?: string | null
          id?: string
          record_count?: number | null
          scope?: string | null
          season?: string | null
          summary?: string | null
          title?: string | null
        }
        Relationships: []
      }
      exercises: {
        Row: {
          category: string | null
          description: string | null
          duration: number | null
          id: string
          intensity: number | null
          name: string | null
          owner: string | null
          players: string | null
          tags: Json | null
        }
        Insert: {
          category?: string | null
          description?: string | null
          duration?: number | null
          id: string
          intensity?: number | null
          name?: string | null
          owner?: string | null
          players?: string | null
          tags?: Json | null
        }
        Update: {
          category?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          intensity?: number | null
          name?: string | null
          owner?: string | null
          players?: string | null
          tags?: Json | null
        }
        Relationships: []
      }
      facilities: {
        Row: {
          capacity: number | null
          id: string
          location: string | null
          name: string | null
          status: string | null
          type: string | null
        }
        Insert: {
          capacity?: number | null
          id: string
          location?: string | null
          name?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          capacity?: number | null
          id?: string
          location?: string | null
          name?: string | null
          status?: string | null
          type?: string | null
        }
        Relationships: []
      }
      facility_bookings: {
        Row: {
          end: string | null
          facility_id: string | null
          id: string
          owner: string | null
          purpose: string | null
          start: string | null
          status: string | null
          team_or_dept: string | null
        }
        Insert: {
          end?: string | null
          facility_id?: string | null
          id: string
          owner?: string | null
          purpose?: string | null
          start?: string | null
          status?: string | null
          team_or_dept?: string | null
        }
        Update: {
          end?: string | null
          facility_id?: string | null
          id?: string
          owner?: string | null
          purpose?: string | null
          start?: string | null
          status?: string | null
          team_or_dept?: string | null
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
      finance_pitch_months: {
        Row: {
          _id: string
          Cash: number | null
          EBITDA: number | null
          month: string | null
          Personal: number | null
          Umsatz: number | null
        }
        Insert: {
          _id?: string
          Cash?: number | null
          EBITDA?: number | null
          month?: string | null
          Personal?: number | null
          Umsatz?: number | null
        }
        Update: {
          _id?: string
          Cash?: number | null
          EBITDA?: number | null
          month?: string | null
          Personal?: number | null
          Umsatz?: number | null
        }
        Relationships: []
      }
      finance_records: {
        Row: {
          amount: number | null
          category: string | null
          dept: string | null
          due_date: string | null
          id: string
          season: string | null
          status: string | null
          type: string | null
        }
        Insert: {
          amount?: number | null
          category?: string | null
          dept?: string | null
          due_date?: string | null
          id: string
          season?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          amount?: number | null
          category?: string | null
          dept?: string | null
          due_date?: string | null
          id?: string
          season?: string | null
          status?: string | null
          type?: string | null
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
      fixtures_news: {
        Row: {
          _id: string
          cat: string | null
          time: string | null
          title: string | null
        }
        Insert: {
          _id?: string
          cat?: string | null
          time?: string | null
          title?: string | null
        }
        Update: {
          _id?: string
          cat?: string | null
          time?: string | null
          title?: string | null
        }
        Relationships: []
      }
      guardians: {
        Row: {
          consent_signed: boolean | null
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          player_id: string | null
          relationship: string | null
        }
        Insert: {
          consent_signed?: boolean | null
          email?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          phone?: string | null
          player_id?: string | null
          relationship?: string | null
        }
        Update: {
          consent_signed?: boolean | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          player_id?: string | null
          relationship?: string | null
        }
        Relationships: []
      }
      injury_treatments: {
        Row: {
          date: string | null
          duration: number | null
          id: string
          modality: string | null
          notes: string | null
          therapist: string | null
        }
        Insert: {
          date?: string | null
          duration?: number | null
          id: string
          modality?: string | null
          notes?: string | null
          therapist?: string | null
        }
        Update: {
          date?: string | null
          duration?: number | null
          id?: string
          modality?: string | null
          notes?: string | null
          therapist?: string | null
        }
        Relationships: []
      }
      internal_requests: {
        Row: {
          assigned_owner: string | null
          created_at: string | null
          department: string | null
          due_date: string | null
          fields: Json | null
          form_type: string | null
          id: string
          linked_record: Json | null
          priority: string | null
          status: string | null
          submitted_by: string | null
          title: string | null
        }
        Insert: {
          assigned_owner?: string | null
          created_at?: string | null
          department?: string | null
          due_date?: string | null
          fields?: Json | null
          form_type?: string | null
          id: string
          linked_record?: Json | null
          priority?: string | null
          status?: string | null
          submitted_by?: string | null
          title?: string | null
        }
        Update: {
          assigned_owner?: string | null
          created_at?: string | null
          department?: string | null
          due_date?: string | null
          fields?: Json | null
          form_type?: string | null
          id?: string
          linked_record?: Json | null
          priority?: string | null
          status?: string | null
          submitted_by?: string | null
          title?: string | null
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string | null
          id: string
          location: string | null
          name: string | null
          quantity: number | null
          reorder_at: number | null
        }
        Insert: {
          category?: string | null
          id: string
          location?: string | null
          name?: string | null
          quantity?: number | null
          reorder_at?: number | null
        }
        Update: {
          category?: string | null
          id?: string
          location?: string | null
          name?: string | null
          quantity?: number | null
          reorder_at?: number | null
        }
        Relationships: []
      }
      learning_modules: {
        Row: {
          duration: string | null
          id: string
          progress: number | null
          speaker: string | null
          thumb: string | null
          title: string | null
          track: string | null
        }
        Insert: {
          duration?: string | null
          id: string
          progress?: number | null
          speaker?: string | null
          thumb?: string | null
          title?: string | null
          track?: string | null
        }
        Update: {
          duration?: string | null
          id?: string
          progress?: number | null
          speaker?: string | null
          thumb?: string | null
          title?: string | null
          track?: string | null
        }
        Relationships: []
      }
      library_resources: {
        Row: {
          author: string | null
          date: string | null
          discipline: string | null
          duration: string | null
          id: string
          summary: string | null
          tags: Json | null
          title: string | null
          type: string | null
        }
        Insert: {
          author?: string | null
          date?: string | null
          discipline?: string | null
          duration?: string | null
          id: string
          summary?: string | null
          tags?: Json | null
          title?: string | null
          type?: string | null
        }
        Update: {
          author?: string | null
          date?: string | null
          discipline?: string | null
          duration?: string | null
          id?: string
          summary?: string | null
          tags?: Json | null
          title?: string | null
          type?: string | null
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
      matches: {
        Row: {
          competition: string | null
          id: string
          kickoff: string | null
          location: string | null
          opponent: string | null
          report: string | null
          score_away: number | null
          score_home: number | null
          status: string | null
          team_id: string | null
          venue: string | null
        }
        Insert: {
          competition?: string | null
          id: string
          kickoff?: string | null
          location?: string | null
          opponent?: string | null
          report?: string | null
          score_away?: number | null
          score_home?: number | null
          status?: string | null
          team_id?: string | null
          venue?: string | null
        }
        Update: {
          competition?: string | null
          id?: string
          kickoff?: string | null
          location?: string | null
          opponent?: string | null
          report?: string | null
          score_away?: number | null
          score_home?: number | null
          status?: string | null
          team_id?: string | null
          venue?: string | null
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
      medical_records: {
        Row: {
          body_area: string | null
          clinician: string | null
          condition: string | null
          expected_return: string | null
          id: string
          notes: string | null
          player_id: string | null
          start_date: string | null
          status: string | null
          visibility: string | null
        }
        Insert: {
          body_area?: string | null
          clinician?: string | null
          condition?: string | null
          expected_return?: string | null
          id: string
          notes?: string | null
          player_id?: string | null
          start_date?: string | null
          status?: string | null
          visibility?: string | null
        }
        Update: {
          body_area?: string | null
          clinician?: string | null
          condition?: string | null
          expected_return?: string | null
          id?: string
          notes?: string | null
          player_id?: string | null
          start_date?: string | null
          status?: string | null
          visibility?: string | null
        }
        Relationships: []
      }
      medical_screenings: {
        Row: {
          _id: string
          alerts: number | null
          cadence: string | null
          compliance: number | null
          name: string | null
        }
        Insert: {
          _id?: string
          alerts?: number | null
          cadence?: string | null
          compliance?: number | null
          name?: string | null
        }
        Update: {
          _id?: string
          alerts?: number | null
          cadence?: string | null
          compliance?: number | null
          name?: string | null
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
      meetings: {
        Row: {
          action_item_ids: Json | null
          agenda: Json | null
          confidentiality: string | null
          date: string | null
          decision_ids: Json | null
          department: string | null
          id: string
          key_topics: Json | null
          linked_records: Json | null
          organizer: string | null
          participants: Json | null
          reviewed: boolean | null
          source: string | null
          status: string | null
          summary: string | null
          title: string | null
          transcript: string | null
          type: string | null
        }
        Insert: {
          action_item_ids?: Json | null
          agenda?: Json | null
          confidentiality?: string | null
          date?: string | null
          decision_ids?: Json | null
          department?: string | null
          id: string
          key_topics?: Json | null
          linked_records?: Json | null
          organizer?: string | null
          participants?: Json | null
          reviewed?: boolean | null
          source?: string | null
          status?: string | null
          summary?: string | null
          title?: string | null
          transcript?: string | null
          type?: string | null
        }
        Update: {
          action_item_ids?: Json | null
          agenda?: Json | null
          confidentiality?: string | null
          date?: string | null
          decision_ids?: Json | null
          department?: string | null
          id?: string
          key_topics?: Json | null
          linked_records?: Json | null
          organizer?: string | null
          participants?: Json | null
          reviewed?: boolean | null
          source?: string | null
          status?: string | null
          summary?: string | null
          title?: string | null
          transcript?: string | null
          type?: string | null
        }
        Relationships: []
      }
      network_orgs: {
        Row: {
          annual_value_eur: number | null
          backup_owner: string | null
          category: string | null
          city: string | null
          club_owner: string | null
          contacts: Json | null
          contract_end: string | null
          contract_start: string | null
          country: string | null
          id: string
          industry: string | null
          name: string | null
          network_group: string | null
          notable_deals: Json | null
          obligations: Json | null
          represents_players: Json | null
          tier: string | null
          total_volume_eur: number | null
          transfers_with_club: number | null
          website: string | null
        }
        Insert: {
          annual_value_eur?: number | null
          backup_owner?: string | null
          category?: string | null
          city?: string | null
          club_owner?: string | null
          contacts?: Json | null
          contract_end?: string | null
          contract_start?: string | null
          country?: string | null
          id: string
          industry?: string | null
          name?: string | null
          network_group?: string | null
          notable_deals?: Json | null
          obligations?: Json | null
          represents_players?: Json | null
          tier?: string | null
          total_volume_eur?: number | null
          transfers_with_club?: number | null
          website?: string | null
        }
        Update: {
          annual_value_eur?: number | null
          backup_owner?: string | null
          category?: string | null
          city?: string | null
          club_owner?: string | null
          contacts?: Json | null
          contract_end?: string | null
          contract_start?: string | null
          country?: string | null
          id?: string
          industry?: string | null
          name?: string | null
          network_group?: string | null
          notable_deals?: Json | null
          obligations?: Json | null
          represents_players?: Json | null
          tier?: string | null
          total_volume_eur?: number | null
          transfers_with_club?: number | null
          website?: string | null
        }
        Relationships: []
      }
      news_items: {
        Row: {
          author: string | null
          body: string | null
          cat: string | null
          date: string | null
          id: string
          title: string | null
        }
        Insert: {
          author?: string | null
          body?: string | null
          cat?: string | null
          date?: string | null
          id: string
          title?: string | null
        }
        Update: {
          author?: string | null
          body?: string | null
          cat?: string | null
          date?: string | null
          id?: string
          title?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string | null
          read: boolean | null
          record_id: string | null
          record_type: string | null
          title: string | null
          type: string | null
        }
        Insert: {
          created_at?: string | null
          id: string
          message?: string | null
          read?: boolean | null
          record_id?: string | null
          record_type?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string | null
          read?: boolean | null
          record_id?: string | null
          record_type?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      partner_clubs: {
        Row: {
          country: string | null
          id: string
          level: string | null
          name: string | null
          notes: string | null
          primary_contact: string | null
          relationship_type: string | null
        }
        Insert: {
          country?: string | null
          id: string
          level?: string | null
          name?: string | null
          notes?: string | null
          primary_contact?: string | null
          relationship_type?: string | null
        }
        Update: {
          country?: string | null
          id?: string
          level?: string | null
          name?: string | null
          notes?: string | null
          primary_contact?: string | null
          relationship_type?: string | null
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
      player_finance: {
        Row: {
          acquired_on: string | null
          acquisition_type: string | null
          agent_fee_on_signing: number | null
          bonus_rules: Json | null
          contract_end: string | null
          contract_start: string | null
          gross_annual_salary: number | null
          image_rights_annual: number | null
          loyalty_bonus_annual: number | null
          player_id: string
          release_clause: number | null
          sell_on_pct: number | null
          sign_on_bonus: number | null
          transfer_fee: number | null
        }
        Insert: {
          acquired_on?: string | null
          acquisition_type?: string | null
          agent_fee_on_signing?: number | null
          bonus_rules?: Json | null
          contract_end?: string | null
          contract_start?: string | null
          gross_annual_salary?: number | null
          image_rights_annual?: number | null
          loyalty_bonus_annual?: number | null
          player_id: string
          release_clause?: number | null
          sell_on_pct?: number | null
          sign_on_bonus?: number | null
          transfer_fee?: number | null
        }
        Update: {
          acquired_on?: string | null
          acquisition_type?: string | null
          agent_fee_on_signing?: number | null
          bonus_rules?: Json | null
          contract_end?: string | null
          contract_start?: string | null
          gross_annual_salary?: number | null
          image_rights_annual?: number | null
          loyalty_bonus_annual?: number | null
          player_id?: string
          release_clause?: number | null
          sell_on_pct?: number | null
          sign_on_bonus?: number | null
          transfer_fee?: number | null
        }
        Relationships: []
      }
      players: {
        Row: {
          appearances: number | null
          assists: number | null
          availability: string | null
          contract_end: string | null
          dob: string | null
          first_name: string | null
          foot: string | null
          goals: number | null
          guardian_id: string | null
          height: number | null
          id: string
          is_minor: boolean | null
          last_name: string | null
          market_value: number | null
          minutes: number | null
          nationality: string | null
          position: string | null
          registration_status: string | null
          squad_number: number | null
          status: string | null
          tags: Json | null
          team_id: string | null
          weight: number | null
        }
        Insert: {
          appearances?: number | null
          assists?: number | null
          availability?: string | null
          contract_end?: string | null
          dob?: string | null
          first_name?: string | null
          foot?: string | null
          goals?: number | null
          guardian_id?: string | null
          height?: number | null
          id: string
          is_minor?: boolean | null
          last_name?: string | null
          market_value?: number | null
          minutes?: number | null
          nationality?: string | null
          position?: string | null
          registration_status?: string | null
          squad_number?: number | null
          status?: string | null
          tags?: Json | null
          team_id?: string | null
          weight?: number | null
        }
        Update: {
          appearances?: number | null
          assists?: number | null
          availability?: string | null
          contract_end?: string | null
          dob?: string | null
          first_name?: string | null
          foot?: string | null
          goals?: number | null
          guardian_id?: string | null
          height?: number | null
          id?: string
          is_minor?: boolean | null
          last_name?: string | null
          market_value?: number | null
          minutes?: number | null
          nationality?: string | null
          position?: string | null
          registration_status?: string | null
          squad_number?: number | null
          status?: string | null
          tags?: Json | null
          team_id?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      quality_issues: {
        Row: {
          detected_at: string | null
          entity: string | null
          id: string
          owner: string | null
          record_label: string | null
          record_ref: Json | null
          rule_id: string | null
          severity: string | null
          status: string | null
          suggested_fix: string | null
        }
        Insert: {
          detected_at?: string | null
          entity?: string | null
          id: string
          owner?: string | null
          record_label?: string | null
          record_ref?: Json | null
          rule_id?: string | null
          severity?: string | null
          status?: string | null
          suggested_fix?: string | null
        }
        Update: {
          detected_at?: string | null
          entity?: string | null
          id?: string
          owner?: string | null
          record_label?: string | null
          record_ref?: Json | null
          rule_id?: string | null
          severity?: string | null
          status?: string | null
          suggested_fix?: string | null
        }
        Relationships: []
      }
      quality_rules: {
        Row: {
          description: string | null
          entity: string | null
          id: string
          rule: string | null
          severity: string | null
        }
        Insert: {
          description?: string | null
          entity?: string | null
          id: string
          rule?: string | null
          severity?: string | null
        }
        Update: {
          description?: string | null
          entity?: string | null
          id?: string
          rule?: string | null
          severity?: string | null
        }
        Relationships: []
      }
      registration_windows: {
        Row: {
          closes: string | null
          country: string | null
          id: string
          name: string | null
          opens: string | null
        }
        Insert: {
          closes?: string | null
          country?: string | null
          id: string
          name?: string | null
          opens?: string | null
        }
        Update: {
          closes?: string | null
          country?: string | null
          id?: string
          name?: string | null
          opens?: string | null
        }
        Relationships: []
      }
      revenue_streams: {
        Row: {
          _id: string
          color: string | null
          current: number | null
          label: string | null
          target: number | null
          value: number | null
        }
        Insert: {
          _id?: string
          color?: string | null
          current?: number | null
          label?: string | null
          target?: number | null
          value?: number | null
        }
        Update: {
          _id?: string
          color?: string | null
          current?: number | null
          label?: string | null
          target?: number | null
          value?: number | null
        }
        Relationships: []
      }
      risks: {
        Row: {
          category: string | null
          description: string | null
          id: string
          impact: number | null
          likelihood: number | null
          linked_records: Json | null
          mitigation: string | null
          owner: string | null
          review_date: string | null
          status: string | null
          title: string | null
        }
        Insert: {
          category?: string | null
          description?: string | null
          id: string
          impact?: number | null
          likelihood?: number | null
          linked_records?: Json | null
          mitigation?: string | null
          owner?: string | null
          review_date?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          category?: string | null
          description?: string | null
          id?: string
          impact?: number | null
          likelihood?: number | null
          linked_records?: Json | null
          mitigation?: string | null
          owner?: string | null
          review_date?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      scouting_reports: {
        Row: {
          confidence: string | null
          context: string | null
          date: string | null
          id: string
          position: string | null
          rating: number | null
          recommendation: string | null
          scout: string | null
          strengths: string | null
          target_id: string | null
          weaknesses: string | null
        }
        Insert: {
          confidence?: string | null
          context?: string | null
          date?: string | null
          id: string
          position?: string | null
          rating?: number | null
          recommendation?: string | null
          scout?: string | null
          strengths?: string | null
          target_id?: string | null
          weaknesses?: string | null
        }
        Update: {
          confidence?: string | null
          context?: string | null
          date?: string | null
          id?: string
          position?: string | null
          rating?: number | null
          recommendation?: string | null
          scout?: string | null
          strengths?: string | null
          target_id?: string | null
          weaknesses?: string | null
        }
        Relationships: []
      }
      seasons: {
        Row: {
          end: string | null
          id: string
          name: string | null
          start: string | null
          status: string | null
        }
        Insert: {
          end?: string | null
          id: string
          name?: string | null
          start?: string | null
          status?: string | null
        }
        Update: {
          end?: string | null
          id?: string
          name?: string | null
          start?: string | null
          status?: string | null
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
      staff: {
        Row: {
          assigned_team_ids: Json | null
          contract_end: string | null
          department: string | null
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          license: string | null
          reports_to: string | null
          role: string | null
          status: string | null
        }
        Insert: {
          assigned_team_ids?: Json | null
          contract_end?: string | null
          department?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          license?: string | null
          reports_to?: string | null
          role?: string | null
          status?: string | null
        }
        Update: {
          assigned_team_ids?: Json | null
          contract_end?: string | null
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          license?: string | null
          reports_to?: string | null
          role?: string | null
          status?: string | null
        }
        Relationships: []
      }
      stakeholder_contacts: {
        Row: {
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          organization_id: string | null
          phone: string | null
          preferred_channel: string | null
          role: string | null
        }
        Insert: {
          email?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          organization_id?: string | null
          phone?: string | null
          preferred_channel?: string | null
          role?: string | null
        }
        Update: {
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          organization_id?: string | null
          phone?: string | null
          preferred_channel?: string | null
          role?: string | null
        }
        Relationships: []
      }
      stakeholder_organizations: {
        Row: {
          annual_value: number | null
          city: string | null
          contract_end: string | null
          contract_start: string | null
          country: string | null
          id: string
          industry: string | null
          name: string | null
          obligations: Json | null
          primary_contact_id: string | null
          relationship_owner: string | null
          relationship_status: string | null
          renewal_probability: number | null
          tags: Json | null
          tier: string | null
          type: string | null
          website: string | null
        }
        Insert: {
          annual_value?: number | null
          city?: string | null
          contract_end?: string | null
          contract_start?: string | null
          country?: string | null
          id: string
          industry?: string | null
          name?: string | null
          obligations?: Json | null
          primary_contact_id?: string | null
          relationship_owner?: string | null
          relationship_status?: string | null
          renewal_probability?: number | null
          tags?: Json | null
          tier?: string | null
          type?: string | null
          website?: string | null
        }
        Update: {
          annual_value?: number | null
          city?: string | null
          contract_end?: string | null
          contract_start?: string | null
          country?: string | null
          id?: string
          industry?: string | null
          name?: string | null
          obligations?: Json | null
          primary_contact_id?: string | null
          relationship_owner?: string | null
          relationship_status?: string | null
          renewal_probability?: number | null
          tags?: Json | null
          tier?: string | null
          type?: string | null
          website?: string | null
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assignee: string | null
          due_date: string | null
          id: string
          priority: string | null
          related_id: string | null
          related_type: string | null
          status: string | null
          title: string | null
        }
        Insert: {
          assignee?: string | null
          due_date?: string | null
          id: string
          priority?: string | null
          related_id?: string | null
          related_type?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          assignee?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          related_id?: string | null
          related_type?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      teams: {
        Row: {
          age_group: string | null
          category: string | null
          head_coach_id: string | null
          id: string
          level: string | null
          name: string | null
          season_id: string | null
          sport: string | null
          status: string | null
        }
        Insert: {
          age_group?: string | null
          category?: string | null
          head_coach_id?: string | null
          id: string
          level?: string | null
          name?: string | null
          season_id?: string | null
          sport?: string | null
          status?: string | null
        }
        Update: {
          age_group?: string | null
          category?: string | null
          head_coach_id?: string | null
          id?: string
          level?: string | null
          name?: string | null
          season_id?: string | null
          sport?: string | null
          status?: string | null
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
      trainings: {
        Row: {
          absences: number | null
          attendees: number | null
          date: string | null
          id: string
          location: string | null
          objective: string | null
          rpe: number | null
          staff_ids: Json | null
          team_id: string | null
          type: string | null
        }
        Insert: {
          absences?: number | null
          attendees?: number | null
          date?: string | null
          id: string
          location?: string | null
          objective?: string | null
          rpe?: number | null
          staff_ids?: Json | null
          team_id?: string | null
          type?: string | null
        }
        Update: {
          absences?: number | null
          attendees?: number | null
          date?: string | null
          id?: string
          location?: string | null
          objective?: string | null
          rpe?: number | null
          staff_ids?: Json | null
          team_id?: string | null
          type?: string | null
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
      transfer_deals: {
        Row: {
          add_ons: number | null
          agent: string | null
          approvals: Json | null
          buying_club: string | null
          checklist: Json | null
          deadline: string | null
          fixed_fee: number | null
          id: string
          owner: string | null
          player_name: string | null
          sell_on: number | null
          selling_club: string | null
          status: string | null
          type: string | null
          window_id: string | null
        }
        Insert: {
          add_ons?: number | null
          agent?: string | null
          approvals?: Json | null
          buying_club?: string | null
          checklist?: Json | null
          deadline?: string | null
          fixed_fee?: number | null
          id: string
          owner?: string | null
          player_name?: string | null
          sell_on?: number | null
          selling_club?: string | null
          status?: string | null
          type?: string | null
          window_id?: string | null
        }
        Update: {
          add_ons?: number | null
          agent?: string | null
          approvals?: Json | null
          buying_club?: string | null
          checklist?: Json | null
          deadline?: string | null
          fixed_fee?: number | null
          id?: string
          owner?: string | null
          player_name?: string | null
          sell_on?: number | null
          selling_club?: string | null
          status?: string | null
          type?: string | null
          window_id?: string | null
        }
        Relationships: []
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
      transfer_targets: {
        Row: {
          age: number | null
          contract_end: string | null
          current_club: string | null
          estimated_cost: number | null
          id: string
          name: string | null
          nationality: string | null
          owner: string | null
          position: string | null
          priority: string | null
          rating: number | null
          status: string | null
        }
        Insert: {
          age?: number | null
          contract_end?: string | null
          current_club?: string | null
          estimated_cost?: number | null
          id: string
          name?: string | null
          nationality?: string | null
          owner?: string | null
          position?: string | null
          priority?: string | null
          rating?: number | null
          status?: string | null
        }
        Update: {
          age?: number | null
          contract_end?: string | null
          current_club?: string | null
          estimated_cost?: number | null
          id?: string
          name?: string | null
          nationality?: string | null
          owner?: string | null
          position?: string | null
          priority?: string | null
          rating?: number | null
          status?: string | null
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
      workflow_instances: {
        Row: {
          category: string | null
          current_step_index: number | null
          due_date: string | null
          id: string
          linked_record: Json | null
          owner: string | null
          started_at: string | null
          status: string | null
          step_states: Json | null
          template_id: string | null
          template_name: string | null
          title: string | null
        }
        Insert: {
          category?: string | null
          current_step_index?: number | null
          due_date?: string | null
          id: string
          linked_record?: Json | null
          owner?: string | null
          started_at?: string | null
          status?: string | null
          step_states?: Json | null
          template_id?: string | null
          template_name?: string | null
          title?: string | null
        }
        Update: {
          category?: string | null
          current_step_index?: number | null
          due_date?: string | null
          id?: string
          linked_record?: Json | null
          owner?: string | null
          started_at?: string | null
          status?: string | null
          step_states?: Json | null
          template_id?: string | null
          template_name?: string | null
          title?: string | null
        }
        Relationships: []
      }
      workflow_templates: {
        Row: {
          category: string | null
          default_owner: string | null
          department: string | null
          description: string | null
          id: string
          name: string | null
          notifications: Json | null
          steps: Json | null
          trigger: string | null
        }
        Insert: {
          category?: string | null
          default_owner?: string | null
          department?: string | null
          description?: string | null
          id: string
          name?: string | null
          notifications?: Json | null
          steps?: Json | null
          trigger?: string | null
        }
        Update: {
          category?: string | null
          default_owner?: string | null
          department?: string | null
          description?: string | null
          id?: string
          name?: string | null
          notifications?: Json | null
          steps?: Json | null
          trigger?: string | null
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

