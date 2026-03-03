import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import ProductGrid from './components/ProductGrid';
import ImageUploadModal from './components/ImageUploadModal';
import SearchResults from './components/SearchResults';
import { searchByImage, fetchProducts, fetchCategories } from './services/supabaseSearch';

function App() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('Todos');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchResults, setSearchResults] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchStatus, setSearchStatus] = useState('');
    const [uploadedImage, setUploadedImage] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load products and categories from Supabase
    useEffect(() => {
        async function load() {
            try {
                const [prods, cats] = await Promise.all([
                    fetchProducts(),
                    fetchCategories(),
                ]);
                setProducts(prods);
                setCategories(cats);
            } catch (err) {
                console.error('Failed to load products:', err);
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, []);

    // Filter products by category
    const handleCategoryChange = useCallback(async (category) => {
        setActiveCategory(category);
        setIsLoading(true);
        try {
            const prods = await fetchProducts(category === 'Todos' ? null : category);
            setProducts(prods);
        } catch (err) {
            console.error('Failed to filter:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Handle visual image search — sends image to Edge Function for server-side CLIP
    const handleImageSearch = useCallback(async (imageFile) => {
        setIsSearching(true);
        setIsModalOpen(false);
        setSearchResults(null);
        setUploadedImage(URL.createObjectURL(imageFile));

        try {
            setSearchStatus('Buscando artículos similares...');

            // Send image to Edge Function (server-side CLIP + pgvector search)
            const { results } = await searchByImage(imageFile, {
                matchCount: 10,
                matchThreshold: 0.1,
            });

            // Format results for the UI
            const formattedResults = results.map(r => ({
                ...r,
                matchScore: Math.round(r.similarity * 100),
                visualScore: r.similarity,
            }));

            setSearchResults({
                items: formattedResults,
                ocrKeywords: [],
                queryType: 'visual',
            });
            setSearchStatus('');

        } catch (error) {
            console.error('Search failed:', error);
            setSearchStatus('Error en la búsqueda. Intenta de nuevo.');
            setTimeout(() => setSearchStatus(''), 3000);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const clearSearch = useCallback(() => {
        setSearchResults(null);
        setUploadedImage(null);
        setSearchStatus('');
    }, []);

    return (
        <div className="min-h-screen bg-white">
            <Header onCameraClick={() => setIsModalOpen(true)} onImageDrop={handleImageSearch} isSearching={isSearching} />

            <main className="max-w-7xl mx-auto px-6 py-6 pb-20">
                {/* Loading state */}
                {isLoading && !isSearching && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="spinner mb-4" />
                        <p className="text-[var(--color-text-secondary)] text-sm">Cargando productos...</p>
                    </div>
                )}

                {/* Search Status */}
                {(isSearching || searchStatus) && (
                    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
                        <div className="spinner mb-4" />
                        <p className="text-[var(--color-text-secondary)] text-sm font-medium">
                            {searchStatus}
                        </p>
                    </div>
                )}

                {/* Search Results */}
                {searchResults && !isSearching && (
                    <SearchResults
                        results={searchResults}
                        uploadedImage={uploadedImage}
                        onClear={clearSearch}
                    />
                )}

                {/* Normal Catalog View */}
                {!searchResults && !isSearching && !isLoading && (
                    <>
                        <CategoryFilter
                            categories={['Todos', ...categories]}
                            active={activeCategory}
                            onChange={handleCategoryChange}
                        />
                        <ProductGrid products={products} />
                    </>
                )}
            </main>

            <ImageUploadModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onImageSelected={handleImageSearch}
            />
        </div>
    );
}

export default App;
