import { supabaseClient } from "../supabase/supabaseClient";
import { USE_MOCK_DATA, assertSupabaseConfigured } from "../../config/env";

const MOCK_PRODUCTS = [
  {
    id: "1",
    name: "Mate Imperial Premium",
    category: "mates",
    description: "Calabaza premium con virola de alpaca.",
    price: 42000,
    stock: 6,
    imageUrl: "",
    imageUrls: [],
    discountPercentage: 0,
  },
  {
    id: "2",
    name: "Bombilla Pico de Loro",
    category: "bombillas",
    description: "Acero inoxidable con filtro desmontable.",
    price: 12000,
    stock: 18,
    imageUrl: "",
    imageUrls: [],
    discountPercentage: 0,
  },
  {
    id: "3",
    name: "Termo 1L Acero",
    category: "termos",
    description: "Mantiene temperatura por hasta 24 horas.",
    price: 65000,
    stock: 4,
    imageUrl: "",
    imageUrls: [],
    discountPercentage: 10,
  },
];

let mockProducts = [...MOCK_PRODUCTS];

const PRODUCT_SELECT_WITH_GALLERY =
  "id, name, category, description, price, stock, image_url, image_urls";
const PRODUCT_SELECT_WITH_GALLERY_AND_DISCOUNT =
  "id, name, category, description, price, stock, image_url, image_urls, discount_percentage";
const PRODUCT_SELECT_LEGACY =
  "id, name, category, description, price, stock, image_url";

function uniqueUrls(urls) {
  return [...new Set((urls || []).filter(Boolean))];
}

function clampDiscountPercentage(value) {
  const numericValue = Number(value || 0);
  return Math.min(Math.max(numericValue, 0), 90);
}

function isMissingColumnError(error, columnName) {
  const message = String(error?.message || "").toLowerCase();
  return (
    message.includes(String(columnName || "").toLowerCase()) &&
    message.includes("column")
  );
}

function parseProductId(productId) {
  const numericId = Number(productId);
  return Number.isNaN(numericId) ? productId : numericId;
}

function mapProductToSupabasePayload(product) {
  const imageUrls = uniqueUrls([
    product.imageUrl,
    ...(Array.isArray(product.imageUrls) ? product.imageUrls : []),
  ]);

  return {
    name: product.name,
    category: product.category,
    description: product.description || "",
    price: Number(product.price || 0),
    stock: Number(product.stock || 0),
    image_url: imageUrls[0] || "",
    image_urls: imageUrls,
    discount_percentage: clampDiscountPercentage(product.discountPercentage),
  };
}

function mapUpdatesToSupabasePayload(updates) {
  const payload = {};

  if (updates.name !== undefined) {
    payload.name = updates.name;
  }

  if (updates.category !== undefined) {
    payload.category = updates.category;
  }

  if (updates.description !== undefined) {
    payload.description = updates.description;
  }

  if (updates.price !== undefined) {
    payload.price = Number(updates.price || 0);
  }

  if (updates.stock !== undefined) {
    payload.stock = Number(updates.stock || 0);
  }

  if (updates.imageUrl !== undefined) {
    payload.image_url = updates.imageUrl;
  }

  if (updates.imageUrls !== undefined) {
    payload.image_urls = uniqueUrls(updates.imageUrls);
  }

  if (updates.discountPercentage !== undefined) {
    payload.discount_percentage = clampDiscountPercentage(
      updates.discountPercentage,
    );
  }

  return payload;
}

function mapSupabaseProduct(product) {
  const gallery = Array.isArray(product.image_urls) ? product.image_urls : [];
  const imageUrls = uniqueUrls([product.image_url, ...gallery]);

  return {
    id: String(product.id),
    name: product.name,
    category: product.category,
    description: product.description || "",
    price: Number(product.price || 0),
    stock: Number(product.stock || 0),
    imageUrl: imageUrls[0] || "",
    imageUrls,
    discountPercentage: clampDiscountPercentage(product.discount_percentage),
  };
}

