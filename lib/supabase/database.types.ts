import type { ImportanceLevel, ItemType } from "@/lib/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      items: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string | null;
          type: ItemType;
          source_url: string | null;
          image_url: string | null;
          audio_url: string | null;
          extracted_text: string | null;
          ai_summary: string | null;
          user_notes: string | null;
          category: string | null;
          importance_level: ImportanceLevel;
          read_soon: boolean;
          is_favorite: boolean;
          embedding: string | null;
          created_at: string;
          uploaded_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          title: string;
          description?: string | null;
          type: ItemType;
          source_url?: string | null;
          image_url?: string | null;
          audio_url?: string | null;
          extracted_text?: string | null;
          ai_summary?: string | null;
          user_notes?: string | null;
          category?: string | null;
          importance_level?: ImportanceLevel;
          read_soon?: boolean;
          is_favorite?: boolean;
          embedding?: string | null;
          created_at?: string;
          uploaded_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["items"]["Insert"]>;
      };
      tags: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
      };
      item_tags: {
        Row: {
          item_id: string;
          tag_id: string;
          tag_kind: "suggested" | "manual";
          created_at: string;
        };
        Insert: {
          item_id: string;
          tag_id: string;
          tag_kind?: "suggested" | "manual";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["item_tags"]["Insert"]>;
      };
      boards: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["boards"]["Insert"]>;
      };
      board_items: {
        Row: {
          board_id: string;
          item_id: string;
          created_at: string;
        };
        Insert: {
          board_id: string;
          item_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["board_items"]["Insert"]>;
      };
      audio_notes: {
        Row: {
          id: string;
          item_id: string;
          audio_url: string | null;
          transcript: string | null;
          duration_seconds: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          audio_url?: string | null;
          transcript?: string | null;
          duration_seconds?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["audio_notes"]["Insert"]>;
      };
      uploads: {
        Row: {
          id: string;
          item_id: string | null;
          bucket: string;
          storage_path: string;
          public_url: string | null;
          original_filename: string | null;
          mime_type: string | null;
          size_bytes: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id?: string | null;
          bucket?: string;
          storage_path: string;
          public_url?: string | null;
          original_filename?: string | null;
          mime_type?: string | null;
          size_bytes?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["uploads"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      item_type: ItemType;
      importance_level: ImportanceLevel;
    };
  };
};
