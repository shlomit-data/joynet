import { defaultBoards } from "@/lib/mock-data";
import type { Board, MemoryItem, NewMemoryInput } from "@/lib/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import {
  extensionFromDataUrl,
  resolveStorageUrl,
  uploadDataUrl
} from "@/lib/supabase/storage";

type ItemRow = Database["public"]["Tables"]["items"]["Row"];
type BoardRow = Database["public"]["Tables"]["boards"]["Row"];
type TagRow = Database["public"]["Tables"]["tags"]["Row"];
type ItemTagRow = Database["public"]["Tables"]["item_tags"]["Row"];
type BoardItemRow = Database["public"]["Tables"]["board_items"]["Row"];
type ItemTagInsert = {
  item_id: string;
  tag_id: string;
  tag_kind: "suggested" | "manual";
};

export type CloudArchive = {
  items: MemoryItem[];
  boards: Board[];
};

export async function loadCloudArchive(userId: string): Promise<CloudArchive> {
  const supabase = getSupabaseBrowserClient();
  await ensureDefaultBoards(userId);

  const [itemsResult, boardsResult, tagsResult, itemTagsResult, boardItemsResult] =
    await Promise.all([
      supabase.from("items").select("*").order("uploaded_at", { ascending: false }),
      supabase.from("boards").select("*").order("created_at", { ascending: true }),
      supabase.from("tags").select("*"),
      supabase.from("item_tags").select("*"),
      supabase.from("board_items").select("*")
    ]);

  if (itemsResult.error) throw itemsResult.error;
  if (boardsResult.error) throw boardsResult.error;
  if (tagsResult.error) throw tagsResult.error;
  if (itemTagsResult.error) throw itemTagsResult.error;
  if (boardItemsResult.error) throw boardItemsResult.error;

  const itemRows = (itemsResult.data ?? []) as ItemRow[];
  const boardRows = (boardsResult.data ?? []) as BoardRow[];
  const tagRows = (tagsResult.data ?? []) as TagRow[];
  const itemTagRows = (itemTagsResult.data ?? []) as ItemTagRow[];
  const boardItemRows = (boardItemsResult.data ?? []) as BoardItemRow[];

  const tagById = new Map(tagRows.map((tag) => [tag.id, tag]));
  const tagsByItem = groupTagsByItem(itemTagRows, tagById);
  const boardIdsByItem = groupBoardIdsByItem(boardItemRows);

  const items = await Promise.all(
    itemRows.map((row) =>
      itemRowToMemoryItem(row, tagsByItem.get(row.id), boardIdsByItem.get(row.id))
    )
  );

  return {
    items,
    boards: boardRows.map(boardRowToBoard)
  };
}

export async function createCloudItem(
  input: NewMemoryInput,
  userId: string
): Promise<MemoryItem> {
  const supabase = getSupabaseBrowserClient();
  const id = createUuid();
  const now = new Date().toISOString();
  const title = input.title.trim() || "זיכרון חדש";
  const upload = await prepareMediaForCloud({
    id,
    userId,
    imageUrl: input.image_url,
    audioUrl: input.audio_url
  });

  const insertRow: Database["public"]["Tables"]["items"]["Insert"] = {
    id,
    owner_id: userId,
    title,
    description: input.description?.trim() || null,
    type: input.type,
    source_url: input.source_url?.trim() || null,
    image_url: upload.imageRef ?? input.cloud_image_ref ?? input.image_url ?? null,
    audio_url: upload.audioRef ?? input.cloud_audio_ref ?? input.audio_url ?? null,
    extracted_text: input.extracted_text || null,
    ai_summary: input.suggested_tags?.length
      ? `זוהו תגיות ראשוניות: ${input.suggested_tags.join(", ")}`
      : "סיכום AI יתווסף כאן בשלב הבא.",
    user_notes: input.user_notes || null,
    category: input.category || null,
    importance_level: input.importance_level ?? "normal",
    read_soon: input.read_soon ?? false,
    is_favorite: input.is_favorite ?? false,
    created_at: now,
    uploaded_at: now,
    updated_at: now
  };

  const { data, error } = await supabase.from("items").insert(insertRow).select().single();
  if (error) throw error;

  await Promise.all([
    saveItemTags({
      itemId: id,
      userId,
      suggestedTags: input.suggested_tags ?? [],
      manualTags: input.manual_tags ?? []
    }),
    saveBoardItems(id, input.board_ids ?? [])
  ]);

  return itemRowToMemoryItem(data, {
    suggested: input.suggested_tags ?? [],
    manual: input.manual_tags ?? []
  }, input.board_ids ?? [], {
    imageUrl: upload.imageUrl,
    audioUrl: upload.audioUrl
  });
}