export async function getCatalogProducts() {
  if (!supabaseClient) {
    if (!USE_MOCK_DATA) {
      assertSupabaseConfigured("cargar productos");
    }

    return mockProducts;
  }

  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select(PRODUCT_SELECT_WITH_GALLERY_AND_DISCOUNT)
      .order("created_at", { ascending: false });

    if (error && isMissingColumnError(error, "discount_percentage")) {
      const { data: legacyData, error: legacyError } = await supabaseClient
        .from("products")
        .select(PRODUCT_SELECT_WITH_GALLERY)
        .order("created_at", { ascending: false });

      if (legacyError && isMissingColumnError(legacyError, "image_urls")) {
        const legacyWithoutGallery = await supabaseClient
          .from("products")
          .select(PRODUCT_SELECT_LEGACY)
          .order("created_at", { ascending: false });

        if (legacyWithoutGallery.error) {
          throw legacyWithoutGallery.error;
        }

        return (legacyWithoutGallery.data || []).map(mapSupabaseProduct);
      }

      if (legacyError) {
        throw legacyError;
      }

      return (legacyData || []).map(mapSupabaseProduct);
    }

    if (error && isMissingColumnError(error, "image_urls")) {
      const { data: legacyData, error: legacyError } = await supabaseClient
        .from("products")
        .select(PRODUCT_SELECT_LEGACY)
        .order("created_at", { ascending: false });

      if (legacyError) {
        throw legacyError;
      }

      return (legacyData || []).map(mapSupabaseProduct);
    }

    if (error) {
      throw error;
    }

    return (data || []).map(mapSupabaseProduct);
  } catch (serviceError) {
    if (USE_MOCK_DATA) {
      console.warn("Fallback a datos mock por error en Supabase", serviceError);
      return mockProducts;
    }

    throw serviceError;
  }
}

export async function createCatalogProduct(productData) {
  if (!supabaseClient) {
    if (!USE_MOCK_DATA) {
      assertSupabaseConfigured("crear productos");
    }

    const imageUrls = uniqueUrls([
      productData.imageUrl,
      ...(Array.isArray(productData.imageUrls) ? productData.imageUrls : []),
    ]);

    const created = {
      id: crypto.randomUUID(),
      name: productData.name,
      category: productData.category,
      description: productData.description || "",
      price: Number(productData.price || 0),
      stock: Number(productData.stock || 0),
      imageUrl: imageUrls[0] || "",
      imageUrls,
      discountPercentage: clampDiscountPercentage(
        productData.discountPercentage,
      ),
    };

    mockProducts = [created, ...mockProducts];
    return created;
  }

  let { data, error } = await supabaseClient
    .from("products")
    .insert(mapProductToSupabasePayload(productData))
    .select(PRODUCT_SELECT_WITH_GALLERY_AND_DISCOUNT)
    .single();

  if (error && isMissingColumnError(error, "discount_percentage")) {
    const legacyPayload = mapProductToSupabasePayload(productData);
    delete legacyPayload.discount_percentage;

    const responseWithoutDiscount = await supabaseClient
      .from("products")
      .insert(legacyPayload)
      .select(PRODUCT_SELECT_WITH_GALLERY)
      .single();

    data = responseWithoutDiscount.data;
    error = responseWithoutDiscount.error;

    if (error && isMissingColumnError(error, "image_urls")) {
      delete legacyPayload.image_urls;

      const legacyResponse = await supabaseClient
        .from("products")
        .insert(legacyPayload)
        .select(PRODUCT_SELECT_LEGACY)
        .single();

      data = legacyResponse.data;
      error = legacyResponse.error;
    }
  } else if (error && isMissingColumnError(error, "image_urls")) {
    const legacyPayload = mapProductToSupabasePayload(productData);
    delete legacyPayload.image_urls;

    let legacyResponse = await supabaseClient
      .from("products")
      .insert(legacyPayload)
      .select(PRODUCT_SELECT_LEGACY)
      .single();

    if (
      legacyResponse.error &&
      isMissingColumnError(legacyResponse.error, "discount_percentage")
    ) {
      delete legacyPayload.discount_percentage;

      legacyResponse = await supabaseClient
        .from("products")
        .insert(legacyPayload)
        .select(PRODUCT_SELECT_LEGACY)
        .single();
    }

    data = legacyResponse.data;
    error = legacyResponse.error;
  }

  if (error) {
    throw error;
  }

  return mapSupabaseProduct(data);
}

