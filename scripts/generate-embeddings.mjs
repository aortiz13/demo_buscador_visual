/**
 * CLIP Embedding Upload Script
 * Reads pre-generated embeddings and uploads them to Supabase
 * Uses @huggingface/transformers v3
 * Run with: node scripts/generate-embeddings.mjs
 */

import { pipeline, env } from '@huggingface/transformers';
import { createClient } from '@supabase/supabase-js';

env.allowLocalModels = false;

const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';

async function main() {
    console.log('🔄 Loading CLIP model...');
    const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch16', {
        dtype: 'fp32',
    });
    console.log('✅ CLIP model loaded\n');

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data: products, error } = await supabase
        .from('visual_products')
        .select('id, nombre, imagen_src');

    if (error) {
        console.error('❌ Failed to fetch products:', error.message);
        process.exit(1);
    }

    console.log(`📦 Processing ${products.length} products\n`);
    let success = 0;
    let failed = 0;

    for (let i = 0; i < products.length; i++) {
        const product = products[i];
        console.log(`[${i + 1}/${products.length}] ${product.nombre}`);

        try {
            const output = await extractor(product.imagen_src, { pooling: 'mean', normalize: true });
            const embedding = Array.from(output.data);

            const { data: updated, error: updateError } = await supabase
                .from('visual_products')
                .update({ embedding, updated_at: new Date().toISOString() })
                .eq('id', product.id)
                .select('id');

            if (updateError) {
                console.error(`  ❌ Update failed: ${updateError.message}`);
                failed++;
            } else if (!updated || updated.length === 0) {
                console.error(`  ❌ Update returned no rows (RLS issue?)`);
                failed++;
            } else {
                console.log(`  ✅ Saved (${embedding.length} dims)`);
                success++;
            }
        } catch (err) {
            console.error(`  ❌ ${err.message}`);
            failed++;
        }
    }

    console.log(`\n🎉 Done! ${success} succeeded, ${failed} failed out of ${products.length}`);
}

main().catch(console.error);
