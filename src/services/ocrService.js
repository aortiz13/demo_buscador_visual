// OCR Service - Tesseract.js text extraction
// Lazy-loads worker on first use

let worker = null;

export async function loadOCR(onProgress) {
    if (worker) return worker;

    if (onProgress) onProgress('Inicializando motor OCR...');

    const Tesseract = await import('tesseract.js');

    worker = await Tesseract.createWorker('spa+eng', 1, {
        logger: (m) => {
            if (m.status === 'recognizing text' && onProgress) {
                onProgress(`OCR: ${Math.round(m.progress * 100)}%`);
            }
        }
    });

    if (onProgress) onProgress('OCR listo ✓');
    return worker;
}

export async function extractText(imageSource) {
    if (!worker) {
        throw new Error('OCR not loaded. Call loadOCR() first.');
    }

    const { data } = await worker.recognize(imageSource);

    // Clean and filter the text
    const rawText = data.text || '';

    // Split into words, clean, and filter
    const keywords = rawText
        .replace(/[^a-záéíóúüñA-ZÁÉÍÓÚÜÑ0-9\s-]/g, ' ')
        .split(/\s+/)
        .map(w => w.trim().toLowerCase())
        .filter(w => w.length > 2)
        .filter(w => !STOP_WORDS.has(w));

    // Remove duplicates
    return [...new Set(keywords)];
}

export function isOCRLoaded() {
    return worker !== null;
}

// Spanish + English stop words
const STOP_WORDS = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can',
    'had', 'her', 'was', 'one', 'our', 'out', 'has', 'have', 'been',
    'los', 'las', 'del', 'una', 'con', 'para', 'por', 'que', 'esta',
    'este', 'estos', 'estas', 'son', 'como', 'más', 'pero', 'sus',
    'les', 'muy', 'sin', 'sobre', 'todo', 'también', 'entre', 'desde',
]);
