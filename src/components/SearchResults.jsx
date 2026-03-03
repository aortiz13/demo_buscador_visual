import ProductGrid from './ProductGrid';

export default function SearchResults({ results, uploadedImage, onClear }) {
    if (!results) return null;
    const { items, ocrKeywords, queryType } = results;

    return (
        <div className="animate-fade-in-up">
            {/* Header bar */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--color-border)]">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'Lato, sans-serif' }}>
                        Resultados de búsqueda
                    </h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${queryType === 'hybrid'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-[var(--color-mely-pink-light)] text-[var(--color-mely-pink-dark)]'
                        }`}>
                        {queryType === 'hybrid' ? '🧠 Híbrida' : '👁 Visual'}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {items.length} producto{items.length !== 1 ? 's' : ''}
                    </span>
                </div>

                <button
                    onClick={onClear}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm font-medium hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-body)] transition-all"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Limpiar
                </button>
            </div>

            {/* AliExpress-style split layout */}
            <div className="flex gap-6 flex-col lg:flex-row">
                {/* LEFT — Image panel like AliExpress */}
                <div className="lg:w-[340px] shrink-0">
                    <div className="sticky top-6">
                        {/* "Elige tu artículo" title */}
                        <p className="text-sm font-bold text-[var(--color-text-primary)] mb-3" style={{ fontFamily: 'Lato, sans-serif' }}>
                            Elige tu artículo
                        </p>

                        {uploadedImage && (
                            <>
                                {/* Small thumbnail with checkmark */}
                                <div className="relative inline-block mb-4">
                                    <img
                                        src={uploadedImage}
                                        alt="Búsqueda"
                                        className="w-20 h-20 rounded-md object-cover border-2 border-[#e91e90] shadow-sm"
                                    />
                                    {/* Blue checkmark */}
                                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#4fc3f7] flex items-center justify-center border-2 border-white shadow">
                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>

                                {/* Large image with product highlight rectangle */}
                                <div className="relative rounded-xl overflow-hidden bg-[#f5f5f5] shadow-lg">
                                    {/* Full original image */}
                                    <img
                                        src={uploadedImage}
                                        alt="Imagen subida"
                                        className="w-full object-contain max-h-[480px]"
                                    />

                                    {/* Dark overlay with cutout for product focus */}
                                    <div className="absolute inset-0 pointer-events-none">
                                        {/* Semi-transparent dark overlay */}
                                        <div className="absolute inset-0 bg-black/30" />

                                        {/* Bright cutout in center — the product highlight area */}
                                        <div
                                            className="absolute bg-transparent"
                                            style={{
                                                top: '15%',
                                                left: '15%',
                                                right: '15%',
                                                bottom: '15%',
                                                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.35)',
                                                border: '2.5px solid rgba(255, 255, 255, 0.9)',
                                                borderRadius: '8px',
                                            }}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {/* OCR Keywords */}
                        {ocrKeywords && ocrKeywords.length > 0 && (
                            <div className="mt-4 p-3 rounded-xl bg-[var(--color-surface-light)] border border-[var(--color-border)]">
                                <p className="text-[10px] font-semibold text-[var(--color-text-secondary)] mb-2 uppercase tracking-wider">
                                    📝 Texto detectado
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {ocrKeywords.slice(0, 8).map((keyword, i) => (
                                        <span
                                            key={i}
                                            className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-[var(--color-mely-pink-light)] text-[var(--color-mely-pink-dark)] border border-[var(--color-mely-pink)]/30"
                                        >
                                            {keyword}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Search again button */}
                        <button
                            onClick={onClear}
                            className="w-full mt-4 py-2.5 rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] text-xs font-medium hover:bg-[var(--color-surface-hover)] transition-all"
                        >
                            🔍 Buscar otro producto
                        </button>
                    </div>
                </div>

                {/* RIGHT — Product results grid */}
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[var(--color-text-secondary)] mb-3 uppercase tracking-wider">
                        Productos similares
                    </p>
                    <ProductGrid products={items} showScore={true} />
                </div>
            </div>
        </div>
    );
}
