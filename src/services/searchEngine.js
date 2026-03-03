// Search Engine - Cosine similarity + Reciprocal Rank Fusion (RRF)

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (normA * normB);
}

/**
 * Text similarity: checks how many OCR keywords match product metadata
 */
function textSimilarity(ocrKeywords, productMetadata) {
    if (!ocrKeywords.length || !productMetadata.length) return 0;

    const ocrSet = new Set(ocrKeywords.map(k => k.toLowerCase()));
    const productSet = productMetadata.map(m => m.toLowerCase());

    let matches = 0;
    for (const word of productSet) {
        for (const ocrWord of ocrSet) {
            if (word.includes(ocrWord) || ocrWord.includes(word)) {
                matches++;
                break;
            }
        }
    }

    return matches / Math.max(productSet.length, 1);
}

/**
 * Reciprocal Rank Fusion (RRF) - combines visual and text rankings
 * RRF(d) = Σ 1 / (k + rank_i(d))
 * where k is typically 60
 */
function reciprocalRankFusion(visualRanking, textRanking, k = 60) {
    const scores = {};

    // Add visual ranking scores
    visualRanking.forEach((item, index) => {
        const rank = index + 1;
        scores[item.id] = (scores[item.id] || 0) + 1 / (k + rank);
    });

    // Add text ranking scores
    textRanking.forEach((item, index) => {
        const rank = index + 1;
        scores[item.id] = (scores[item.id] || 0) + 1 / (k + rank);
    });

    return scores;
}

/**
 * Hybrid search combining visual embeddings and OCR text
 */
export function hybridSearch(queryEmbedding, ocrKeywords, catalog, catalogEmbeddings) {
    // 1. Visual similarity ranking
    const visualResults = catalog
        .map((product) => ({
            ...product,
            visualScore: catalogEmbeddings[product.id]
                ? cosineSimilarity(queryEmbedding, catalogEmbeddings[product.id])
                : 0,
        }))
        .sort((a, b) => b.visualScore - a.visualScore);

    // 2. Text similarity ranking (from OCR)
    const textResults = catalog
        .map((product) => ({
            ...product,
            textScore: textSimilarity(ocrKeywords, product.ocr_metadata),
        }))
        .sort((a, b) => b.textScore - a.textScore);

    // 3. Combine with RRF
    const rrfScores = reciprocalRankFusion(visualResults, textResults);

    // 4. Final ranking
    const finalResults = catalog.map((product) => {
        const visualItem = visualResults.find(v => v.id === product.id);
        const textItem = textResults.find(t => t.id === product.id);

        return {
            ...product,
            visualScore: visualItem?.visualScore || 0,
            textScore: textItem?.textScore || 0,
            rrfScore: rrfScores[product.id] || 0,
            // Combined score for display (normalized 0-100)
            matchScore: Math.round(
                ((visualItem?.visualScore || 0) * 0.7 + (textItem?.textScore || 0) * 0.3) * 100
            ),
        };
    });

    return finalResults
        .sort((a, b) => b.rrfScore - a.rrfScore)
        .filter(r => r.matchScore > 5); // Filter out very low matches
}

/**
 * Visual-only search (when OCR returns no text)
 */
export function visualSearch(queryEmbedding, catalog, catalogEmbeddings) {
    return catalog
        .map((product) => ({
            ...product,
            visualScore: catalogEmbeddings[product.id]
                ? cosineSimilarity(queryEmbedding, catalogEmbeddings[product.id])
                : 0,
            matchScore: Math.round(
                (catalogEmbeddings[product.id]
                    ? cosineSimilarity(queryEmbedding, catalogEmbeddings[product.id])
                    : 0) * 100
            ),
        }))
        .sort((a, b) => b.visualScore - a.visualScore);
}
