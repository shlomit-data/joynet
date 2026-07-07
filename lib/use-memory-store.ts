"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { defaultBoards, seedItems } from "@/lib/mock-data";
import type {
  Board,
  MemoryItem,
  MemorySearchFilters,
  NewMemoryInput
} from "@/lib/types";
import { filterItems } from "@/lib/memory-utils";
import {
  createCloudBoard,
  createCloudItem,
  loadCloudArchive,
  updateCloudItem
} from "@/lib/supabase/archive";
import { useSupabaseAuth } from "@/lib/supabase/use-supabase-auth";

const ITEMS_KEY = "joynet.items";
const BOARDS_KEY = "joynet.boards";

type StoreSnapshot = {
  items: MemoryItem[];
  boards: Board[];
  loading: boolean;
  error: string;
  mode: "cloud" | "local";
  addItem: (input: NewMemoryInput) => Promise<MemoryItem>;
  updateItem: (id: string, patch: Partial<MemoryItem>) => Promise<void>;
  addBoard: (name: string, description?: string) => Promise<Board>;
  searchItems: (filters: MemorySearchFilters) => MemoryItem[];
  resetDemoData: () => void;
};

export function useMemoryStore(): StoreSnapshot {
  const auth = useSupabaseAuth();
  const [items, setItems] = useState<MemoryItem[]>(seedItems);
  const [boards, setBoards] = useState<Board[]>(defaultBoards);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cloudReady = auth.enabled && Boolean(auth.user);

  useEffect(() => {
    if (auth.enabled) {
      return;
    }

    const storedItems = readStorage<MemoryItem[]>(ITEMS_KEY);
    const storedBoards = readStorage<Board[]>(BOARDS_KEY);

    if (storedItems?.length) {
      setItems(mergeSeedUpdates(storedItems));
    }

    if (storedBoards?.length) {
      setBoards(storedBoards);
    }
  }, [auth.enabled]);

  useEffect(() => {
    if (!cloudReady || !auth.user) {
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    loadCloudArchive(auth.user.id)
      .then((archive) => {
        if (!active) return;
        setItems(archive.items);
        setBoards(archive.boards);
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "טעינת הענן נכשלה.");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [auth.user, cloudReady]);

  useEffect(() => {
    if (auth.enabled) {
      return;
    }
    writeStorage(ITEMS_KEY, items);
  }, [auth.enabled, items]);

  useEffect(() => {
    if (auth.enabled) {
      return;
    }
    writeStorage(BOARDS_KEY, boards);
  }, [auth.enabled, boards]);

  const addItem = useCallback(
    async (input: NewMemoryInput) => {
      setError("");

      try {
        const item =
          cloudReady && auth.user
            ? await createCloudItem(input, auth.user.id)
            : createLocalItem(input);

        setItems((current) => [item, ...current]);
        return item;
      } catch (addError) {
        setError(addError instanceof Error ? addError.message : "שמירת הפריט נכשלה.");
        throw addError;
      }
    },
    [auth.user, cloudReady]
  );

  const updateItem = useCallback(
    async (id: string, patch: Partial<MemoryItem>) => {
      const updatedAt = new Date().toISOString();
      setError("");
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, ...patch, updated_at: updatedAt } : item
        )
      );

      try {
        if (cloudReady && auth.user) {
          await updateCloudItem(id, { ...patch, updated_at: updatedAt }, auth.user.id);
        }
      } catch (updateError) {
        setError(updateError instanceof Error ? updateError.message : "עדכון הפריט נכשל.");
        throw updateError;
      }
    },
    [auth.user, cloudReady]
  );

  const addBoard = useCallback(
    async (name: string, description = "") => {
      setError("");
      try {
        const board =
          cloudReady && auth.user
            ? await createCloudBoard(name, description, auth.user.id)
            : createLocalBoard(name, description);

        setBoards((current) => [board, ...current]);
        return board;
      } catch (boardError) {
        setError(boardError instanceof Error ? boardError.message : "יצירת הלוח נכשלה.");
        throw boardError;
      }
    },
    [auth.user, cloudReady]
  );

  const searchItems = useCallback(
    (filters: MemorySearchFilters) => filterItems(items, filters),
    [items]
  );

  const resetDemoData = useCallback(() => {
    if (auth.enabled) {
      setError("איפוס נתוני הדגמה זמין רק במצב מקומי.");
      return;
    }
    setItems(seedItems);
    setBoards(defaultBoards);
  }, [auth.enabled]);

  return useMemo(
    () => ({
      items,
      boards,
      loading: loading || auth.loading,
      error,
      mode: cloudReady ? "cloud" : "local",
      addItem,
      updateItem,
      addBoard,
      searchItems,
      resetDemoData
    }),
    [
      addBoard,
      addItem,
      auth.loading,
      boards,
      cloudReady,
      error,
      items,
      loading,
      resetDemoData,
      searchItems,
      updateItem
    ]
  );
}

function createLocalItem(input: NewMemoryInput): MemoryItem {
  const now = new Date().toISOString();

  return {
    id: createId("item"),
    title: input.title.trim() || "זיכרון חדש",
    description: input.description.trim(),
    type: input.type,
    source_url: input.source_url?.trim(),
    image_url: input.image_url,
    audio_url: input.audio_url,
    cloud_image_ref: input.cloud_image_ref,
    cloud_audio_ref: input.cloud_audio_ref,
    extracted_text: input.extracted_text,
    ai_summary: input.suggested_tags?.length
      ? `זוהו תגיות ראשוניות: ${input.suggested_tags.join(", ")}`
      : "סיכום AI יתווסף כאן בשלב הבא.",
    user_notes: input.user_notes,
    suggested_tags: input.suggested_tags ?? [],
    manual_tags: input.manual_tags ?? [],
    category: input.category,
    importance_level: input.importance_level ?? "normal",
    read_soon: input.read_soon ?? false,
    is_favorite: input.is_favorite ?? false,
    board_ids: input.board_ids ?? [],
    created_at: now,
    uploaded_at: now,
    updated_at: now
  };
}

function createLocalBoard(name: string, description = ""): Board {
  const now = new Date().toISOString();

  return {
    id: createId("board"),
    name: name.trim() || "לוח חדש",
    description: description.trim(),
    created_at: now,
    updated_at: now
  };
}

function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local mock mode should fail softly if browser storage is unavailable.
  }
}

function mergeSeedUpdates(items: MemoryItem[]) {
  const seedById = new Map(seedItems.map((item) => [item.id, item]));
  const existingIds = new Set(items.map((item) => item.id));
  const missingSeeds = seedItems.filter((item) => !existingIds.has(item.id));

  const updatedItems = items.map((item) => {
    const seed = seedById.get(item.id);
    if (!seed) {
      return item;
    }

    return {
      ...item,
      image_url: item.image_url || seed.image_url,
      audio_url: item.audio_url || seed.audio_url,
      suggested_tags: item.suggested_tags.length ? item.suggested_tags : seed.suggested_tags,
      manual_tags: item.manual_tags.length ? item.manual_tags : seed.manual_tags,
      ai_summary: item.ai_summary || seed.ai_summary
    };
  });

  return [...missingSeeds, ...updatedItems];
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
