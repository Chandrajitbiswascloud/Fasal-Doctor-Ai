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
      profiles: {
        Row: {
          id: string;
          full_name: string;
          phone_number: string | null;
          state: string;
          district: string | null;
          block: string | null;
          farm_size: string | null;
          language_preference: "bn" | "hi" | "en";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          phone_number?: string | null;
          state?: string;
          district?: string | null;
          block?: string | null;
          farm_size?: string | null;
          language_preference?: "bn" | "hi" | "en";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          phone_number?: string | null;
          state?: string;
          district?: string | null;
          block?: string | null;
          farm_size?: string | null;
          language_preference?: "bn" | "hi" | "en";
          updated_at?: string;
        };
      };
      crops: {
        Row: {
          id: string;
          name_bn: string;
          name_hi: string;
          name_en: string;
          scientific_name: string | null;
          season: string | null;
          category: string | null;
          icon_name: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name_bn: string;
          name_hi: string;
          name_en: string;
          scientific_name?: string | null;
          season?: string | null;
          category?: string | null;
          icon_name?: string | null;
          created_at?: string;
        };
        Update: {
          name_bn?: string;
          name_hi?: string;
          name_en?: string;
          scientific_name?: string | null;
          season?: string | null;
          category?: string | null;
          icon_name?: string | null;
        };
      };
      diagnoses: {
        Row: {
          id: string;
          user_id: string | null;
          guest_session_id: string | null;
          crop_name: string;
          crop_scientific_name: string | null;
          disease_name: string;
          pathogen_type: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
          severity: "low" | "moderate" | "high" | "critical";
          confidence: number;
          image_url: string | null;
          symptoms: string[] | null;
          causes: string[] | null;
          organic_treatments: Json | null;
          chemical_treatments: Json | null;
          preventive_measures: string[] | null;
          spray_advisory: Json | null;
          disclaimer: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          guest_session_id?: string | null;
          crop_name: string;
          crop_scientific_name?: string | null;
          disease_name: string;
          pathogen_type: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
          severity: "low" | "moderate" | "high" | "critical";
          confidence: number;
          image_url?: string | null;
          symptoms?: string[] | null;
          causes?: string[] | null;
          organic_treatments?: Json | null;
          chemical_treatments?: Json | null;
          preventive_measures?: string[] | null;
          spray_advisory?: Json | null;
          disclaimer?: string | null;
          created_at?: string;
        };
        Update: {
          crop_name?: string;
          crop_scientific_name?: string | null;
          disease_name?: string;
          pathogen_type?: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
          severity?: "low" | "moderate" | "high" | "critical";
          confidence?: number;
          image_url?: string | null;
          symptoms?: string[] | null;
          causes?: string[] | null;
          organic_treatments?: Json | null;
          chemical_treatments?: Json | null;
          preventive_measures?: string[] | null;
          spray_advisory?: Json | null;
          disclaimer?: string | null;
        };
      };
      diagnosis_feedback: {
        Row: {
          id: string;
          diagnosis_id: string;
          user_id: string | null;
          is_accurate: boolean;
          farmer_notes: string | null;
          treatment_applied: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          diagnosis_id: string;
          user_id?: string | null;
          is_accurate: boolean;
          farmer_notes?: string | null;
          treatment_applied?: string | null;
          created_at?: string;
        };
        Update: {
          is_accurate?: boolean;
          farmer_notes?: string | null;
          treatment_applied?: string | null;
        };
      };
      market_cache: {
        Row: {
          id: string;
          state: string;
          district: string;
          market: string;
          commodity: string;
          variety: string;
          grade: string;
          arrival_date: string;
          min_price: number;
          max_price: number;
          modal_price: number;
          is_live: boolean;
          source: string;
          last_fetched_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          state?: string;
          district: string;
          market: string;
          commodity: string;
          variety?: string;
          grade?: string;
          arrival_date: string;
          min_price: number;
          max_price: number;
          modal_price: number;
          is_live?: boolean;
          source?: string;
          last_fetched_at?: string;
          created_at?: string;
        };
        Update: {
          state?: string;
          district?: string;
          market?: string;
          commodity?: string;
          variety?: string;
          grade?: string;
          arrival_date?: string;
          min_price?: number;
          max_price?: number;
          modal_price?: number;
          is_live?: boolean;
          source?: string;
          last_fetched_at?: string;
        };
      };
      market_search_history: {
        Row: {
          id: string;
          user_id: string;
          search_query: string | null;
          district_filter: string | null;
          commodity_filter: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          search_query?: string | null;
          district_filter?: string | null;
          commodity_filter?: string | null;
          created_at?: string;
        };
        Update: {
          search_query?: string | null;
          district_filter?: string | null;
          commodity_filter?: string | null;
        };
      };
      assistant_conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          language: "bn" | "hi" | "en";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          language?: "bn" | "hi" | "en";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          language?: "bn" | "hi" | "en";
          updated_at?: string;
        };
      };
      assistant_messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender: "user" | "assistant";
          message_text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender: "user" | "assistant";
          message_text: string;
          created_at?: string;
        };
        Update: {
          sender?: "user" | "assistant";
          message_text?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
