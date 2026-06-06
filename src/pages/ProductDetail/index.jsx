import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import supabase from "../../services/supabase";
import styles from "./ProductDetail.module.css"

const ALL_PRODUCTS = [
    { id: 1, name: 'Wireless Noise Cancelling Headphones', emoji: '🎧', price: 1299, originalPrice: 4999, category: 'Electronics', rating: 4, reviews: 2341, badge: '74% off', description: 'Premium noise-cancelling headphones with 30-hour battery life, foldable design, and deep bass. Perfect for travel and work-from-home.' },
    { id: 2, name: 'Running Shoes Pro', emoji: '👟', price: 899, originalPrice: 2999, category: 'Sports', rating: 4, reviews: 876, badge: '70% off', description: 'Lightweight running shoes with memory foam insole and breathable mesh upper. Great for daily runs and gym.' },
    { id: 3, name: 'Cotton Casual Saree', emoji: '🥻', price: 499, originalPrice: 1499, category: 'Clothing', rating: 5, reviews: 1234, badge: null, description: 'Handloom cotton saree with traditional border. Soft, lightweight and perfect for casual and festive occasions.' },
    { id: 4, name: 'Smart Watch Series 5', emoji: '⌚', price: 2499, originalPrice: 7999, category: 'Electronics', rating: 4, reviews: 543, badge: 'New', description: 'Feature-packed smartwatch with health tracking, GPS, SpO2 monitor, and 7-day battery life.' },
    { id: 5, name: 'The Alchemist', emoji: '📗', price: 199, originalPrice: 399, category: 'Books', rating: 5, reviews: 8921, badge: null, description: 'Paulo Coelho\'s international bestseller. A magical story about following your dreams.' },
    { id: 6, name: 'Yoga Mat Premium', emoji: '🧘', price: 599, originalPrice: 1299, category: 'Sports', rating: 4, reviews: 432, badge: null, description: 'Non-slip, eco-friendly yoga mat with alignment lines. 6mm thick for extra cushioning.' },
    { id: 7, name: 'Face Serum with Vitamin C', emoji: '🧴', price: 349, originalPrice: 799, category: 'Beauty', rating: 4, reviews: 1876, badge: 'Bestseller', description: 'Brightening Vitamin C serum with hyaluronic acid. Reduces dark spots and gives a natural glow in 2 weeks.' },
    { id: 8, name: 'Bluetooth Speaker', emoji: '🔊', price: 1799, originalPrice: 3999, category: 'Electronics', rating: 4, reviews: 2109, badge: null, description: '360° surround sound speaker, IPX7 waterproof, 12-hour playback. Great for outdoor adventures.' },
    { id: 9, name: 'Linen Kurta Set', emoji: '👘', price: 699, originalPrice: 1599, category: 'Clothing', rating: 4, reviews: 654, badge: null, description: 'Breezy linen kurta with matching pants. Ideal for summer days and casual outings.' },
    { id: 10, name: 'Air Fryer 4L', emoji: '🫙', price: 2999, originalPrice: 5999, category: 'Home & Kitchen', rating: 5, reviews: 3201, badge: 'Top Pick', description: 'Cook crispy food with 80% less oil. 8 preset modes, easy-clean basket, digital touchscreen.' },
    { id: 11, name: 'Sketch Pens 48 Colors', emoji: '🖊️', price: 249, originalPrice: 499, category: 'Toys', rating: 4, reviews: 321, badge: null, description: 'Vibrant, non-toxic sketch pens with dual tips. Perfect for kids and adult coloring books.' },
    { id: 12, name: 'Sunglasses UV400', emoji: '🕶️', price: 799, originalPrice: 1999, category: 'Clothing', rating: 4, reviews: 765, badge: null, description: 'Polarized UV400 sunglasses with metal frame. Blocks 100% UVA and UVB rays.' },
    { id: 13, name: 'Protein Powder 1kg', emoji: '💪', price: 1499, originalPrice: 2499, category: 'Sports', rating: 4, reviews: 980, badge: '40% off', description: 'Whey protein concentrate with 24g protein per serving. Chocolate flavour, mixes instantly.' },
    { id: 14, name: 'JavaScript: The Good Parts', emoji: '📘', price: 399, originalPrice: 799, category: 'Books', rating: 5, reviews: 4210, badge: null, description: 'A classic by Douglas Crockford. Essential reading for every JavaScript developer.' },
    { id: 15, name: 'Lipstick Set of 6', emoji: '💄', price: 599, originalPrice: 1200, category: 'Beauty', rating: 4, reviews: 543, badge: null, description: '6 long-lasting matte lipsticks in everyday shades. Moisturizing formula, lasts 8 hours.' },
    { id: 16, name: 'Smart LED Bulb Pack', emoji: '💡', price: 899, originalPrice: 1799, category: 'Home & Kitchen', rating: 4, reviews: 1100, badge: null, description: 'Pack of 4 WiFi-enabled LED bulbs. Control brightness and color via app. Works with Alexa.' },
];

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quantity, setQuantity] = useState(1);
    const { addToCart, toggleWishlist, isInWishlist, user } = useCart();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [images, setImages] = useState([]);
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);

            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', Number(id))
                .single();

            if (error) {
                setError(error.message);
            } else {
                setProduct(data);

                const { data: imgData } = await supabase
                    .from('product_images')
                    .select('*')
                    .eq('product_id', Number(id))
                    .order('display_order', { ascending:true });
                
                setImages(imgData || []);
                setActiveImageIndex(0);
            }

            setLoading(false);
        };

        fetchProduct();
    }, [id]);

    const goNext = useCallback(() => {
        setActiveImagesIndex(prev =>
            prev === images.length - 1 ? 0 : prev + 1
        );
    }, [images.length]);

    const goPrev = useCallback(() => {
        setActiveImageIndex(prev =>
            prev === 0 ? images.length - 1 : prev - 1
        );
    }, [images.length]);

    if (loading) {
        return (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', flexDirection:'column', gap:'16px' }}>
                <div style={{ width:'40px', height:'40px', border:'3px solid #e0e0e0', borderTopColor:'#2874f0', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}></div>
                <p style={{ color:'#717171' }}>Loading product...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div style={{ textAlign:'center', padding:'80px 20px' }}>
                <h2>Product not found!</h2>
                <button onClick={() => navigate('/products')} style={{ marginTop:'16px', padding:'10px 24px', background:'#2874f0', color:'white', border:'none', borderRadius:'6px', cursor:'pointer' }}>
                    Back to Products
                </button>
            </div>
        );
    }

    const discount = Math.round(
        ((product.original_price - product.price) / product.original_price) * 100
    );

    return (
        <div className={styles.page}>
            <div className={styles.breadcrumb}>
                <div className={styles.breadInner}>
                    <Link to="/" className={styles.breadLink}>Home</Link>
                    <span className={styles.breadSep}>/</span>
                    <Link to="/products" className={styles.breadLink}>Products</Link>
                    <span className={styles.breadSep}>/</span>
                    <span className={styles.breadCurrent}>{product.name}</span>
                </div>
            </div>

            <div className={styles.container}>
                {/* Left — Product Image Gallery */}
                <div className={styles.gallerySection}>

                    {/* Main Image */}
                    <div className={styles.mainImageBox}>
                        {images.length > 0 ? (
                            <>
                                <img
                                    src={images[activeImageIndex]?.image_url}
                                    alt={product.name}
                                    className={styles.mainImage}
                                />

                                {/* Left Arrow */}
                                {images.length > 1 && (
                                    <>
                                        <button className={`${styles.arrow} ${styles.arrowLeft}`} onClick={goPrev}>
                                            ‹
                                        </button>
                                        <button className={`${styles.arrow} ${styles.arrowRight}`} onClick={goNext}>
                                            ›
                                        </button>
                                    </>
                                )}

                                {/* Dot indicators */}
                                {images.length > 1 && (
                                    <div className={styles.dots}>
                                        {images.map((_, i) => (
                                            <button
                                                key={i}
                                                className={`${styles.dot} ${i === activeImageIndex ? styles.activeDot : ''}`}
                                                onClick={() => setActiveImageIndex(i)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            // Fallback to emoji if no images uploaded yet
                            <span className={styles.productEmoji}>{product.emoji}</span>
                        )}

                        {product.badge && (
                            <span className={styles.badge}>{product.badge}</span>
                        )}
                    </div>

                    {/* Thumbnail Strip */}
                    {images.length > 1 && (
                        <div className={styles.thumbnailStrip}>
                            {images.map((img, i) => (
                                <button
                                    key={img.id}
                                    className={`${styles.thumbnail} ${i === activeImageIndex ? styles.activeThumbnail : ''}`}
                                    onClick={() => setActiveImageIndex(i)}
                                >
                                    <img
                                        src={img.image_url}
                                        alt={`${product.name} view ${i + 1}`}
                                        className={styles.thumbnailImg}
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.infoBox}>
                    <p className={styles.category}>{product.category}</p>
                    <h1 className={styles.productName}>{product.name}</h1>
                    {/* Rating row */}
                    <div className={styles.ratingRow}>
                        <span className={styles.ratingBadge}>
                            {'⭐'.repeat(product.rating)}
                        </span>
                        <span className={styles.reviewCount}>
                            ({product.reviews.toLocaleString()} reviews)
                        </span>
                    </div>
                    <div className={styles.priceRow}>
                        <span className={styles.price}>₹{product.price?.toLocaleString()}</span>
                        <span className={styles.originalPrice}>₹{product.originalPrice?.toLocaleString()}</span>
                        <span className={styles.discount}>{discount}% off</span>
                    </div>
                    <p className={styles.description}>{product.description}</p>
                    {/* Quantity */}
                    <div className={styles.quantityRow}>
                        <span className={styles.qtyLabel}>Quantity:</span>
                        <div className={styles.qtyControl}>
                            <button
                                className={styles.qtyBtn}
                                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                            >−</button>
                            <span className={styles.qtyValue}>{quantity}</span>
                            <button
                                className={styles.qtyBtn}
                                onClick={() => setQuantity(q => Math.min(10, q + 1))}
                            >+</button>
                        </div>
                    </div>
                    {/* Action buttons */}
                    <div className={styles.actions}>
                        <button 
                            className={styles.cartBtn} 
                            onClick={() => addToCart(product, quantity)}
                        >
                            🛒 Add to Cart
                        </button>
                        <button 
                            className={styles.wishBtn}
                            onClick={() => {
                                if (!user) {
                                    navigate('/login');
                                    return;
                                }
                                toggleWishlist(product);
                            }}
                        >
                            {isInWishlist(product.id) ? '❤️ Wishlisted' : '🤍 Wishlist'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;