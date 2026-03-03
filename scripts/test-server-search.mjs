/**
 * Test the actual running CLIP API server at localhost:3001
 * by uploading the Rose Serum Oil image as multipart form data.
 */
const TEST_URL = 'https://acdn-us.mitiendanube.com/stores/005/858/878/products/generated-image-january-26-2026-10_34am-154c277ced65fbc67e17694345141351-1024-1024.webp';

// Download the image first
console.log('📥 Downloading test image...');
const resp = await fetch(TEST_URL);
const imgBlob = await resp.blob();
console.log(`   Downloaded: ${imgBlob.size} bytes, type: ${imgBlob.type}`);

// Send to the local CLIP server as multipart form data
console.log('\n📤 Sending to CLIP API server...');
const formData = new FormData();
formData.append('image', imgBlob, 'test-serum.webp');

const searchResp = await fetch('http://localhost:3001/search', {
    method: 'POST',
    body: formData,
});

if (!searchResp.ok) {
    console.error('❌ Server error:', await searchResp.text());
    process.exit(1);
}

const result = await searchResp.json();
console.log(`\n📊 ${result.count} results from server:\n`);
result.results.forEach((r, i) => {
    const pct = (r.similarity * 100).toFixed(1);
    const bar = '█'.repeat(Math.max(1, Math.round(r.similarity * 30)));
    const marker = r.id === 'MELY_017' ? ' ← EXPECTED MATCH' : '';
    console.log(`${(i + 1).toString().padStart(2)}. [${pct}%] ${bar} ${r.nombre} (${r.id})${marker}`);
});
