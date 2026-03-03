import { pipeline, env } from '@huggingface/transformers';
import { createClient } from '@supabase/supabase-js';

env.allowLocalModels = false;

const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';

// Test: use the ACTUAL Rose Serum Oil product image from MELY website
const TEST_IMAGE = 'https://acdn-us.mitiendanube.com/stores/005/858/878/products/generated-image-january-26-2026-10_34am-154c277ced65fbc67e17694345141351-1024-1024.webp';

console.log('🔄 Loading CLIP...');
const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch16', { dtype: 'fp32' });
console.log('✅ CLIP loaded\n');

// Generate query embedding
console.log('📸 Generating embedding for Rose Serum Oil image...');
const output = await extractor(TEST_IMAGE, { pooling: 'mean', normalize: true });
const queryEmb = Array.from(output.data);
console.log(`Query embedding: ${queryEmb.length} dims\n`);

// Search via RPC (threshold 0 to see ALL similarities)
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const { data, error } = await supabase.rpc('match_products', {
    query_embedding: queryEmb,
    match_threshold: 0.0,
    match_count: 20,
});

if (error) {
    console.error('❌ Search error:', error);
    process.exit(1);
}

console.log('📊 ALL 20 products ranked by similarity:\n');
data.forEach((r, i) => {
    const pct = (r.similarity * 100).toFixed(1);
    const bar = '█'.repeat(Math.max(1, Math.round(r.similarity * 30)));
    const marker = r.id === 'MELY_017' ? ' ← EXPECTED MATCH' : '';
    console.log(`${(i + 1).toString().padStart(2)}. [${pct}%] ${bar} ${r.nombre} (${r.id})${marker}`);
});
