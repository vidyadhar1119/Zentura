import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import styles from './ProductCard.module.css';

const ProductCard = ({ product }) => {
  const primaryImage = product.primary_image || null;
  const discountPct = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null;

  return (
    <Link to={`/product/${product.id}`} className={styles.card}>

      {/* Image */}
      <div className={styles.imageWrap}>
        {primaryImage ? (
          <img src={primaryImage} alt={product.name} className={styles.image} />
        ) : (
          <div className={styles.imageFallback}>
            <span>{product.emoji}</span>
          </div>
        )}

        {/* Badges */}
        <div className={styles.badges}>
          {discountPct && discountPct > 0 && (
            <span className={styles.discountBadge}>{discountPct}% off</span>
          )}
          {product.badge && !String(product.badge).includes('%') && (
            <span className={styles.labelBadge}>{product.badge}</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          className={styles.wishBtn}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          aria-label="Add to wishlist"
        >
          <Heart size={15} />
        </button>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <p className={styles.category}>{product.category}</p>
        <h3 className={styles.name}>{product.name}</h3>

        <div className={styles.rating}>
          <Star size={11} fill="currentColor" />
          <span>{product.rating}</span>
          <span className={styles.ratingCount}>({product.reviews?.toLocaleString()})</span>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.price}>₹{product.price.toLocaleString()}</span>
          {product.original_price && (
            <span className={styles.originalPrice}>
              ₹{product.original_price.toLocaleString()}
            </span>
          )}
        </div>
      </div>

    </Link>
  );
};

export default ProductCard;

