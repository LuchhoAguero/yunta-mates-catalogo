const readEnv = (key, fallback = "") => String(import.meta.env[key] || fallback).trim();

export const APP_ENV = import.meta.env.MODE || "development";
export const IS_PRODUCTION = import.meta.env.PROD;

export const SUPABASE_URL = readEnv("VITE_SUPABASE_URL");
export const SUPABASE_ANON_KEY = readEnv("VITE_SUPABASE_ANON_KEY");
export const PRODUCTS_BUCKET = readEnv(
  "VITE_SUPABASE_PRODUCTS_BUCKET",
  "product-images",
);
export const WHATSAPP_NUMBER =
  readEnv("VITE_WHATSAPP_NUMBER") || readEnv("VITE_WHATSAPP_PHONE");
export const WHATSAPP_DEFAULT_MESSAGE = readEnv(
  "VITE_WHATSAPP_DEFAULT_MESSAGE",
  "Hola! Vi el catalogo de Yunta Mates y quiero hacer una consulta.",
);
export const USE_MOCK_DATA = readEnv("VITE_USE_MOCK_DATA").toLowerCase() === "true";

export const HAS_SUPABASE_CONFIG = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function assertSupabaseConfigured(context = "esta operacion") {
  if (HAS_SUPABASE_CONFIG) {
    return;
  }

  throw new Error(
    `Supabase no esta configurado para ${context}. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY, o usa VITE_USE_MOCK_DATA=true solo en desarrollo.`,
  );
}
