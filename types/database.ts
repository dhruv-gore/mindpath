/**
 * Supabase Database Types
 * 
 * These types match the database schema for type-safe queries
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          postcode: string | null;
          created_at: string;
          last_active_at: string;
          has_completed_onboarding: boolean;
          preferences: Json;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          postcode?: string | null;
          created_at?: string;
          last_active_at?: string;
          has_completed_onboarding?: boolean;
          preferences?: Json;
        };
        Update: {
          id?: string;
          email?: string | null;
          display_name?: string | null;
          postcode?: string | null;
          created_at?: string;
          last_active_at?: string;
          has_completed_onboarding?: boolean;
          preferences?: Json;
        };
      };
      assessments: {
        Row: {
          id: string;
          user_id: string | null;
          started_at: string;
          completed_at: string | null;
          raw_transcript: string | null; // Encrypted
          summary_text: string | null;
          severity_score: number | null;
          severity_level: string | null;
          domain_scores: Json | null;
          recommendations: Json | null;
          risk_flags: Json | null;
          answers: Json;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          started_at?: string;
          completed_at?: string | null;
          raw_transcript?: string | null;
          summary_text?: string | null;
          severity_score?: number | null;
          severity_level?: string | null;
          domain_scores?: Json | null;
          recommendations?: Json | null;
          risk_flags?: Json | null;
          answers?: Json;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          started_at?: string;
          completed_at?: string | null;
          raw_transcript?: string | null;
          summary_text?: string | null;
          severity_score?: number | null;
          severity_level?: string | null;
          domain_scores?: Json | null;
          recommendations?: Json | null;
          risk_flags?: Json | null;
          answers?: Json;
        };
      };
      safety_plans: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          updated_at: string;
          warning_signs: Json;
          coping_strategies: Json;
          reasons_to_live: Json;
          distractions: Json;
          people_to_call: Json;
          professionals: Json;
          safe_environment: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          updated_at?: string;
          warning_signs?: Json;
          coping_strategies?: Json;
          reasons_to_live?: Json;
          distractions?: Json;
          people_to_call?: Json;
          professionals?: Json;
          safe_environment?: Json;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          updated_at?: string;
          warning_signs?: Json;
          coping_strategies?: Json;
          reasons_to_live?: Json;
          distractions?: Json;
          people_to_call?: Json;
          professionals?: Json;
          safe_environment?: Json;
        };
      };
      resources: {
        Row: {
          id: string;
          name: string;
          type: string;
          address: string | null;
          phone: string | null;
          website: string | null;
          latitude: number | null;
          longitude: number | null;
          bulk_billing: boolean;
          telehealth: boolean;
          postcode: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: string;
          address?: string | null;
          phone?: string | null;
          website?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          bulk_billing?: boolean;
          telehealth?: boolean;
          postcode?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: string;
          address?: string | null;
          phone?: string | null;
          website?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          bulk_billing?: boolean;
          telehealth?: boolean;
          postcode?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      analytics_events: {
        Row: {
          id: string;
          event_type: string;
          event_data: Json | null;
          user_id: string | null;
          session_id: string | null;
          created_at: string;
          postcode: string | null;
        };
        Insert: {
          id?: string;
          event_type: string;
          event_data?: Json | null;
          user_id?: string | null;
          session_id?: string | null;
          created_at?: string;
          postcode?: string | null;
        };
        Update: {
          id?: string;
          event_type?: string;
          event_data?: Json | null;
          user_id?: string | null;
          session_id?: string | null;
          created_at?: string;
          postcode?: string | null;
        };
      };
    };
    Views: {
      severity_distribution: {
        Row: {
          severity_level: string | null;
          count: number | null;
          percentage: number | null;
        };
      };
      hourly_usage: {
        Row: {
          hour: number | null;
          assessment_count: number | null;
        };
      };
    };
    Functions: {
      get_anonymous_stats: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
  };
}

// Helper types for easier use
export type User = Database['public']['Tables']['users']['Row'];
export type Assessment = Database['public']['Tables']['assessments']['Row'];
export type SafetyPlanDB = Database['public']['Tables']['safety_plans']['Row'];
export type Resource = Database['public']['Tables']['resources']['Row'];
export type AnalyticsEvent = Database['public']['Tables']['analytics_events']['Row'];

