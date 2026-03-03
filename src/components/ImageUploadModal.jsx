import { useCallback, useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function ImageUploadModal({ isOpen, onClose, onImageSelected }) {
    const [preview, setPreview] = useState(null);
    const modalRef = useRef(null);

    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            setPreview(URL.createObjectURL(file));
            onImageSelected(file);
            setPreview(null);
        }
    }, [onImageSelected]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
        multiple: false,
    });

    // Ctrl+V paste
    useEffect(() => {
        if (!isOpen) return;
        const handlePaste = async (e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault();
                    const blob = item.getAsFile();
                    if (blob) {
                        setPreview(URL.createObjectURL(blob));
                        onImageSelected(blob);
                        setPreview(null);
                    }
                    return;
                }
            }
        };
        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [isOpen, onImageSelected]);

    // ESC
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4 animate-fade-in" onClick={handleBackdropClick}>
            <div ref={modalRef} className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-6 pb-3">
                    <div>
                        <h3 className="text-lg font-bold text-[var(--color-text-primary)]" style={{ fontFamily: 'Lato, sans-serif' }}>
                            Búsqueda Visual
                        </h3>
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                            Subí, arrastrá o pegá una imagen del producto
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--color-surface-hover)] text-[var(--color-text-muted)] hover:text-[var(--color-text-body)] transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Drop zone */}
                <div className="px-6 pb-6">
                    <div
                        {...getRootProps()}
                        className={`upload-zone p-8 flex flex-col items-center justify-center cursor-pointer min-h-[240px] ${isDragActive ? 'drag-active' : ''}`}
                    >
                        <input {...getInputProps()} />
                        {preview ? (
                            <div className="animate-scale-in">
                                <img src={preview} alt="Preview" className="max-h-44 rounded-lg object-contain" />
                                <p className="text-sm text-[var(--color-text-secondary)] mt-3 text-center">Procesando...</p>
                            </div>
                        ) : (
                            <>
                                <div className={`w-16 h-16 rounded-2xl bg-[var(--color-mely-pink-light)] flex items-center justify-center mb-4 ${isDragActive ? 'animate-pulse-glow' : ''}`}>
                                    <svg className="w-8 h-8 text-[var(--color-mely-pink-dark)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <p className="text-[var(--color-text-body)] font-semibold mb-1 text-sm">
                                    {isDragActive ? '¡Soltá la imagen aquí!' : 'Arrastrá una imagen aquí'}
                                </p>
                                <p className="text-xs text-[var(--color-text-muted)] mb-4">
                                    o hacé click para seleccionar un archivo
                                </p>
                                <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface-light)] border border-[var(--color-border)]">
                                        <kbd className="font-mono text-[var(--color-text-secondary)]">Ctrl</kbd>
                                        <span>+</span>
                                        <kbd className="font-mono text-[var(--color-text-secondary)]">V</kbd>
                                    </div>
                                    <span>para pegar</span>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="mt-3 flex items-center justify-center gap-2">
                        {['PNG', 'JPG', 'WebP'].map((fmt) => (
                            <span key={fmt} className="px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-surface-light)] text-[var(--color-text-muted)] border border-[var(--color-border)]">
                                {fmt}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
