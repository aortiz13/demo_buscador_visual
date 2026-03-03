import ProductCard from './ProductCard';

export default function ProductGrid({ products, showScore }) {
    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
                <svg className="w-16 h-16 text-[var(--color-text-muted)] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-[var(--color-text-secondary)] font-medium">No se encontraron productos</p>
                <p className="text-[var(--color-text-muted)] text-sm mt-1">Intenta con otra categoría o término de búsqueda</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {products.map((product, index) => (
                <div key={product.id} className={`stagger-${(index % 8) + 1}`}>
                    <ProductCard product={product} showScore={showScore} isBestMatch={showScore && index === 0} />
                </div>
            ))}
        </div>
    );
}
