import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import styles from "./Wishlist.module.css";

const Wishlist = () => {
    const { wishlistItems, toggleWishlist, addToCart } = useCart();

    if (wishlistItems.length === 0) {
        return (
            <div className={styles.emptyWrap}>
                <span className={styles.emptyEmoji}>🤍</span>
                <h2>Your wishlist is empty</h2>
                <p>Save items you love and come back to them anytime.</p>
                <Link to="/products" className={styles.shopBtn}>
                    Explore Products
                </Link>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.pageTitle}>
                    My Wishlist ({wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'})
                </h1>

                <div className={styles.grid}>
                    {wishlistItems.map((product) => (
                        <div key={product.id} className={styles.card}>
                            <Link to={`/products/${product.id}`} className={styles.imageArea}>
                                <span className={styles.productEmoji}></span>
                            </Link>

                            <div className={styles.cardInfo}>
                                <p className={styles.category}>{product.category}</p>
                                <Link to={`/product/${product.id}`} className={styles.name}>
                                    {product.name}
                                </Link>
                                <div className={styles.priceRow}>
                                    <span className={styles.price}>₹{product.price.toLocaleString()}</span>
                                    <span className={styles.original}>₹{product.originalPrice.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className={styles.cardActions}>
                                <button
                                    className={styles.cartBtn}
                                    onClick={() => addToCart(product, 1)}
                                >
                                    🛒 Add to Cart
                                </button>
                                <button
                                    className={styles.removeBtn}
                                    onClick={() => toggleWishlist(product)}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Wishlist;