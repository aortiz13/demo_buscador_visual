/**
 * Diagnostic: Compare URL-based vs sharp-based CLIP embeddings
 * to confirm the preprocessing asymmetry hypothesis.
 */
import { pipeline, env, RawImage } from '@huggingface/transformers';
import sharp from 'sharp';

env.allowLocalModels = false;

const TEST_URL = 'https://acdn-us.mitiendanube.com/stores/005/858/878/products/generated-image-january-26-2026-10_34am-154c277ced65fbc67e17694345141351-1024-1024.webp';

console.log('🔄 Loading CLIP model...');
const extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32', { dtype: 'fp32' });
console.log('✅ CLIP loaded\n');

// Method 1: URL-based (how generate-embeddings.mjs works)
console.log('📸 Method 1: Direct URL embedding...');
const output1 = await extractor(TEST_URL, { pooling: 'mean', normalize: true });
const emb1 = Array.from(output1.data);
console.log(`   Dims: ${emb1.length}, First 5: [${emb1.slice(0, 5).map(v => v.toFixed(4)).join(', ')}]`);

// Method 2: Download + sharp + RawImage (how clip-api.mjs server works)
console.log('📸 Method 2: sharp + RawImage embedding (server path)...');
const resp = await fetch(TEST_URL);
const imgBuffer = Buffer.from(await resp.arrayBuffer());

const sharpImg = sharp(imgBuffer).removeAlpha().toColourspace('srgb');
const { data: pixelData, info } = await sharpImg.raw().toBuffer({ resolveWithObject: true });
console.log(`   Decoded: ${info.width}x${info.height}, ${info.channels}ch`);

const rawImage = new RawImage(new Uint8ClampedArray(pixelData), info.width, info.height, info.channels);
const output2 = await extractor(rawImage, { pooling: 'mean', normalize: true });
const emb2 = Array.from(output2.data);
console.log(`   Dims: ${emb2.length}, First 5: [${emb2.slice(0, 5).map(v => v.toFixed(4)).join(', ')}]`);

// Compare
let dotProduct = 0;
for (let i = 0; i < emb1.length; i++) dotProduct += emb1[i] * emb2[i];
console.log(`\n📊 Cosine similarity between Method 1 and Method 2: ${(dotProduct * 100).toFixed(2)}%`);
console.log(`   ${dotProduct > 0.95 ? '✅ Very similar — not the root cause' : '❌ SIGNIFICANTLY DIFFERENT — this is the root cause!'}`);

// Method 3: Download + sharp + RESIZE to 224x224 (CLIP's expected input) + RawImage
console.log('\n📸 Method 3: sharp + RESIZE 224x224 + RawImage embedding...');
const sharpImg3 = sharp(imgBuffer).removeAlpha().toColourspace('srgb').resize(224, 224, { fit: 'cover' });
const { data: pixelData3, info: info3 } = await sharpImg3.raw().toBuffer({ resolveWithObject: true });
console.log(`   Decoded: ${info3.width}x${info3.height}, ${info3.channels}ch`);

const rawImage3 = new RawImage(new Uint8ClampedArray(pixelData3), info3.width, info3.height, info3.channels);
const output3 = await extractor(rawImage3, { pooling: 'mean', normalize: true });
const emb3 = Array.from(output3.data);

let dotProduct3 = 0;
for (let i = 0; i < emb1.length; i++) dotProduct3 += emb1[i] * emb3[i];
console.log(`\n📊 Cosine similarity (URL vs sharp+resize224): ${(dotProduct3 * 100).toFixed(2)}%`);
console.log(`   ${dotProduct3 > 0.95 ? '✅ Very similar' : '❌ Still different'}`);
