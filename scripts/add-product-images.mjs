/**
 * Add multiple images to a product and generate CLIP embeddings.
 * 
 * Usage:
 *   node scripts/add-product-images.mjs <product_id> <url1> [label1] <url2> [label2] ...
 * 
 * Examples:
 *   node scripts/add-product-images.mjs MELY_017 "https://example.com/serum-front.webp" "frontal" "https://example.com/serum-side.webp" "lateral"
 *   node scripts/add-product-images.mjs MELY_017 "https://example.com/serum-closeup.webp"
 * 
 * If no label is provided, it defaults to "extra".
 */

import { pipeline, env } from '@huggingface/transformers';
import { createClient } from '@supabase/supabase-js';

env.allowLocalModels = false;

const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';

function parseArgs() {
    const args = process.argv.slice(2);
    if (args.length < 2) {
        console.error('Usage: node add-product-images.mjs <product_id> <url1> [label1] <url2> [label2] ...');
        process.exit(1);
    }

    const productId = args[0];
    const images = [];

    let i = 1;
    while (i < args.length) {
        const url = args[i];
        // Check if next arg looks like a label (not a URL)
        const nextArg = args[i + 1];
        let label = 'extra';
        if (nextArg && !nextArg.startsWith('http')) {
            label = nextArg;
            i += 2;
        } else {
            i += 1;
        }
        images.push({ url, label });
    }

    return { productId, images };
}

async function main() {
    const { productId, images } = parseArgs();

    console.log(`\n📦 Product: ${productId}`);
    console.log(`📸 Images to process: ${images.length}\n`);

    // Verify the product exists
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: product, error: pErr } = await supabase
        .from('visual_products')
        .select('id, nombre')
        .eq('id', productId)
        .single();

    if (pErr || !product) {
        console.error(`❌ Product "${productId}" not found`);
        process.exit(1);
    }
    console.log(`✅ Found: ${product.nombre}\n`);

    // Load CLIP model
    console.log('🔄 Loading CLIP model...');
    const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch16', {
        dtype: 'fp32',
    });
    console.log('✅ CLIP model loaded\n');

    let success = 0;
    let failed = 0;

    for (let i = 0; i < images.length; i++) {
        const { url, label } = images[i];
        console.log(`[${i + 1}/${images.length}] ${label}: ${url.substring(0, 80)}...`);

        try {
            // Generate CLIP embedding from URL
            const output = await extractor(url, { pooling: 'mean', normalize: true });
            const embedding = Array.from(output.data);

            // Insert into product_embeddings
            const { error: insErr } = await supabase
                .from('product_embeddings')
                .insert({
                    product_id: productId,
                    image_url: url,
                    label,
                    embedding,
                });

            if (insErr) {
                console.error(`  ❌ Insert failed: ${insErr.message}`);
                failed++;
            } else {
                console.log(`  ✅ Saved (${embedding.length} dims, label: "${label}")`);
                success++;
            }
        } catch (err) {
            console.error(`  ❌ ${err.message}`);
            failed++;
        }
    }

    // Show totals
    const { data: total } = await supabase
        .from('product_embeddings')
        .select('id, label')
        .eq('product_id', productId);

    console.log(`\n🎉 Done! ${success} added, ${failed} failed`);
    console.log(`📊 Total embeddings for ${product.nombre}: ${total?.length || '?'}`);
    if (total) {
        total.forEach(t => console.log(`   - ${t.label}`));
    }
}

main().catch(console.error);
