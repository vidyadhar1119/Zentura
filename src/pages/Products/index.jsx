import { useState, useMemo, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, SlidersHorizontal, ChevronRight, AlertCircle } from "lucide-react";
import ProductCard from "../../components/ProductCard/ProductCard";
import supabase from "../../services/supabase";
import styles from "./Products.module.css";

const SORT_OPTIONS = [
    { label: 'Relevance', value: 'relevance' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Top Rated', value: 'rating' },
    { label: 'Most Reviews', value: 'reviews' },
];

const Products = () => {
    const [searchParams] = useSearchParams();
    const [sortBy, setSortBy] = useState('relevance');
    const [selectedCategory, setSelectedCategory] = useState(
        searchParams.get('category') || 'all'
    );
    const [maxPrice, setMaxPrice] = useState(10000);
    const searchQuery = searchParams.get('search') || '';
    // NEW: these 3 states replace the hardcoded array
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // NEW: fetch products from Supabase when page loads
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            let query = supabase.from('products').select('*');

            if (searchQuery) {
                // Use full-text search when searching
                query = query.textSearch('search_vector', searchQuery, {
                    type: 'websearch',
                    config: 'english',
                });
            }

            const { data, error } = await query;

            if (error) {
                setError(error.message);
            } else {
                // Fetch primary images
                const { data: imageData } = await supabase
                    .from('product_images')
                    .select('product_id, image_url')
                    .eq('is_primary', true);

                const productsWithImages = (data || []).map(product => ({
                    ...product,
                    primary_image: imageData?.find(img => img.product_id === product.id)?.image_url || null,
                }));

                setAllProducts(productsWithImages);
            }

            setLoading(false);
        };

        fetchProducts();
    }, [searchQuery]);

    const filtered = useMemo(() => {
        let result = [...allProducts];
        if (selectedCategory !== 'all') {
            result = result.filter(p => p.category === selectedCategory);
        }
        if (searchQuery) {
            result = result.filter(p =>
                p.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        result = result.filter(p => p.price <= maxPrice);
        if (sortBy === 'price_asc') result.sort((a, b) => a.price - b.price);
        if (sortBy === 'price_desc') result.sort((a, b) => b.price - a.price);
        if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
        if (sortBy === 'reviews') result.sort((a, b) => b.reviews - a.reviews);
        return result;
    }, [allProducts, selectedCategory, searchQuery, maxPrice, sortBy]);
    // Loading state
    if (loading) {
        return (
            <div className={styles.loadingWrap}>
                <div className={styles.spinner}></div>
                <p>Loading products...</p>
            </div>
        );
    }
    // Error state
    if (error) {
        return (
            <div className={styles.errorWrap}>
                <AlertCircle size={40} className={styles.errorIcon} />
                <p>Failed to load products: {error}</p>
                <button onClick={() => window.location.reload()}>Try Again</button>
            </div>
        );
    }

    // Automatically find all unique categories and count them
    const categoryCounts = allProducts.reduce((acc, product) => {
        const cat = product.category || 'General';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});

    const uniqueCategories = Object.keys(categoryCounts).sort();

    return (
        <div className={styles.page}>
            <div className={styles.breadcrumb}>
                <div className={styles.breadInner}>
                    <Link to="/" className={styles.breadLink}>Home</Link>
                    <span className={styles.breadSep}>/</span>
                    <span className={styles.breadCurrent}>
                        {searchQuery ? `Results for "${searchQuery}"` : 'All Products'}
                    </span>
                </div>
            </div>
            <div className={styles.layout}>
                <aside className={styles.sidebar}>
                    <div className={styles.filterGroup}>
                        <h3 className={styles.filterTitle}>Categories</h3>
                        <ul className={styles.filterList}>
                            <li>
                                <button
                                    className={`${styles.filterBtn} ${selectedCategory === 'all' ? styles.activeFilter : ''}`}
                                    onClick={() => setSelectedCategory('all')}
                                >
                                    All
                                    <span className={styles.filterCount}>{allProducts.length}</span>
                                </button>
                            </li>
                            {uniqueCategories.map(cat => (
                                <li key={cat}>
                                    <button
                                        className={`${styles.filterBtn} ${selectedCategory === cat ? styles.activeFilter : ''}`}
                                        onClick={() => setSelectedCategory(cat)}
                                    >
                                        <span style={{ textTransform: 'capitalize' }}>{cat.toLowerCase()}</span>
                                        <span className={styles.filterCount}>{categoryCounts[cat]}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className={styles.categoriesList}>
                        <button
                            className={`${styles.catBtn} ${selectedCategory === 'all' ? styles.activeCat : ''}`}
                            onClick={() => setSelectedCategory('all')}
                        >
                            <span>All Products</span>
                            <span className={styles.countBadge}>{allProducts.length}</span>
                        </button>

                        {uniqueCategories.map(cat => (
                            <button
                                key={cat}
                                className={`${styles.catBtn} ${selectedCategory === cat ? styles.activeCat : ''}`}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                <span style={{ textTransform: 'capitalize' }}>{cat.toLowerCase()}</span>
                                <span className={styles.countBadge}>{categoryCounts[cat]}</span>
                            </button>
                        ))}
                    </div>

                    <div className={styles.filterGroup}>
                        <h3 className={styles.filterTitle}>
                            Max Price: ₹{maxPrice.toLocaleString()}
                        </h3>
                        <input
                            type="range"
                            min="100"
                            max="10000"
                            step="100"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(Number(e.target.value))}
                            className={styles.priceSlider}
                        />
                        <div className={styles.priceLabels}>
                            <span>₹100</span>
                            <span>₹10,000</span>
                        </div>
                    </div>
                </aside>
                <div className={styles.mainContent}>
                    <div className={styles.topBar}>
                        <p className={styles.resultContent}>
                            <strong>{filtered.length}</strong> products found
                            {searchQuery && <span> for "<em>{searchQuery}</em>"</span>}
                        </p>
                        <div className={styles.sortWrap}>
                            <label className={styles.sortLabel}>Sort by:</label>
                            <select
                                className={styles.sortSelect}
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                {SORT_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {filtered.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Search size={40} className={styles.emptyIcon} />
                            <h2>No products found</h2>
                            <p>Try changing the filters or search for something else.</p>
                            <button
                                className={styles.resetBtn}
                                onClick={() => {
                                    setSelectedCategory('all');
                                    setMaxPrice(10000);
                                    setSortBy('relevance');
                                }}
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className={styles.grid}>
                            {filtered.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Products;