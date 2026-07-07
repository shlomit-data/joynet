export type ItemType = "screenshot" | "image" | "link" | "note" | "audio";

export type ImportanceLevel = "low" | "normal" | "high";

export type MemoryItem = {
  id: string;
  title: string;
  description: string;
  type: ItemType;
  source_url?: string;
  image_url?: string;
  audio_url?: string;
  cloud_image_ref?: string;
  cloud_audio_ref?: string;
  extracted_text?: string;
  ai_summary?: string;
  user_notes?: string;
  suggested_tags: string[];
  manual_tags: string[];
  category?: string;
  importance_level: ImportanceLevel;
  read_soon: boolean;
  is_favorite: boolean;
  board_ids: string[];
  created_at: string;
  uploaded_at: string;
  updated_at: string;
};

export type Board = {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type Tag = {
  id: string;
  name: string;
  created_at: string;
};

export type NewMemoryInput = {
  title: string;
  description: string;
  type: ItemType;
  source_url?: string;
  image_url?: string;
  audio_url?: string;
  cloud_image_ref?: string;
  cloud_audio_ref?: string;
  extracted_text?: string;
  user_notes?: string;
  suggested_tags?: string[];
  manual_tags?: string[];
  category?: string;
  importance_level?: ImportanceLevel;
  read_soon?: boolean;
  is_favorite?: boolean;
  board_ids?: string[];
};

export type MemorySearchFilters = {
  query?: string;
  tag?: string;
  category?: string;
  importance?: ImportanceLevel | "all";
  uploadedAfter?: string;
};
