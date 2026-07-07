import { isSupabaseConfigured } from "@/lib/supabase/client";

export const isSupabaseEnabled =
  process.env.NEXT_PUBLIC_ENABLE_SUPABASE === "true" && isSupabaseConfigured;

export const allowedEmail = process.env.NEXT_PUBLIC_ALLOWED_EMAIL?.trim().toLowerCase();
