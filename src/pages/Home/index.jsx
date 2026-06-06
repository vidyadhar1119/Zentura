import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, RotateCcw, Shield, Headphones, TrendingUp, Flame, Sparkles, BookOpen, Dumbbell, Star, HomeIcon, Gamepad2, ShoppingBag, Package } from 'lucide-react';
import ProductCard from '../../components/ProductCard/ProductCard';
import supabase from '../../services/supabase';
import styles from './Home.module.css';

const CATEGORIES = [
  { name: 'Electronics', icon: Zap, slug: 'electronics' },
  { name: 'Fashion', icon: Sparkles, slug: 'clothing' },
  { name: 'Books', icon: BookOpen, slug: 'books' },
  { name: 'Sports', icon: Dumbbell, slug: 'sports' },
  { name: 'Beauty', icon: Star, slug: 'beauty' },
  { name: 'Home & Kitchen', icon: HomeIcon, slug: 'home' },
  { name: 'Toys', icon: Gamepad2, slug: 'toys' },
];

const FEATURES = [
  { Icon: Zap, title: 'Lightning Fast', desc: 'Delivery in 24–48 hrs' },
  { Icon: RotateCcw, title: 'Easy Returns', desc: '30-day hassle-free policy' },
  { Icon: Shield, title: 'Secure Payments', desc: '100% protected always' },
  { Icon: Headphones, title: '24/7 Support', desc: 'Here whenever you need us' },
];

const Home = () => {
  const [deals, setDeals] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data: dealsData } = await supabase
        .from('products')
        .select('*')
        .not('badge', 'is', null)
        .limit(4);

      const { data: trendingData } = await supabase
        .from('products')
        .select('*')
        .order('reviews', { ascending: false })
        .limit(8);

      const { data: imageData } = await supabase
        .from('product_images')
        .select('product_id, image_url')
        .eq('is_primary', true);

      const attachImage = (products) =>
        (products || []).map(p => ({
          ...p,
          primary_image: imageData?.find(img => img.product_id === p.id)?.image_url || null,
        }));

      setDeals(attachImage(dealsData));
      setTrending(attachImage(trendingData));
      setLoading(false);
    };

    fetchProducts();
  }, []);

  return (
    <div className={styles.page}>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <span className={styles.heroBadge}>
              <Flame size={13} /> New Season Sale
            </span>
            <h1 className={styles.heroTitle}>
              Shop at the<br />
              <span className={styles.heroAccent}>Speed of Now</span>
            </h1>
            <p className={styles.heroSub}>
              Discover thousands of products from top brands, delivered fast — right to your door.
            </p>
            <div className={styles.heroActions}>
              <Link to="/products" className={styles.heroCta}>
                Explore Products <ArrowRight size={16} />
              </Link>
              <Link to="/products?filter=deals" className={styles.heroCtaOutline}>
                View Deals
              </Link>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroCard}>
              <ShoppingBag size={28} className={styles.heroStatIcon} />
              <p className={styles.heroCardStat}>50,000+</p>
              <p className={styles.heroCardLabel}>Happy Customers</p>
            </div>
            <div className={`${styles.heroCard} ${styles.heroCardAlt}`}>
              <Package size={28} className={styles.heroStatIcon} />
              <p className={styles.heroCardStat}>1,200+</p>
              <p className={styles.heroCardLabel}>Products</p>
            </div>
            <div className={`${styles.heroCard} ${styles.heroCardAccent}`}>
              <Zap size={28} className={styles.heroStatIcon} />
              <p className={styles.heroCardStat}>24hr</p>
              <p className={styles.heroCardLabel}>Delivery</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES STRIP ── */}
      <section className={styles.categoriesSection}>
        <div className={styles.sectionInner}>
          <div className={styles.categoriesGrid}>
            {CATEGORIES.map(cat => (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className={styles.categoryPill}
                style={{ '--cat-bg': cat.color }}
              >
                <cat.icon size={16} className={styles.catIcon} />
                <span className={styles.catName}>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEALS ── */}
      {!loading && deals.length > 0 && (
        <section className={styles.productsSection}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeader}>
              <div>
                <div className={styles.sectionLabel}>
                  <Flame size={14} /> Limited Time
                </div>
                <h2 className={styles.sectionTitle}>Deals of the Day</h2>
              </div>
              <Link to="/products?filter=deals" className={styles.viewAll}>
                See all deals <ArrowRight size={14} />
              </Link>
            </div>
            <div className={styles.productsGrid}>
              {deals.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── BANNER ── */}
      <section className={styles.midBanner}>
        <div className={styles.sectionInner}>
          <div className={styles.bannerCard}>
            <div className={styles.bannerContent}>
              <h2 className={styles.bannerTitle}>Members get more.</h2>
              <p className={styles.bannerSub}>Sign up free and get early access to sales, exclusive deals, and fast checkout.</p>
              <Link to="/register" className={styles.bannerBtn}>
                Create Free Account <ArrowRight size={15} />
              </Link>
            </div>
            <div className={styles.bannerDecor}>
              <div className={styles.bannerCircle1} />
              <div className={styles.bannerCircle2} />
              <ShoppingBag size={60} className={styles.bannerIcon} />
            </div>
          </div>
        </div>
      </section>

      {/* ── TRENDING ── */}
      {!loading && trending.length > 0 && (
        <section className={styles.productsSection}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeader}>
              <div>
                <div className={styles.sectionLabel}>
                  <TrendingUp size={14} /> This Week
                </div>
                <h2 className={styles.sectionTitle}>Trending Now</h2>
              </div>
              <Link to="/products" className={styles.viewAll}>
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className={styles.productsGrid}>
              {trending.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── FEATURES ── */}
      <section className={styles.featuresSection}>
        <div className={styles.sectionInner}>
          <div className={styles.featuresGrid}>
            {FEATURES.map(({ Icon, title, desc }) => (
              <div key={title} className={styles.featureItem}>
                <div className={styles.featureIcon}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className={styles.featureTitle}>{title}</p>
                  <p className={styles.featureDesc}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
