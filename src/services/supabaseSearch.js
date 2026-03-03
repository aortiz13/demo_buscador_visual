// Supabase Search Service
// Uses local CLIP API server for image search + Supabase REST for catalog

const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';
const CLIP_API_URL = 'http://localhost:3001';

/**
 * Search products by uploading an image to the local CLIP API server
 */
export async function searchByImage(imageFile) {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch(`${CLIP_API_URL}/search`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(err.error || 'Search failed');
    }

    return response.json();
}

/**
 * Fetch all products from Supabase
 */
export async function fetchProducts(category = null) {
    let url = `${SUPABASE_URL}/rest/v1/visual_products?select=id,nombre,categoria,precio,imagen_url,imagen_src,descripcion,sku,ocr_metadata&order=created_at.desc`;

    if (category && category !== 'Todos') {
        url += `&categoria=eq.${encodeURIComponent(category)}`;
    }

    const response = await fetch(url, {
        headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
}

/**
 * Fetch distinct categories
 */
export async function fetchCategories() {
    const url = `${SUPABASE_URL}/rest/v1/visual_products?select=categoria&order=categoria`;
    const response = await fetch(url, {
        headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
    });

    if (!response.ok) throw new Error('Failed to fetch categories');
    const data = await response.json();
    return [...new Set(data.map(d => d.categoria))];
}
