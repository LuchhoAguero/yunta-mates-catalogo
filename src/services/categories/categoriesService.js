import { supabaseClient } from "../supabase/supabaseClient";

function normalizeCategoryName(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function mapCategoryError(error) {
  const rawMessage = String(error?.message || "").toLowerCase();

  if (
    rawMessage.includes("product_categories") &&
    rawMessage.includes("does not exist")
  ) {
    return "Falta crear la tabla product_categories en Supabase.";
  }

  return error?.message || "No fue posible gestionar categorias.";
}

export async function getProductCategories() {
  if (!supabaseClient) {
    return [];
  }

  const { data, error } = await supabaseClient
    .from("product_categories")
    .select("name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(mapCategoryError(error));
  }

  return [
    ...new Set(
      (data || [])
        .map((item) => normalizeCategoryName(item.name))
        .filter(Boolean),
    ),
  ];
}

export async function createProductCategory(name) {
  const normalizedName = normalizeCategoryName(name);

  if (!normalizedName) {
    throw new Error("La categoria no puede estar vacia.");
  }

  if (!supabaseClient) {
    throw new Error("Supabase no esta configurado para categorias.");
  }

  const { data, error } = await supabaseClient
    .from("product_categories")
    .insert({ name: normalizedName })
    .select("name")
    .single();

  if (error) {
    if (error.code === "23505") {
      return normalizedName;
    }

    throw new Error(mapCategoryError(error));
  }

  return normalizeCategoryName(data?.name || normalizedName);
}
