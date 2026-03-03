/**
 * CLIP + OCR Hybrid Search API Server
 * Handles image uploads, generates CLIP embeddings AND extracts text via OCR,
 * then combines results using Reciprocal Rank Fusion (RRF).
 * 
 * Run with: node server/clip-api.mjs
 */

import http from 'http';
import { pipeline, env, RawImage } from '@huggingface/transformers';
import { createClient } from '@supabase/supabase-js';
import { createWorker } from 'tesseract.js';
import sharp from 'sharp';

env.allowLocalModels = false;

const PORT = 3001;
const SUPABASE_URL = 'https://gcwfocicddhyceedmhbr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdjd2ZvY2ljZGRoeWNlZWRtaGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMjM3MzAsImV4cCI6MjA4Nzc5OTczMH0.lALpw9BR9ASYNN4bOWqsw7PUz_n8str6CGSFN0CJnAc';

const RRF_K = 60; // RRF constant

let extractor = null;
let ocrWorker = null;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Spanish + English stop words to filter from OCR
const STOP_WORDS = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can',
    'had', 'her', 'was', 'one', 'our', 'out', 'has', 'have', 'been',
    'los', 'las', 'del', 'una', 'con', 'para', 'por', 'que', 'esta',
    'este', 'estos', 'estas', 'son', 'como', 'más', 'pero', 'sus',
    'les', 'muy', 'sin', 'sobre', 'todo', 'también', 'entre', 'desde',
    'net', 'neto', 'contenido', 'uso', 'modo',
]);

async function loadCLIP() {
    if (extractor) return extractor;
    console.log('🔄 Loading CLIP model...');
    extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch16', {
        dtype: 'fp32',
    });
    console.log('✅ CLIP model ready');
    return extractor;
}

async function loadOCR() {
    if (ocrWorker) return ocrWorker;
    console.log('🔄 Loading Tesseract OCR...');
    ocrWorker = await createWorker('spa+eng');
    console.log('✅ OCR ready');
    return ocrWorker;
}

