import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env';

let supabaseClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    throw new Error(
      'Thiếu cấu hình SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong biến môi trường.'
    );
  }
  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabaseClient;
}

/**
 * Uploads a Buffer to Supabase Storage and returns its public URL.
 */
export async function uploadBufferToStorage(
  buffer: Buffer,
  folder: string,
  filename: string,
  contentType: string
): Promise<string> {
  const client = getSupabaseClient();
  const bucket = env.supabaseStorageBucket;
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
  const storagePath = cleanFolder ? `${cleanFolder}/${filename}` : filename;

  const { error } = await client.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
  return data.publicUrl;
}

/**
 * Deletes an existing file from Supabase Storage given its public URL or storage path.
 */
export async function deleteFileFromStorage(
  publicUrlOrPath?: string | null
): Promise<void> {
  if (!publicUrlOrPath || !env.supabaseUrl) return;

  const bucket = env.supabaseStorageBucket;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrlOrPath.indexOf(marker);

  const storagePath =
    idx !== -1
      ? decodeURIComponent(publicUrlOrPath.slice(idx + marker.length))
      : !publicUrlOrPath.startsWith('http')
        ? publicUrlOrPath.replace(/^\/+/, '')
        : '';

  if (!storagePath) return;

  try {
    const client = getSupabaseClient();
    const { error } = await client.storage.from(bucket).remove([storagePath]);
    if (error) {
      console.warn('[Storage Cleanup] Failed to remove file:', storagePath, error.message);
    }
  } catch (err) {
    console.warn('[Storage Cleanup] Error:', err);
  }
}