export async function updateCatalogProduct(productId, updates) {
  if (!supabaseClient) {
    if (!USE_MOCK_DATA) {
      assertSupabaseConfigured("actualizar productos");
    }

    let updatedProduct = null;

    mockProducts = mockProducts.map((product) => {
      if (product.id !== productId) {
        return product;
      }

      const nextUrls =
        updates.imageUrls !== undefined
          ? uniqueUrls(updates.imageUrls)
          : product.imageUrls || [];

      const nextCover =
        updates.imageUrl !== undefined
          ? updates.imageUrl || nextUrls[0] || ""
          : product.imageUrl || nextUrls[0] || "";

      updatedProduct = {
        ...product,
        ...updates,
        imageUrl: nextCover,
        imageUrls: uniqueUrls([nextCover, ...nextUrls]),
        discountPercentage:
          updates.discountPercentage !== undefined
            ? clampDiscountPercentage(updates.discountPercentage)
            : clampDiscountPercentage(product.discountPercentage),
      };
      return updatedProduct;
    });

    if (!updatedProduct) {
      throw new Error("Producto no encontrado");
    }

    return updatedProduct;
  }

  const payload = mapUpdatesToSupabasePayload(updates);

  let { data, error } = await supabaseClient
    .from("products")
    .update(payload)
    .eq("id", parseProductId(productId))
    .select(PRODUCT_SELECT_WITH_GALLERY_AND_DISCOUNT)
    .single();

  if (error && isMissingColumnError(error, "discount_percentage")) {
    const legacyPayload = { ...payload };
    delete legacyPayload.discount_percentage;

    const responseWithoutDiscount = await supabaseClient
      .from("products")
      .update(legacyPayload)
      .eq("id", parseProductId(productId))
      .select(PRODUCT_SELECT_WITH_GALLERY)
      .single();

    data = responseWithoutDiscount.data;
    error = responseWithoutDiscount.error;

    if (error && isMissingColumnError(error, "image_urls")) {
      delete legacyPayload.image_urls;

      const legacyResponse = await supabaseClient
        .from("products")
        .update(legacyPayload)
        .eq("id", parseProductId(productId))
        .select(PRODUCT_SELECT_LEGACY)
        .single();

      data = legacyResponse.data;
      error = legacyResponse.error;
    }
  } else if (error && isMissingColumnError(error, "image_urls")) {
    const legacyPayload = { ...payload };
    delete legacyPayload.image_urls;

    let legacyResponse = await supabaseClient
      .from("products")
      .update(legacyPayload)
      .eq("id", parseProductId(productId))
      .select(PRODUCT_SELECT_LEGACY)
      .single();

    if (
      legacyResponse.error &&
      isMissingColumnError(legacyResponse.error, "discount_percentage")
    ) {
      delete legacyPayload.discount_percentage;

      legacyResponse = await supabaseClient
        .from("products")
        .update(legacyPayload)
        .eq("id", parseProductId(productId))
        .select(PRODUCT_SELECT_LEGACY)
        .single();
    }

    data = legacyResponse.data;
    error = legacyResponse.error;
  }

  if (error) {
    throw error;
  }

  return mapSupabaseProduct(data);
}

export async function deleteCatalogProduct(productId) {
  if (!supabaseClient) {
    if (!USE_MOCK_DATA) {
      assertSupabaseConfigured("eliminar productos");
    }

    mockProducts = mockProducts.filter((product) => product.id !== productId);
    return;
  }

  const { error } = await supabaseClient
    .from("products")
    .delete()
    .eq("id", parseProductId(productId));

  if (error) {
    throw error;
  }
}

export async function updateCatalogProductStock(productId, delta) {
  if (!supabaseClient) {
    if (!USE_MOCK_DATA) {
      assertSupabaseConfigured("actualizar stock");
    }

    let updatedProduct = null;

    mockProducts = mockProducts.map((product) => {
      if (product.id !== productId) {
        return product;
      }

      const nextStock = Math.max(Number(product.stock || 0) + delta, 0);
      updatedProduct = { ...product, stock: nextStock };
      return updatedProduct;
    });

    if (!updatedProduct) {
      throw new Error("Producto no encontrado");
    }

    return updatedProduct;
  }

  const { data: currentProduct, error: fetchError } = await supabaseClient
    .from("products")
    .select("id, stock")
    .eq("id", parseProductId(productId))
    .single();

  if (fetchError) {
    throw fetchError;
  }

  const nextStock = Math.max(Number(currentProduct.stock || 0) + delta, 0);

  const { data, error } = await supabaseClient
    .from("products")
    .update({ stock: nextStock })
    .eq("id", parseProductId(productId))
    .select(PRODUCT_SELECT_WITH_GALLERY_AND_DISCOUNT)
    .single();

  if (error && isMissingColumnError(error, "discount_percentage")) {
    const responseWithoutDiscount = await supabaseClient
      .from("products")
      .update({ stock: nextStock })
      .eq("id", parseProductId(productId))
      .select(PRODUCT_SELECT_WITH_GALLERY)
      .single();

    if (
      responseWithoutDiscount.error &&
      isMissingColumnError(responseWithoutDiscount.error, "image_urls")
    ) {
      const legacyResponse = await supabaseClient
        .from("products")
        .update({ stock: nextStock })
        .eq("id", parseProductId(productId))
        .select(PRODUCT_SELECT_LEGACY)
        .single();

      if (legacyResponse.error) {
        throw legacyResponse.error;
      }

      return mapSupabaseProduct(legacyResponse.data);
    }

    if (responseWithoutDiscount.error) {
      throw responseWithoutDiscount.error;
    }

    return mapSupabaseProduct(responseWithoutDiscount.data);
  }

  if (error && isMissingColumnError(error, "image_urls")) {
    const legacyResponse = await supabaseClient
      .from("products")
      .update({ stock: nextStock })
      .eq("id", parseProductId(productId))
      .select(PRODUCT_SELECT_LEGACY)
      .single();

    if (legacyResponse.error) {
      throw legacyResponse.error;
    }

    return mapSupabaseProduct(legacyResponse.data);
  }

  if (error) {
    throw error;
  }

  return mapSupabaseProduct(data);
}