export async function updateCloudItem(
  id: string,
  patch: Partial<MemoryItem>,
  userId: string
) {
  if (!isUuid(id)) {
    return;
  }

  const supabase = getSupabaseBrowserClient();
  const upload = await prepareMediaForCloud({
    id,
    userId,
    imageUrl: patch.image_url,
    audioUrl: patch.audio_url
  });

  const updateRow: Database["public"]["Tables"]["items"]["Update"] = {
    title: patch.title,
    description: patch.description ?? null,
    source_url: patch.source_url ?? null,
    image_url: upload.imageRef ?? patch.cloud_image_ref ?? patch.image_url ?? null,
    audio_url: upload.audioRef ?? patch.cloud_audio_ref ?? patch.audio_url ?? null,
    extracted_text: patch.extracted_text ?? null,
    ai_summary: patch.ai_summary ?? null,
    user_notes: patch.user_notes ?? null,
    category: patch.category ?? null,
    importance_level: patch.importance_level,
    read_soon: patch.read_soon,
    is_favorite: patch.is_favorite
  };

  const { error } = await supabase.from("items").update(updateRow).eq("id", id);
  if (error) throw error;

  if (patch.suggested_tags || patch.manual_tags) {
    await saveItemTags({
      itemId: id,
      userId,
      suggestedTags: patch.suggested_tags ?? [],
      manualTags: patch.manual_tags ?? []
    });
  }

  if (patch.board_ids) {
    await saveBoardItems(id, patch.board_ids);
  }
}

export async function createCloudBoard(
  name: string,
  description: string,
  userId: string
): Promise<Board> {
  const supabase = getSupabaseBrowserClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("boards")
    .insert({
      owner_id: userId,
      name: name.trim() || "לוח חדש",
      description: description.trim() || null,
      created_at: now,
      updated_at: now
    })
    .select()
    .single();

  if (error) throw error;
  return boardRowToBoard(data);
}

function groupTagsByItem(itemTags: ItemTagRow[], tagById: Map<string, TagRow>) {
  const groups = new Map<string, { suggested: string[]; manual: string[] }>();

  for (const itemTag of itemTags) {
    const tag = tagById.get(itemTag.tag_id);
    if (!tag) continue;
    const group = groups.get(itemTag.item_id) ?? { suggested: [], manual: [] };
    if (itemTag.tag_kind === "suggested") {
      group.suggested.push(tag.name);
    } else {
      group.manual.push(tag.name);
    }
    groups.set(itemTag.item_id, group);
  }

  return groups;
}

function groupBoardIdsByItem(boardItems: BoardItemRow[]) {
  const groups = new Map<string, string[]>();

  for (const boardItem of boardItems) {
    const current = groups.get(boardItem.item_id) ?? [];
    current.push(boardItem.board_id);
    groups.set(boardItem.item_id, current);
  }

  return groups;
}

async function itemRowToMemoryItem(
  row: ItemRow,
  tags: { suggested: string[]; manual: string[] } = { suggested: [], manual: [] },
  boardIds: string[] = [],
  displayUrls?: { imageUrl?: string; audioUrl?: string }
): Promise<MemoryItem> {
  const imageUrl = displayUrls?.imageUrl ?? (await resolveStorageUrl(row.image_url));
  const audioUrl = displayUrls?.audioUrl ?? (await resolveStorageUrl(row.audio_url));

  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    type: row.type,
    source_url: row.source_url ?? "",
    image_url: imageUrl,
    audio_url: audioUrl,
    cloud_image_ref: row.image_url ?? "",
    cloud_audio_ref: row.audio_url ?? "",
    extracted_text: row.extracted_text ?? "",
    ai_summary: row.ai_summary ?? "",
    user_notes: row.user_notes ?? "",
    suggested_tags: tags.suggested,
    manual_tags: tags.manual,
    category: row.category ?? "",
    importance_level: row.importance_level,
    read_soon: row.read_soon,
    is_favorite: row.is_favorite,
    board_ids: boardIds,
    created_at: row.created_at,
    uploaded_at: row.uploaded_at,
    updated_at: row.updated_at
  };
}

