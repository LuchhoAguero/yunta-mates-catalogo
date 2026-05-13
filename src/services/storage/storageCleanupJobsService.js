import { supabaseClient } from "../supabase/supabaseClient";
import { PRODUCTS_BUCKET } from "../../config/env";

export async function enqueueStorageCleanupJob(imageUrls, reason) {
  const urls = [...new Set((imageUrls || []).filter(Boolean))];

  if (!urls.length || !supabaseClient) {
    return null;
  }

  const { data, error } = await supabaseClient
    .from("storage_cleanup_jobs")
    .insert({
      bucket: PRODUCTS_BUCKET,
      image_urls: urls,
      reason: reason || "cleanup",
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data?.id || null;
}
