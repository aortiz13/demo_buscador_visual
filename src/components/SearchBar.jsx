import { useState } from 'react';

export default function SearchBar({ onCameraClick, onTextSearch, isSearching }) {
    const [query, setQuery] = useState('');

    const handleChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        onTextSearch(value);
    };

    const handleClear = () => {
        setQuery('');
        onTextSearch('');
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Hero — visual search call to action */}
            <div className="text-center mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] mb-2" style={{ fontFamily: 'Lato, sans-serif' }}>
                    Buscá productos con <span className="text-[var(--color-mely-pink-dark)]">una imagen</span>
                </h2>
                <p className="text-sm text-[var(--color-text-secondary)]">
                    Subí una foto, pegala con Ctrl+V o arrastrala para encontrar productos similares
                </p>
            </div>

            {/* Search input — MELY style */}
            <div className="flex items-center gap-3">
                <div className="relative flex-1">
                    <input
                        type="text"
                        placeholder="Buscar por nombre, SKU o categoría..."
                        value={query}
                        onChange={handleChange}
                        className="w-full border border-[#343434] rounded-[10px] py-3 px-5 pr-10 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] outline-none focus:border-[var(--color-mely-pink-dark)] transition-colors bg-white"
                    />
                    {query ? (
                        <button onClick={handleClear} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-body)] transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    ) : (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-body)]">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Camera button */}
                <button
                    onClick={onCameraClick}
                    disabled={isSearching}
                    className="shrink-0 flex items-center gap-2 px-5 py-3 rounded-[10px] bg-gradient-to-r from-[#ca89ac] to-[#d9a7c7] text-white font-medium text-sm hover:shadow-lg hover:shadow-[#d9a7c7]/30 transition-all disabled:opacity-50 active:scale-95"
                    title="Buscar por imagen"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="hidden sm:inline">Buscar por imagen</span>
                </button>
            </div>

            {/* Quick tips */}
            <div className="flex items-center justify-center gap-5 mt-3 text-xs text-[var(--color-text-muted)]">
                <span className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded border border-[var(--color-border)] text-[var(--color-text-secondary)] font-mono text-[10px] bg-[var(--color-surface-light)]">Ctrl+V</kbd>
                    Pegar imagen
                </span>
                <span className="hidden sm:flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Arrastrar imagen
                </span>
            </div>
        </div>
    );
}
