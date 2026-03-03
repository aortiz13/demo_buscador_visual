import { useState, useCallback } from 'react';

export default function Header({ onCameraClick, onImageDrop, isSearching }) {
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const dragCounterRef = { current: 0 };

    const isImageDrag = (e) => {
        if (e.dataTransfer.types.includes('Files')) {
            // Check items if available
            if (e.dataTransfer.items) {
                for (const item of e.dataTransfer.items) {
                    if (item.kind === 'file' && item.type.startsWith('image/')) return true;
                }
            }
            // Fallback: assume files could be images
            return true;
        }
        return false;
    };

    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounterRef.current++;
        if (isImageDrag(e)) {
            setIsDraggingOver(true);
        }
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounterRef.current--;
        if (dragCounterRef.current === 0) {
            setIsDraggingOver(false);
        }
    }, []);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(false);
        dragCounterRef.current = 0;

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/') && onImageDrop) {
                onImageDrop(file);
            }
        }
    }, [onImageDrop]);

    return (
        <header className="bg-white border-b border-[var(--color-border)]">
            {/* Top promo bar - pink gradient */}
            <div className="bg-gradient-to-r from-[#ca89ac] to-[#d9a7c7] text-white text-center py-2 text-sm font-semibold tracking-wide">
                🔍 MELY VISUAL SEARCH — DEMO BÚSQUEDA POR IMAGEN CON IA
            </div>



            {/* Third bar - social + info */}
            <div className="bg-[#fce4f0]">
                <div className="max-w-7xl mx-auto px-6 py-1.5 flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
                    <div className="flex items-center gap-3">
                        <a href="https://www.instagram.com/melyargentina/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-text-body)] transition-colors">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
                        </a>
                        <a href="#" className="hover:text-[var(--color-text-body)] transition-colors">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" /></svg>
                        </a>
                        <a href="#" className="hover:text-[var(--color-text-body)] transition-colors">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" /></svg>
                        </a>
                    </div>

                    <span>🇦🇷 ARS</span>
                </div>
            </div>

            {/* Main header - logo | search | icons */}
            <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-8">
                {/* Logo */}
                <a href="https://mely.com.ar" target="_blank" rel="noopener noreferrer" className="shrink-0">
                    <h1 className="text-4xl font-black tracking-tight text-black" style={{ fontFamily: 'Lato, sans-serif' }}>
                        mely<sup className="text-lg">®</sup>
                    </h1>
                </a>

                {/* Search bar — with drag-and-drop image support */}
                <div className="flex-1 max-w-lg">
                    <div
                        className={`flex items-center rounded-[10px] overflow-hidden bg-white transition-all duration-200 ${isDraggingOver
                                ? 'border-2 border-dashed border-[var(--color-mely-pink-dark)] shadow-[0_0_16px_rgba(202,137,172,0.4)] scale-[1.02]'
                                : 'border border-[#343434]'
                            }`}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                    >
                        {isDraggingOver ? (
                            <div className="flex-1 py-2.5 px-5 flex items-center justify-center gap-2 text-sm text-[var(--color-mely-pink-dark)] font-medium animate-pulse">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                ¡Soltá la imagen aquí para buscar!
                            </div>
                        ) : (
                            <>
                                <input
                                    type="text"
                                    placeholder="¿Qué estás buscando?"
                                    className="flex-1 py-2.5 px-5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] outline-none bg-transparent"
                                    readOnly
                                />
                                <button className="px-3 text-[var(--color-text-body)] hover:text-[var(--color-text-muted)] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </button>
                                <div className="w-px h-5 bg-[#ddd]" />
                                <button
                                    onClick={onCameraClick}
                                    disabled={isSearching}
                                    className="px-3 text-[var(--color-mely-pink-dark)] hover:text-[var(--color-mely-hot)] transition-colors disabled:opacity-50"
                                    title="Buscar por imagen"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Right icons */}
                <div className="flex items-center gap-6 text-sm text-[var(--color-text-body)] shrink-0">
                    <a href="#" className="hidden sm:flex items-center gap-1.5 hover:text-[var(--color-mely-pink-dark)] transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" /></svg>
                        Ayuda
                    </a>
                    <a href="#" className="hidden sm:flex items-center gap-1.5 hover:text-[var(--color-mely-pink-dark)] transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                        Mi cuenta
                    </a>
                    <a href="#" className="flex items-center gap-1.5 hover:text-[var(--color-mely-pink-dark)] transition-colors relative">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
                        Mi carrito
                        <span className="absolute -top-2 -right-3 w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-bold">0</span>
                    </a>
                </div>
            </div>

            {/* Navigation */}
            <nav className="border-t border-[var(--color-border)]">
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-8 py-3 text-sm font-medium text-[var(--color-text-body)]">
                    <a href="https://mely.com.ar/beauty/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-[var(--color-mely-pink-dark)] transition-colors">
                        Beauty
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </a>
                    <a href="https://mely.com.ar/nails/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-[var(--color-mely-pink-dark)] transition-colors">
                        Nails
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </a>
                    <a href="#" className="hover:text-[var(--color-mely-pink-dark)] transition-colors">Consejos</a>
                    <a href="#" className="hover:text-[var(--color-mely-pink-dark)] transition-colors">Nosotros</a>
                    <a href="#" className="hover:text-[var(--color-mely-pink-dark)] transition-colors">FAQs</a>
                    <a href="#" className="hover:text-[var(--color-mely-pink-dark)] transition-colors">Contacto</a>
                </div>
            </nav>
        </header>
    );
}
