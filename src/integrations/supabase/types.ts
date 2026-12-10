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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      announcement_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          order_index: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          order_index?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          order_index?: number
          updated_at?: string
        }
        Relationships: []
      }
      announcement_likes: {
        Row: {
          announcement_id: string
          created_at: string
          id: string
          reaction_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          id?: string
          reaction_type?: string | null
          user_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          id?: string
          reaction_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_likes_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_reads: {
        Row: {
          announcement_id: string
          id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          id?: string
          read_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_reads_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          author_id: string | null
          category: string
          content: string
          created_at: string
          id: string
          image_url: string | null
          is_published: boolean | null
          published_at: string | null
          related_url: string | null
          related_urls: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category?: string
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          published_at?: string | null
          related_url?: string | null
          related_urls?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          category?: string
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          published_at?: string | null
          related_url?: string | null
          related_urls?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      competition_match_participants: {
        Row: {
          created_at: string | null
          id: string
          is_winner: boolean | null
          match_id: string
          score: string | null
          team_id: string
          winner_rank: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_winner?: boolean | null
          match_id: string
          score?: string | null
          team_id: string
          winner_rank?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_winner?: boolean | null
          match_id?: string
          score?: string | null
          team_id?: string
          winner_rank?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_match_participants_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "competition_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_match_participants_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_matches: {
        Row: {
          age_bracket_label: string | null
          age_bracket_max: number | null
          age_bracket_min: number | null
          competition_id: string
          created_at: string
          group_name: string | null
          id: string
          is_final: boolean | null
          is_point: boolean | null
          location: string | null
          match_datetime: string | null
          match_label: string | null
          match_number: number
          max_participants: number | null
          next_match_id: string | null
          notes: string | null
          phase_label: string | null
          round_number: number
          score1: string | null
          score2: string | null
          sets_data: Json | null
          stage: string | null
          status: string
          team1_id: string | null
          team2_id: string | null
          updated_at: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          age_bracket_label?: string | null
          age_bracket_max?: number | null
          age_bracket_min?: number | null
          competition_id: string
          created_at?: string
          group_name?: string | null
          id?: string
          is_final?: boolean | null
          is_point?: boolean | null
          location?: string | null
          match_datetime?: string | null
          match_label?: string | null
          match_number?: number
          max_participants?: number | null
          next_match_id?: string | null
          notes?: string | null
          phase_label?: string | null
          round_number?: number
          score1?: string | null
          score2?: string | null
          sets_data?: Json | null
          stage?: string | null
          status?: string
          team1_id?: string | null
          team2_id?: string | null
          updated_at?: string
          winner_id?: string | null
        }
        Update: {
          age_bracket_label?: string | null
          age_bracket_max?: number | null
          age_bracket_min?: number | null
          competition_id?: string
          created_at?: string
          group_name?: string | null
          id?: string
          is_final?: boolean | null
          is_point?: boolean | null
          location?: string | null
          match_datetime?: string | null
          match_label?: string | null
          match_number?: number
          max_participants?: number | null
          next_match_id?: string | null
          notes?: string | null
          phase_label?: string | null
          round_number?: number
          score1?: string | null
          score2?: string | null
          sets_data?: Json | null
          stage?: string | null
          status?: string
          team1_id?: string | null
          team2_id?: string | null
          updated_at?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_matches_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "event_competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_matches_next_match_id_fkey"
            columns: ["next_match_id"]
            isOneToOne: false
            referencedRelation: "competition_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_matches_team1_id_fkey"
            columns: ["team1_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_matches_team2_id_fkey"
            columns: ["team2_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_matches_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_referees: {
        Row: {
          competition_id: string
          created_at: string
          id: string
          manual_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          created_at?: string
          id?: string
          manual_name?: string | null
          user_id?: string | null
        }
        Update: {
          competition_id?: string
          created_at?: string
          id?: string
          manual_name?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_referees_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "event_competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_stages: {
        Row: {
          competition_id: string
          created_at: string
          id: string
          name: string
          order_number: number
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          created_at?: string
          id?: string
          name: string
          order_number: number
        }
        Update: {
          competition_id?: string
          created_at?: string
          id?: string
          name?: string
          order_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "competition_stages_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "event_competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_team_members: {
        Row: {
          created_at: string
          house_block: string | null
          house_number: string | null
          id: string
          is_captain: boolean | null
          name: string | null
          team_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          house_block?: string | null
          house_number?: string | null
          id?: string
          is_captain?: boolean | null
          name?: string | null
          team_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          house_block?: string | null
          house_number?: string | null
          id?: string
          is_captain?: boolean | null
          name?: string | null
          team_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_teams: {
        Row: {
          age: number | null
          age_group: string | null
          competition_id: string
          created_at: string
          gender: string | null
          group_name: string | null
          house_id: string | null
          id: string
          is_eliminated: boolean | null
          is_individual: boolean | null
          logo_url: string | null
          name: string
          next_stage_label: string | null
          next_stage_type: string | null
          participant_name: string | null
          seed_number: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          age_group?: string | null
          competition_id: string
          created_at?: string
          gender?: string | null
          group_name?: string | null
          house_id?: string | null
          id?: string
          is_eliminated?: boolean | null
          is_individual?: boolean | null
          logo_url?: string | null
          name: string
          next_stage_label?: string | null
          next_stage_type?: string | null
          participant_name?: string | null
          seed_number?: number | null
          user_id?: string | null
        }
        Update: {
          age?: number | null
          age_group?: string | null
          competition_id?: string
          created_at?: string
          gender?: string | null
          group_name?: string | null
          house_id?: string | null
          id?: string
          is_eliminated?: boolean | null
          is_individual?: boolean | null
          logo_url?: string | null
          name?: string
          next_stage_label?: string | null
          next_stage_type?: string | null
          participant_name?: string | null
          seed_number?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_teams_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "event_competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_teams_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_teams_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      complaints: {
        Row: {
          created_at: string
          description: string
          id: string
          is_public: boolean | null
          responded_at: string | null
          responded_by: string | null
          response: string | null
          status: Database["public"]["Enums"]["complaint_status"] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_public?: boolean | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          status?: Database["public"]["Enums"]["complaint_status"] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_public?: boolean | null
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          status?: Database["public"]["Enums"]["complaint_status"] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          description: string | null
          file_type: string | null
          file_url: string
          id: string
          title: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url: string
          id?: string
          title: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url?: string
          id?: string
          title?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          contact_type: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          methods: NonNullable<Json>
          name: string
          order_index: number | null
          phone: string
          phones: string[]
          platform: string
          price_max: number | null
          price_min: number | null
          price_unit: string | null
          services: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          methods?: NonNullable<Json>
          name: string
          order_index?: number | null
          phone: string
          phones?: string[]
          platform?: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string | null
          services?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          contact_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          methods?: NonNullable<Json>
          name?: string
          order_index?: number | null
          phone?: string
          phones?: string[]
          platform?: string
          price_max?: number | null
          price_min?: number | null
          price_unit?: string | null
          services?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      event_competitions: {
        Row: {
          advance_per_group: number | null
          age_category: string
          created_at: string
          custom_match_label: string | null
          event_id: string | null
          format: string
          gender_category: string
          group_count: number | null
          id: string
          is_point: boolean | null
          kids_brackets: Json | null
          match_type: string
          max_participants: number | null
          participant_type: string
          registration_deadline: string | null
          rules: string | null
          sets_per_match: number | null
          sport_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advance_per_group?: number | null
          age_category?: string
          created_at?: string
          custom_match_label?: string | null
          event_id?: string | null
          format?: string
          gender_category?: string
          group_count?: number | null
          id?: string
          is_point?: boolean | null
          kids_brackets?: Json | null
          match_type?: string
          max_participants?: number | null
          participant_type?: string
          registration_deadline?: string | null
          rules?: string | null
          sets_per_match?: number | null
          sport_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          advance_per_group?: number | null
          age_category?: string
          created_at?: string
          custom_match_label?: string | null
          event_id?: string | null
          format?: string
          gender_category?: string
          group_count?: number | null
          id?: string
          is_point?: boolean | null
          kids_brackets?: Json | null
          match_type?: string
          max_participants?: number | null
          participant_type?: string
          registration_deadline?: string | null
          rules?: string | null
          sets_per_match?: number | null
          sport_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_competitions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_house_payments: {
        Row: {
          amount: number | null
          created_at: string
          event_id: string
          house_id: string
          id: string
          marked_by: string | null
          notes: string | null
          paid_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          event_id: string
          house_id: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          paid_at?: string
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          event_id?: string
          house_id?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          paid_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_house_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_house_payments_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          created_at: string
          event_id: string
          id: string
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          author_id: string | null
          created_at: string
          description: string | null
          end_date: string | null
          event_date: string
          event_time: string | null
          event_type: string
          id: string
          image_url: string | null
          is_paid_event: boolean
          location: string | null
          participation_fee: number | null
          status: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date: string
          event_time?: string | null
          event_type?: string
          id?: string
          image_url?: string | null
          is_paid_event?: boolean
          location?: string | null
          participation_fee?: number | null
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date?: string
          event_time?: string | null
          event_type?: string
          id?: string
          image_url?: string | null
          is_paid_event?: boolean
          location?: string | null
          participation_fee?: number | null
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_published: boolean | null
          order_index: number | null
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_published?: boolean | null
          order_index?: number | null
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_published?: boolean | null
          order_index?: number | null
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      finance_categories: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          type: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          type?: string
        }
        Relationships: []
      }
      finance_records: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          description: string
          id: string
          payment_id: string | null
          recorded_by: string | null
          transaction_date: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          description: string
          id?: string
          payment_id?: string | null
          recorded_by?: string | null
          transaction_date?: string
          type: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          description?: string
          id?: string
          payment_id?: string | null
          recorded_by?: string | null
          transaction_date?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_records_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string
          title: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url: string
          title: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string
          title?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      gamification_rules: {
        Row: {
          action_key: string
          action_name: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          points: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_key: string
          action_name: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          points?: number
          updated_at?: string
        }
        Update: {
          action_key?: string
          action_name?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          points?: number
          updated_at?: string
        }
        Relationships: []
      }
      house_members: {
        Row: {
          created_at: string
          full_name: string
          house_id: string
          id: string
          is_head: boolean | null
          member_type: string | null
          move_in_date: string | null
          status: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          house_id: string
          id?: string
          is_head?: boolean | null
          member_type?: string | null
          move_in_date?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          house_id?: string
          id?: string
          is_head?: boolean | null
          member_type?: string | null
          move_in_date?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "house_members_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      house_residents: {
        Row: {
          created_at: string
          house_id: string
          id: string
          is_owner: boolean | null
          move_in_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          house_id: string
          id?: string
          is_owner?: boolean | null
          move_in_date?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          house_id?: string
          id?: string
          is_owner?: boolean | null
          move_in_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "house_residents_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      houses: {
        Row: {
          block: string
          color: string | null
          created_at: string
          estimated_return_date: string | null
          height: number
          id: string
          is_occupied: boolean | null
          location: Json | null
          number: string
          occupancy_status: string | null
          updated_at: string
          vacancy_reason: string | null
          width: number
          x_position: number
          y_position: number
        }
        ComputedFields: never
        Insert: {
          block: string
          color?: string | null
          created_at?: string
          estimated_return_date?: string | null
          height?: number
          id?: string
          is_occupied?: boolean | null
          location?: Json | null
          number: string
          occupancy_status?: string | null
          updated_at?: string
          vacancy_reason?: string | null
          width?: number
          x_position?: number
          y_position?: number
        }
        Update: {
          block?: string
          color?: string | null
          created_at?: string
          estimated_return_date?: string | null
          height?: number
          id?: string
          is_occupied?: boolean | null
          location?: Json | null
          number?: string
          occupancy_status?: string | null
          updated_at?: string
          vacancy_reason?: string | null
          width?: number
          x_position?: number
          y_position?: number
        }
        Relationships: []
      }
      inventory_borrow_items: {
        Row: {
          borrow_id: string
          created_at: string
          id: string
          item_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          borrow_id: string
          created_at?: string
          id?: string
          item_id: string
          quantity?: number
        }
        Update: {
          borrow_id?: string
          created_at?: string
          id?: string
          item_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_borrow_items_borrow_id_fkey"
            columns: ["borrow_id"]
            isOneToOne: false
            referencedRelation: "inventory_borrows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_borrow_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_borrows: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          borrow_date: string
          created_at: string
          house_id: string | null
          id: string
          notes: string | null
          return_date: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          borrow_date?: string
          created_at?: string
          house_id?: string | null
          id?: string
          notes?: string | null
          return_date?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          borrow_date?: string
          created_at?: string
          house_id?: string | null
          id?: string
          notes?: string | null
          return_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_borrows_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          available_quantity: number
          category: string | null
          condition: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          image_url: string | null
          name: string
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_quantity?: number
          category?: string | null
          condition?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          quantity?: number
          updated_at?: string
        }
        Update: {
          available_quantity?: number
          category?: string | null
          condition?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: []
      }
      landing_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      menus: {
        Row: {
          color: string | null
          created_at: string
          icon: string
          id: string
          is_active: boolean
          name: string
          order_index: number
          show_in_admin_menu: boolean
          show_in_pengurus_menu: boolean
          show_in_quick_menu: boolean
          show_in_sidebar_admin: boolean
          show_in_sidebar_main: boolean
          show_in_sidebar_pengurus: boolean
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          icon: string
          id?: string
          is_active?: boolean
          name: string
          order_index?: number
          show_in_admin_menu?: boolean
          show_in_pengurus_menu?: boolean
          show_in_quick_menu?: boolean
          show_in_sidebar_admin?: boolean
          show_in_sidebar_main?: boolean
          show_in_sidebar_pengurus?: boolean
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon?: string
          id?: string
          is_active?: boolean
          name?: string
          order_index?: number
          show_in_admin_menu?: boolean
          show_in_pengurus_menu?: boolean
          show_in_quick_menu?: boolean
          show_in_sidebar_admin?: boolean
          show_in_sidebar_main?: boolean
          show_in_sidebar_pengurus?: boolean
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      organization_period_members: {
        Row: {
          created_at: string
          id: string
          period_id: string
          title_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          period_id: string
          title_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          period_id?: string
          title_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_period_members_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "organization_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_period_members_title_id_fkey"
            columns: ["title_id"]
            isOneToOne: false
            referencedRelation: "pengurus_titles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_period_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_periods: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string | null
          end_year: number | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          start_date: string | null
          start_year: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          end_year?: number | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          start_date?: string | null
          start_year: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          end_year?: number | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          start_date?: string | null
          start_year?: number
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          house_id: string
          id: string
          month: number
          notes: string | null
          paid_at: string | null
          proof_url: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          submitted_by: string | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          house_id: string
          id?: string
          month: number
          notes?: string | null
          paid_at?: string | null
          proof_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          submitted_by?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          year: number
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          house_id?: string
          id?: string
          month?: number
          notes?: string | null
          paid_at?: string | null
          proof_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          submitted_by?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "payments_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      pengurus_titles: {
        Row: {
          created_at: string | null
          description: string | null
          display_name: string
          has_finance_access: boolean | null
          id: string
          name: string
          order_index: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_name: string
          has_finance_access?: boolean | null
          id?: string
          name: string
          order_index?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_name?: string
          has_finance_access?: boolean | null
          id?: string
          name?: string
          order_index?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      point_redemptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          points_spent: number
          redeem_code: string | null
          reward_item_id: string
          status: string | null
          store_claimed_at: string | null
          usage_count: number | null
          usage_limit: number | null
          used_at: string | null
          used_in_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          points_spent: number
          redeem_code?: string | null
          reward_item_id: string
          status?: string | null
          store_claimed_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          used_at?: string | null
          used_in_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          points_spent?: number
          redeem_code?: string | null
          reward_item_id?: string
          status?: string | null
          store_claimed_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          used_at?: string | null
          used_in_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "point_redemptions_reward_item_id_fkey"
            columns: ["reward_item_id"]
            isOneToOne: false
            referencedRelation: "reward_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "point_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          change_count: number
          created_at: string
          id: string
          option_index: number
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_count?: number
          created_at?: string
          id?: string
          option_index: number
          poll_id: string
          user_id: string
        }
        Update: {
          change_count?: number
          created_at?: string
          id?: string
          option_index?: number
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          author_id: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          is_active: boolean | null
          max_vote_changes: number | null
          options: NonNullable<Json>
          title: string
          updated_at: string
          vote_type: Database["public"]["Enums"]["poll_vote_type"]
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_vote_changes?: number | null
          options?: NonNullable<Json>
          title: string
          updated_at?: string
          vote_type?: Database["public"]["Enums"]["poll_vote_type"]
        }
        Update: {
          author_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_vote_changes?: number | null
          options?: NonNullable<Json>
          title?: string
          updated_at?: string
          vote_type?: Database["public"]["Enums"]["poll_vote_type"]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          points: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          phone?: string | null
          points?: number | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          points?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      rab_documents: {
        Row: {
          created_at: string
          description: string | null
          id: string
          pdf_url: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          pdf_url: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          pdf_url?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      reward_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          points_cost: number
          reward_type: string | null
          stock: number | null
          updated_at: string
          usage_limit: number | null
          validity_days: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          points_cost: number
          reward_type?: string | null
          stock?: number | null
          updated_at?: string
          usage_limit?: number | null
          validity_days?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          points_cost?: number
          reward_type?: string | null
          stock?: number | null
          updated_at?: string
          usage_limit?: number | null
          validity_days?: number | null
        }
        Relationships: []
      }
      schedules: {
        Row: {
          color: string | null
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          location: string | null
          start_date: string
          start_time: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          start_date: string
          start_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          start_date?: string
          start_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      store_catalog_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_available: boolean
          name: string
          price: number | null
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          name: string
          price?: number | null
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          name?: string
          price?: number | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_catalog_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          categories: string[] | null
          created_at: string
          created_by: string
          description: string | null
          house_id: string
          id: string
          image_url: string | null
          is_open: boolean | null
          logo_url: string | null
          name: string
          order_template: string | null
          status: string
          status_changed_at: string | null
          updated_at: string
          use_external_website: boolean | null
          verified_at: string | null
          verified_by: string | null
          wa_number: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          categories?: string[] | null
          created_at?: string
          created_by: string
          description?: string | null
          house_id: string
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          logo_url?: string | null
          name: string
          order_template?: string | null
          status?: string
          status_changed_at?: string | null
          updated_at?: string
          use_external_website?: boolean | null
          verified_at?: string | null
          verified_by?: string | null
          wa_number: string
          website_url?: string | null
        }
        Update: {
          categories?: string[] | null
          created_at?: string
          created_by?: string
          description?: string | null
          house_id?: string
          id?: string
          image_url?: string | null
          is_open?: boolean | null
          logo_url?: string | null
          name?: string
          order_template?: string | null
          status?: string
          status_changed_at?: string | null
          updated_at?: string
          use_external_website?: boolean | null
          verified_at?: string | null
          verified_by?: string | null
          wa_number?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stores_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_point_history: {
        Row: {
          action_key: string
          created_at: string
          id: string
          points_awarded: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_key: string
          created_at?: string
          id?: string
          points_awarded: number
          user_id: string
        }
        Update: {
          action_key?: string
          created_at?: string
          id?: string
          points_awarded?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_point_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          title: Database["public"]["Enums"]["pengurus_title"] | null
          title_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          title?: Database["public"]["Enums"]["pengurus_title"] | null
          title_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          title?: Database["public"]["Enums"]["pengurus_title"] | null
          title_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_title_id_fkey"
            columns: ["title_id"]
            isOneToOne: false
            referencedRelation: "pengurus_titles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_organization_period: {
        Args: { _period_id: string }
        Returns: undefined
      }
      auto_update_house_status: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_change_vote: {
        Args: { _poll_id: string; _user_id: string }
        Returns: boolean
      }
      can_manage_competition: {
        Args: { _competition_id: string; _user_id: string }
        Returns: boolean
      }
      can_manage_organization: { Args: { _user_id: string }; Returns: boolean }
      generate_redeem_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_remaining_vote_changes: {
        Args: { _poll_id: string; _user_id: string }
        Returns: number
      }
      get_user_house_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_finance_access: { Args: { _user_id: string }; Returns: boolean }
      has_paid_for_event: {
        Args: { _event_id: string; _house_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      house_has_voted: {
        Args: { _house_id: string; _poll_id: string }
        Returns: boolean
      }
      is_approved_house_member: {
        Args: { _house_id: string; _user_id: string }
        Returns: boolean
      }
      is_competition_referee: {
        Args: { _competition_id: string; _user_id: string }
        Returns: boolean
      }
      is_event_author: {
        Args: { _event_id: string; _user_id: string }
        Returns: boolean
      }
      is_house_head: {
        Args: { _house_id: string; _user_id: string }
        Returns: boolean
      }
      is_house_member: {
        Args: { _house_id: string; _user_id: string }
        Returns: boolean
      }
      is_menteri_sisdigi: { Args: { _user_id: string }; Returns: boolean }
      sync_active_organization_roles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_menu_orders: { Args: { p_orders: Json }; Returns: undefined }
      validate_store_voucher: {
        Args: { p_redeem_code: string; p_store_id: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "pengurus" | "warga"
      complaint_status: "pending" | "in_progress" | "resolved"
      payment_status: "pending" | "paid" | "overdue"
      pengurus_title:
        | "ketua"
        | "wakil_ketua"
        | "sekretaris"
        | "bendahara"
        | "sie_keamanan"
        | "sie_kebersihan"
        | "sie_sosial"
        | "anggota"
      poll_vote_type: "per_account" | "per_house"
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
    Enums: {
      app_role: ["admin", "pengurus", "warga"],
      complaint_status: ["pending", "in_progress", "resolved"],
      payment_status: ["pending", "paid", "overdue"],
      pengurus_title: [
        "ketua",
        "wakil_ketua",
        "sekretaris",
        "bendahara",
        "sie_keamanan",
        "sie_kebersihan",
        "sie_sosial",
        "anggota",
      ],
      poll_vote_type: ["per_account", "per_house"],
    },
  },
} as const
