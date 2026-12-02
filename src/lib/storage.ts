import fs from "node:fs";
import path from "node:path";

export type MediaStorageMode = "supabase" | "vercel-blob" | "local";

export function getMediaStorageMode(): MediaStorageMode {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase";
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return "vercel-blob";
  }
  return "local";
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "remy-media";
  return { url, serviceKey, bucket };
}

async function ensureSupabaseBucket(
  url: string,
  serviceKey: string,
  bucket: string
): Promise<void> {
  const checkRes = await fetch(`${url}/storage/v1/bucket/${bucket}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
    },
  });
  if (checkRes.ok) return;

  await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
    }),
  });
}

export async function saveUploadedImage(params: {
  filename: string;
  contentType: string;
  buffer: Buffer;
}): Promise<{ url: string; storage: MediaStorageMode }> {
  const mode = getMediaStorageMode();

  if (mode === "supabase") {
    const { url, serviceKey, bucket } = getSupabaseConfig();
    await ensureSupabaseBucket(url, serviceKey, bucket);

    const objectPath = `catalog/${params.filename}`;
    const uploadRes = await fetch(
      `${url}/storage/v1/object/${bucket}/${objectPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": params.contentType,
          "x-upsert": "true",
        },
        body: new Uint8Array(params.buffer),
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      throw new Error(`Supabase Storage upload failed: ${errText}`);
    }

    return {
      url: `${url}/storage/v1/object/public/${bucket}/${objectPath}`,
      storage: "supabase",
    };
  }

  if (mode === "vercel-blob") {
    const token = process.env.BLOB_READ_WRITE_TOKEN!;
    const putRes = await fetch(
      `https://blob.vercel-storage.com/catalog/${encodeURIComponent(params.filename)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "content-type": params.contentType,
          "x-add-random-suffix": "0",
        },
        body: new Uint8Array(params.buffer),
      }
    );

    if (!putRes.ok) {
      const errText = await putRes.text();
      throw new Error(`Vercel Blob upload failed: ${errText}`);
    }

    const data = (await putRes.json()) as { url?: string };
    if (!data.url) {
      throw new Error("Vercel Blob upload did not return a URL.");
    }
    return { url: data.url, storage: "vercel-blob" };
  }

  // On serverless hosts (Vercel/Netlify), local disk uploads are ephemeral and lost on cold start.
  if (process.env.VERCEL || process.env.NETLIFY) {
    throw new Error(
      "Cloud image storage is not configured yet. Add SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (or BLOB_READ_WRITE_TOKEN) in environment variables so uploaded photos are saved permanently."
    );
  }

  const uploadDir = path.join(process.cwd(), "data", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadDir, params.filename), params.buffer);
  return {
    url: `/api/media/${params.filename}`,
    storage: "local",
  };
}
