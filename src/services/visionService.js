// Vision Service - CLIP ViT-B/32 via @huggingface/transformers v3
// Generates 512-dim embeddings matching the pre-indexed catalog in Supabase pgvector

import { pipeline, env, RawImage } from '@huggingface/transformers';

// Force remote model downloads from HuggingFace CDN
env.allowLocalModels = false;

let extractor = null;
let isLoading = false;

export async function loadModel(onProgress) {
    if (extractor) return extractor;
    if (isLoading) {
        while (isLoading) await new Promise(r => setTimeout(r, 100));
        return extractor;
    }

    isLoading = true;
    try {
        if (onProgress) onProgress('Descargando modelo CLIP (~50MB, se cachea)...');

        extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch16', {
            dtype: 'fp32',
            progress_callback: (progress) => {
                if (onProgress && progress?.progress && progress?.file) {
                    onProgress(`Descargando ${progress.file}: ${Math.round(progress.progress)}%`);
                }
            },
        });

        if (onProgress) onProgress('Modelo CLIP listo ✓');
        return extractor;
    } catch (err) {
        extractor = null;
        throw err;
    } finally {
        isLoading = false;
    }
}

export async function getVisualEmbedding(imageFile) {
    if (!extractor) throw new Error('CLIP model not loaded');

    // Convert file/blob to a data URL and let CLIP handle all preprocessing
    // (resizing, normalization, etc.) — do NOT manually resize via canvas
    const dataUrl = await fileToDataUrl(imageFile);
    const output = await extractor(dataUrl, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export function isModelLoaded() {
    return extractor !== null;
}
