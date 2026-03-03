export default function CategoryFilter({ categories, active, onChange }) {
    return (
        <div className="mb-6 overflow-x-auto">
            <div className="flex items-center justify-center gap-2 pb-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => onChange(cat)}
                        className={`category-pill whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border ${active === cat
                                ? 'active border-transparent'
                                : 'border-[var(--color-border)] text-[var(--color-text-secondary)] bg-white hover:bg-[var(--color-surface-light)]'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>
    );
}