// Parse multipart form data manually
function parseMultipart(buffer, boundary) {
    const parts = {};
    const boundaryStr = `--${boundary}`;
    const content = buffer.toString('binary');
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

/**
 * Extract and clean OCR keywords from raw text
 */
function extractKeywords(rawText) {
    return rawText
        .replace(/[^a-záéíóúüñA-ZÁÉÍÓÚÜÑ0-9\s-]/g, ' ')
        .split(/\s+/)
        .map(w => w.trim().toLowerCase())
        .filter(w => w.length > 2)
        .filter(w => !STOP_WORDS.has(w))
        .filter((w, i, arr) => arr.indexOf(w) === i); // unique
}

/**
 * Reciprocal Rank Fusion — merges visual and text rankings
 * Text matches boost products that also appear in visual results
 */
function fuseResults(visualResults, textResults) {
    const productMap = new Map();
    const textRankMap = new Map();

    // Index visual results
    visualResults.forEach((item) => {
        productMap.set(item.id, { ...item, textRank: 0, hasVisual: true });
    });

    // Index text results
    textResults.forEach((item) => {
        textRankMap.set(item.id, item.text_rank || 0);
        if (productMap.has(item.id)) {
            // Product matched BOTH visual and text — apply text boost
            productMap.get(item.id).textRank = item.text_rank || 0;
        }
        // Don't add text-only results (they have no visual similarity and look broken)
    });

    // Build final results: boost similarity for products with text matches, sort by similarity
    return Array.from(productMap.values())
        .map((product) => {
            // Boost similarity proportional to text_rank (up to +20%)
            const textBoost = product.textRank > 0 ? product.textRank * 0.2 : 0;
            return {
                ...product,
                similarity: Math.min(1, (product.similarity || 0) + textBoost),
            };
        })
        .sort((a, b) => b.similarity - a.similarity);
}

async function handleSearch(req, res) {
    try {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const buffer = Buffer.concat(chunks);

        const contentType = req.headers['content-type'] || '';
        let imageBuffer, mimeType;

        if (contentType.includes('multipart/form-data')) {
            const boundary = contentType.split('boundary=')[1];
            const parts = parseMultipart(buffer, boundary);

            if (!parts.image || !parts.image.data) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'image field is required' }));
                return;
            }
            imageBuffer = parts.image.data;
            mimeType = parts.image.contentType;
        } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Expected multipart/form-data' }));
            return;
        }

        console.log(`📸 Processing image: ${imageBuffer.length} bytes (${mimeType})`);

        // === Run CLIP + OCR in PARALLEL ===
        const clipPromise = (async () => {
            // Attention crop: focus on the most visually salient region (the product)
            const cropped = await sharp(imageBuffer)
                .resize(512, 512, { fit: 'cover', position: sharp.strategy.attention })
                .removeAlpha()
                .toColourspace('srgb')
                .raw()
                .toBuffer({ resolveWithObject: true });

            console.log(`🔄 CLIP cropped: ${cropped.info.width}x${cropped.info.height} (attention crop from original)`);

            const rawImage = new RawImage(new Uint8ClampedArray(cropped.data), cropped.info.width, cropped.info.height, cropped.info.channels);
            const ext = await loadCLIP();
            const output = await ext(rawImage, { pooling: 'mean', normalize: true });
            return Array.from(output.data);
        })();

        const ocrPromise = (async () => {
            try {
                // Resize to 1024px max for OCR speed (4032px → 1024px = ~5x faster)
                const ocrImage = await sharp(imageBuffer)
                    .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
                    .toBuffer();
                const worker = await loadOCR();
                const { data } = await worker.recognize(ocrImage);
                const rawText = data.text || '';
                const keywords = extractKeywords(rawText);
                console.log(`📝 OCR found: "${keywords.join(', ')}" (from ${rawText.length} chars)`);
                return keywords;
            } catch (err) {
                console.warn(`⚠️ OCR failed: ${err.message}`);
                return [];
            }
        })();

        const [embedding, ocrKeywords] = await Promise.all([clipPromise, ocrPromise]);
        console.log(`🧠 CLIP embedding: ${embedding.length} dims | OCR keywords: ${ocrKeywords.length}`);

        // === Visual search (always runs) ===
        const visualPromise = supabase.rpc('match_products_multi', {
            query_embedding: embedding,
            match_threshold: 0.70,
            match_count: 10,
        });

        // === Text search (only if OCR found keywords) ===
        let textPromise = Promise.resolve({ data: [], error: null });
        if (ocrKeywords.length > 0) {
            const searchQuery = ocrKeywords.join(' ');
            textPromise = supabase.rpc('text_search_products', {
                search_query: searchQuery,
                max_results: 10,
            });
        }

        const [visualRes, textRes] = await Promise.all([visualPromise, textPromise]);

        if (visualRes.error) {
            console.error('❌ Visual search error:', visualRes.error);
        }
        if (textRes.error) {
            console.error('❌ Text search error:', textRes.error);
        }

        const visualData = visualRes.data || [];
        const textData = textRes.data || [];

        console.log(`🔍 Visual: ${visualData.length} results | Text: ${textData.length} results`);

        // === Combine results ===
        let results;
        let queryType;

        if (textData.length > 0 && visualData.length > 0) {
            // Hybrid: fuse both rankings
            results = fuseResults(visualData, textData);
            queryType = 'hybrid';
            console.log(`🔀 Hybrid fusion: ${results.length} merged results`);
        } else if (visualData.length > 0) {
            results = visualData;
            queryType = 'visual';
        } else if (textData.length > 0) {
            results = textData.map(r => ({ ...r, similarity: r.text_rank }));
            queryType = 'text';
        } else {
            results = [];
            queryType = 'visual';
        }

        console.log(`✅ Returning ${results.length} results (${queryType})`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            results,
            count: results.length,
            queryType,
            ocrKeywords,
        }));

    } catch (err) {
        console.error('❌ Error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
    }
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/search') {
        await handleSearch(req, res);
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found. Use POST /search' }));
    }
});

// Pre-load models on startup
Promise.all([loadCLIP(), loadOCR()]).then(() => {
    server.listen(PORT, () => {
        console.log(`\n🚀 Hybrid Search API running at http://localhost:${PORT}`);
        console.log(`   POST /search — upload image for visual + OCR search\n`);
    });
});
