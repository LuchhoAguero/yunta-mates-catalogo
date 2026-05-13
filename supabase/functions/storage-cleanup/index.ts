import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

Deno.serve(async () => {
  try {
    const { data: jobs, error: jobsError } = await adminClient
      .from("storage_cleanup_jobs")
      .select("id, bucket, image_urls, attempts")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(20);

    if (jobsError) {
      throw jobsError;
    }

    if (!jobs?.length) {
      return new Response(
        JSON.stringify({ processed: 0, message: "No pending jobs" }),
        {
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    let processed = 0;

    for (const job of jobs) {
      const nextAttempts = Number(job.attempts || 0) + 1;

      await adminClient
        .from("storage_cleanup_jobs")
        .update({ status: "processing", attempts: nextAttempts })
        .eq("id", job.id);

      const uniquePaths = [...new Set((job.image_urls || []).filter(Boolean))]
        .map((url: string) => {
          const marker = `/storage/v1/object/public/${job.bucket}/`;
          const idx = url.indexOf(marker);

          if (idx === -1) {
            return "";
          }

          return decodeURIComponent(url.slice(idx + marker.length));
        })
        .filter(Boolean);

      if (!uniquePaths.length) {
        await adminClient
          .from("storage_cleanup_jobs")
          .update({ status: "done", last_error: "No valid paths" })
          .eq("id", job.id);

        processed += 1;
        continue;
      }

      const { error: removeError } = await adminClient.storage
        .from(job.bucket)
        .remove(uniquePaths);

      if (removeError) {
        const nextStatus = nextAttempts >= 5 ? "error" : "pending";

        await adminClient
          .from("storage_cleanup_jobs")
          .update({
            status: nextStatus,
            last_error: removeError.message || "Remove failed",
          })
          .eq("id", job.id);
      } else {
        await adminClient
          .from("storage_cleanup_jobs")
          .update({ status: "done", last_error: "" })
          .eq("id", job.id);
      }

      processed += 1;
    }

    return new Response(JSON.stringify({ processed }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
