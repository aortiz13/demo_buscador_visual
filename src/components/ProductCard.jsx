import { useState } from 'react';

export default function ProductCard({ product, showScore, isBestMatch }) {
    const [imgError, setImgError] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            minimumFractionDigits: 0,
        }).format(price);
    };

    return (
        <div className="product-card animate-fade-in-up opacity-0 group">
            {/* Image */}
            <div className="relative aspect-square bg-[#fafafa] overflow-hidden">
                {!imgLoaded && (
                    <div className="absolute inset-0 skeleton" />
                )}
                <img
                    src={product.imagen_src}
                    alt={product.nombre}
                    loading="lazy"
                    onLoad={() => setImgLoaded(true)}
                    onError={() => setImgError(true)}
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                />

                {/* Best match badge */}
                {isBestMatch && (
                    <div className="absolute top-2 left-2 z-10">
                        <div className="bg-gradient-to-r from-[#e91e90] to-[#d9a7c7] text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-md flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                            Mejor artículo similar
                        </div>
                    </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-end opacity-0 group-hover:opacity-100 p-3">
                    <a
                        href={product.imagen_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-center py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-[#333] transition-colors"
                    >
                        Comprar
                    </a>
                </div>
            </div>

            {/* Info — MELY style: centered, uppercase name */}
            <div className="p-3 text-center">
                <h3 className="text-xs font-medium text-[var(--color-text-body)] uppercase tracking-wide leading-snug line-clamp-2 mb-1">
                    {product.nombre}
                </h3>
                <p className="text-[10px] text-[var(--color-text-muted)] mb-1.5">
                    ({product.sku})
                </p>
                <span className="text-base font-bold text-[var(--color-text-primary)]">
                    {formatPrice(product.precio)}
                </span>

            </div>
        </div>
    );
}
