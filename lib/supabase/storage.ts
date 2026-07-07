import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export const JOYNET_BUCKET =
  process.env.NEXT_PUBLIC_JOYNET_STORAGE_BUCKET ?? "joynet-uploads";
const STORAGE_REF_PREFIX = "storage://";

export async function uploadMemoryFile({
  file,
  path,
  bucket = JOYNET_BUCKET
}: {
  file: File | Blob;
  path: string;
  bucket?: string;
}) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false
  });

  if (error) {
    throw error;
  }

  const signedUrl = await createSignedStorageUrl(`${bucket}/${data.path}`);

  return {
    path: data.path,
    storageRef: toStorageRef(bucket, data.path),
    url: signedUrl
  };
}

export async function uploadDataUrl({
  dataUrl,
  path,
  bucket = JOYNET_BUCKET
}: {
  dataUrl: string;
  path: string;
  bucket?: string;
}) {
  const blob = dataUrlToBlob(dataUrl);
  return uploadMemoryFile({ file: blob, path, bucket });
}

export async function resolveStorageUrl(value?: string | null) {
  if (!value || !value.startsWith(STORAGE_REF_PREFIX)) {
    return value ?? "";
  }

  return createSignedStorageUrl(value.slice(STORAGE_REF_PREFIX.length));
}

export function toStorageRef(bucket: string, path: string) {
  return `${STORAGE_REF_PREFIX}${bucket}/${path}`;
}

export function parseStorageRef(value: string) {
  if (!value.startsWith(STORAGE_REF_PREFIX)) {
    return null;
  }

  const withoutPrefix = value.slice(STORAGE_REF_PREFIX.length);
  const [bucket, ...pathParts] = withoutPrefix.split("/");
  const path = pathParts.join("/");

  if (!bucket || !path) {
    return null;
  }

  return { bucket, path };
}

export function dataUrlToBlob(dataUrl: string) {
  const [metadata, base64] = dataUrl.split(",");
  const mimeType = metadata.match(/data:(.*?);base64/)?.[1] ?? "application/octet-stream";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new Blob([bytes], { type: mimeType });
}

export function extensionFromDataUrl(dataUrl: string) {
  const mimeType = dataUrl.match(/data:(.*?);base64/)?.[1] ?? "";
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "audio/webm": "webm",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/mp4": "m4a"
  };

  return extensions[mimeType] ?? "bin";
}

async function createSignedStorageUrl(storagePath: string) {
  const parsed = storagePath.includes("/")
    ? {
        bucket: storagePath.split("/")[0],
        path: storagePath.split("/").slice(1).join("/")
      }
    : null;

  if (!parsed?.bucket || !parsed.path) {
    return "";
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(parsed.bucket)
    .createSignedUrl(parsed.path, 60 * 60 * 24 * 7);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}
