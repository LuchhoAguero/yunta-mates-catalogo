# Yunta Mates - Catálogo

Aplicación React + Vite para catálogo público y administración de inventario con Supabase.

## 🎨 Últimas Mejoras UI/UX (2026)

### Diseño Renovado con Colores de Marca

- **Hero Section moderno** con logo animado y buscador prominente
- **Paleta de colores profesional** basada en el logo: Verde Sage (#6B7F6E), Crema (#F5F3EE), Naranja Accent (#E67E50)
- **Pills de categorías** interactivas con contadores y animaciones
- **Toggle switch** profesional para filtro de stock
- **Cards de productos** mejoradas con mejor jerarquía visual

### Sistema de Precios con Descuentos

- Precio original tachado en gris
- Precio final destacado en verde sage
- Badge de descuento en naranja con sombra
- Campo `discount_percentage` en admin (0-90%)

### Responsive Design

- Mobile: 1 columna, buscador full-width, controles adaptados
- Tablet: 2 columnas, layout optimizado
- Desktop: 3-4 columnas según ancho de pantalla

## Stack

- React + Vite
- SCSS Modules con variables de marca
- Supabase (DB, Auth, Storage)

## Variables de entorno

Crear `.env.local` con:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_PRODUCTS_BUCKET=product-images
VITE_WHATSAPP_NUMBER=5490000000000
VITE_WHATSAPP_DEFAULT_MESSAGE=Hola! Vi el catalogo de Yunta Mates y quiero consultar.
```

## SQL requerido en Supabase

Ejecutar estos scripts en orden:

1. `supabase/product_categories.sql` - Categorías con RLS
2. `supabase/storage_cleanup.sql` - Sistema de limpieza de imágenes
3. `supabase/products_discount.sql` - Soporte de descuentos (0-90%)

El script `products_discount.sql` agrega la columna `discount_percentage` para mostrar precios con descuento en el catálogo.

## Desarrollo

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Características Principales

✅ **Catálogo Público**

- Buscador en tiempo real
- Filtros por categoría con contadores
- Toggle "Solo en stock"
- Galería de imágenes con navegación

✅ **Administración**

- Login con Supabase Auth
- CRUD completo de productos
- Control de stock rápido (+1/-1)
- Gestión de múltiples imágenes
- Sistema de descuentos por producto
- Exportación a CSV

✅ **Diseño**

- Responsive (mobile, tablet, desktop)
- Animaciones sutiles y profesionales
- Colores de marca consistentes
- Accesibilidad mejorada
