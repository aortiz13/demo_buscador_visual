/**
 * Test if the manual multipart parser is corrupting image data.
 * Compare: direct fetch download vs simulate the browser upload path via form-data to the server.
 */
import http from 'http';
import { pipeline, env, RawImage } from '@huggingface/transformers';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

env.allowLocalModels = false;

const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';
const TEST_URL = 'https://acdn-us.mitiendanube.com/stores/005/858/878/products/generated-image-january-26-2026-10_34am-154c277ced65fbc67e17694345141351-1024-1024.webp';

console.log('🔄 Loading CLIP model...');
const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32', { dtype: 'fp32' });
console.log('✅ CLIP loaded\n');

// Download the image
console.log('📥 Downloading test image...');
const resp = await fetch(TEST_URL);
const originalBuffer = Buffer.from(await resp.arrayBuffer());
console.log(`   Original: ${originalBuffer.length} bytes`);

// Simulate what the parseMultipart function does with 'binary' encoding
// This is the server code's path:
// 1. Collects request body chunks into a buffer
// 2. Converts to string with 'binary' encoding
// 3. Splits by boundary
// 4. Extracts the body section
// 5. Converts back to Buffer with 'binary' encoding

// Let's create a fake multipart body, parse it and see if the buffer changes
const boundary = 'testboundary123';
const header = `Content-Disposition: form-data; name="image"; filename="test.webp"\r\nContent-Type: image/webp`;
const bodyStr = `--${boundary}\r\n${header}\r\n\r\n`;
const bodyEnd = `\r\n--${boundary}--\r\n`;

// Build the raw multipart buffer
const multipartBuffer = Buffer.concat([
    Buffer.from(bodyStr),
    originalBuffer,
    Buffer.from(bodyEnd),
]);

// Now simulate the parseMultipart function
function parseMultipart(buffer, boundary) {
    const parts = {};
    const boundaryStr = `--${boundary}`;
    const content = buffer.toString('binary');  // THIS IS THE SUSPICIOUS LINE
    const sections = content.split(boundaryStr).slice(1, -1);

    for (const section of sections) {
        const headerEnd = section.indexOf('\r\n\r\n');
        const header = section.substring(0, headerEnd);
        const body = section.substring(headerEnd + 4, section.length - 2);

        const nameMatch = header.match(/name="([^"]+)"/);
        const filenameMatch = header.match(/filename="([^"]+)"/);
        const contentTypeMatch = header.match(/Content-Type:\s*(\S+)/i);

        if (nameMatch) {
            const name = nameMatch[1];
            if (filenameMatch) {
                parts[name] = {
                    filename: filenameMatch[1],
                    contentType: contentTypeMatch ? contentTypeMatch[1] : 'application/octet-stream',
                    data: Buffer.from(body, 'binary'),
                };
            } else {
                parts[name] = body.trim();
            }
        }
    }
    return parts;
}

const parsed = parseMultipart(multipartBuffer, boundary);
const parsedBuffer = parsed.image.data;
console.log(`   Parsed:   ${parsedBuffer.length} bytes`);

// Compare buffers
const areEqual = originalBuffer.equals(parsedBuffer);
console.log(`\n📊 Buffer comparison: ${areEqual ? '✅ IDENTICAL' : '❌ DIFFERENT!'}`);

if (!areEqual) {
    console.log(`   Original length: ${originalBuffer.length}`);
    console.log(`   Parsed length:   ${parsedBuffer.length}`);

    // Find first difference
    const minLen = Math.min(originalBuffer.length, parsedBuffer.length);
    for (let i = 0; i < minLen; i++) {
        if (originalBuffer[i] !== parsedBuffer[i]) {
            console.log(`   First diff at byte ${i}: original=0x${originalBuffer[i].toString(16)} parsed=0x${parsedBuffer[i].toString(16)}`);
            break;
        }
    }
}

// Now also compare the CLIP embeddings from each buffer
console.log('\n📸 Generating embeddings from both buffers...');

const sharpImg1 = sharp(originalBuffer).removeAlpha().toColourspace('srgb');
const { data: px1, info: i1 } = await sharpImg1.raw().toBuffer({ resolveWithObject: true });
const raw1 = new RawImage(new Uint8ClampedArray(px1), i1.width, i1.height, i1.channels);
const out1 = await extractor(raw1, { pooling: 'mean', normalize: true });
const emb1 = Array.from(out1.data);

const sharpImg2 = sharp(parsedBuffer).removeAlpha().toColourspace('srgb');
const { data: px2, info: i2 } = await sharpImg2.raw().toBuffer({ resolveWithObject: true });
const raw2 = new RawImage(new Uint8ClampedArray(px2), i2.width, i2.height, i2.channels);
const out2 = await extractor(raw2, { pooling: 'mean', normalize: true });
const emb2 = Array.from(out2.data);

let dot = 0;
for (let i = 0; i < emb1.length; i++) dot += emb1[i] * emb2[i];
console.log(`   Cosine similarity: ${(dot * 100).toFixed(2)}%`);
console.log(`   ${dot > 0.99 ? '✅ Embeddings match' : '❌ Embeddings differ significantly!'}`);

// Now test the parsed buffer against the database
console.log('\n🔍 Testing parsed buffer embedding against database...');
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const { data, error } = await supabase.rpc('match_products', {
    query_embedding: emb2,
    match_threshold: 0.0,
    match_count: 5,
});

if (error) {
    console.error('❌ Search error:', error);
} else {
    console.log(`\n📊 Top 5 results from parsed buffer embedding:`);
    data.forEach((r, i) => {
        const pct = (r.similarity * 100).toFixed(1);
        const marker = r.id === 'MELY_017' ? ' ← EXPECTED' : '';
        console.log(`${(i + 1).toString().padStart(2)}. [${pct}%] ${r.nombre} (${r.id})${marker}`);
    });
}