function boardRowToBoard(row: BoardRow): Board {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

async function prepareMediaForCloud({
  id,
  userId,
  imageUrl,
  audioUrl
}: {
  id: string;
  userId: string;
  imageUrl?: string;
  audioUrl?: string;
}) {
  const imageUpload = imageUrl?.startsWith("data:")
    ? await uploadDataUrl({
        dataUrl: imageUrl,
        path: `${userId}/images/${id}.${extensionFromDataUrl(imageUrl)}`
      })
    : null;
  const audioUpload = audioUrl?.startsWith("data:")
    ? await uploadDataUrl({
        dataUrl: audioUrl,
        path: `${userId}/audio/${id}.${extensionFromDataUrl(audioUrl)}`
      })
    : null;

  return {
    imageRef: imageUpload?.storageRef,
    imageUrl: imageUpload?.url,
    audioRef: audioUpload?.storageRef,
    audioUrl: audioUpload?.url
  };
}

async function saveItemTags({
  itemId,
  userId,
  suggestedTags,
  manualTags
}: {
  itemId: string;
  userId: string;
  suggestedTags: string[];
  manualTags: string[];
}) {
  const supabase = getSupabaseBrowserClient();
  const tagEntries = [
    ...suggestedTags.map((name) => ({ name, tag_kind: "suggested" as const })),
    ...manualTags.map((name) => ({ name, tag_kind: "manual" as const }))
  ].filter((tag) => tag.name.trim());

  const uniqueNames = Array.from(new Set(tagEntries.map((tag) => tag.name.trim())));
  await supabase.from("item_tags").delete().eq("item_id", itemId);

  if (!uniqueNames.length) {
    return;
  }

  const { data: tags, error } = await supabase
    .from("tags")
    .upsert(
      uniqueNames.map((name) => ({ owner_id: userId, name })),
      { onConflict: "owner_id,name" }
    )
    .select();

  if (error) throw error;

  const tagByName = new Map((tags ?? []).map((tag) => [tag.name, tag.id]));
  const itemTagRows: ItemTagInsert[] = tagEntries
    .map((tag) => {
      const tagId = tagByName.get(tag.name.trim());
      return tagId
        ? {
            item_id: itemId,
            tag_id: tagId,
            tag_kind: tag.tag_kind
          }
        : null;
    })
    .filter((row): row is ItemTagInsert => Boolean(row));

  if (itemTagRows.length) {
    const { error: itemTagsError } = await supabase.from("item_tags").insert(itemTagRows);
    if (itemTagsError) throw itemTagsError;
  }
}

async function saveBoardItems(itemId: string, boardIds: string[]) {
  const supabase = getSupabaseBrowserClient();
  const cloudBoardIds = boardIds.filter(isUuid);
  await supabase.from("board_items").delete().eq("item_id", itemId);

  if (!cloudBoardIds.length) {
    return;
  }

  const { error } = await supabase.from("board_items").insert(
    cloudBoardIds.map((boardId) => ({
      board_id: boardId,
      item_id: itemId
    }))
  );

  if (error) throw error;
}

async function ensureDefaultBoards(userId: string) {
  const supabase = getSupabaseBrowserClient();
  const { count, error: countError } = await supabase
    .from("boards")
    .select("id", { count: "exact", head: true });

  if (countError) throw countError;
  if ((count ?? 0) > 0) {
    return;
  }

  const { error } = await supabase.from("boards").insert(
    defaultBoards.map((board) => ({
      owner_id: userId,
      name: board.name,
      description: board.description
    }))
  );

  if (error) throw error;
}

function createUuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (character) =>
    (
      Number(character) ^
      (Math.random() * 16) >>
        (Number(character) / 4)
    ).toString(16)
  );
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
