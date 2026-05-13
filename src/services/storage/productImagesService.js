import { supabaseClient } from "../supabase/supabaseClient";
import { PRODUCTS_BUCKET, assertSupabaseConfigured } from "../../config/env";

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

function extractStoragePathFromPublicUrl(publicUrl) {
  if (!publicUrl) {
    return "";
  }

  try {
    const parsedUrl = new URL(publicUrl);
    const marker = `/storage/v1/object/public/${PRODUCTS_BUCKET}/`;
    const markerIndex = parsedUrl.pathname.indexOf(marker);

    if (markerIndex === -1) {
      return "";
    }

    const encodedPath = parsedUrl.pathname.slice(markerIndex + marker.length);
    return decodeURIComponent(encodedPath || "");
  } catch {
    return "";
  }
}

function getFileExtension(file) {
  const fileName = file.name || "";
  const parts = fileName.split(".");
  const extension = parts.length > 1 ? parts.pop() : "webp";
  return String(extension || "webp").toLowerCase();
}

export function validateProductImageFile(file) {
  if (!file) {
    return "No se encontro archivo de imagen.";
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Formato no permitido. Usa JPG, PNG, WEBP o AVIF.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "La imagen supera 2MB.";
  }

  return "";
}

export function validateProductImageFiles(files) {
  const fileList = Array.from(files || []);

  if (!fileList.length) {
    return "";
  }

  for (const file of fileList) {
    const fileError = validateProductImageFile(file);

    if (fileError) {
      return fileError;
    }
  }

  return "";
}

export async function uploadProductImageFile(file, options = {}) {
  const validationError = validateProductImageFile(file);

  if (validationError) {
    throw new Error(validationError);
  }

  if (!supabaseClient) {
    assertSupabaseConfigured("subir imagenes");
  }

  const productId = options.productId || "new";
  const extension = getFileExtension(file);
  const filePath = `products/${productId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabaseClient.storage
    .from(PRODUCTS_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    const rawMessage = String(uploadError.message || "");

    if (rawMessage.toLowerCase().includes("bucket not found")) {
      throw new Error(
        `No existe el bucket '${PRODUCTS_BUCKET}' en Supabase Storage.`,
      );
    }

    throw uploadError;
  }

  const {
    data: { publicUrl },
  } = supabaseClient.storage.from(PRODUCTS_BUCKET).getPublicUrl(filePath);

  return {
    publicUrl,
    filePath,
  };
}

export async function uploadProductImageFiles(files, options = {}) {
  const fileList = Array.from(files || []);
  const uploadedItems = [];

  for (const file of fileList) {
    const uploaded = await uploadProductImageFile(file, options);
    uploadedItems.push(uploaded);
  }

  return uploadedItems;
}

export async function deleteProductImagesByUrls(imageUrls) {
  const urls = [...new Set((imageUrls || []).filter(Boolean))];

  if (!urls.length || !supabaseClient) {
    return [];
  }

  const paths = urls
    .map((url) => extractStoragePathFromPublicUrl(url))
    .filter(Boolean);

  if (!paths.length) {
    return [];
  }

  const { error } = await supabaseClient.storage
    .from(PRODUCTS_BUCKET)
    .remove(paths);

  if (error) {
    throw error;
  }

  return paths;
}
