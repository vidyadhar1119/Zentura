import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ShoppingBag, Heart, User, Menu, X,
  ChevronDown, LogOut, Package
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Fashion', slug: 'clothing' },
  { name: 'Books', slug: 'books' },
  { name: 'Sports', slug: 'sports' },
  { name: 'Beauty', slug: 'beauty' },
  { name: 'Home & Kitchen', slug: 'home' },
  { name: 'Toys', slug: 'toys' },
];

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { user, signOut } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setUserMenuOpen(false);
    navigate('/');
  };

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'Account';

  return (
    <header className={styles.header}>

      {/* ── TOP STRIP ── */}
      <div className={styles.topStrip}>
        <p>Free delivery on orders above ₹499 &nbsp;&nbsp;·&nbsp;&nbsp; New members get <strong>15% off</strong> with code <strong>ZENTURA15</strong></p>
      </div>

      {/* ── MAIN NAV ── */}
      <div className={styles.mainNav}>
        <div className={styles.navInner}>

          {/* Logo */}
          <Link to="/" className={styles.logo}>
            <div className={styles.logoMark}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4H20L6 13H20" stroke="#0D0D1A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 13L4 20H20" stroke="#0D0D1A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className={styles.logoText}>ZENTURA</span>
          </Link>


          {/* Search */}
          <form className={styles.searchForm} onSubmit={handleSearch}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search products, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className={styles.searchBtn}>Search</button>
          </form>

          {/* Right Actions */}
          <div className={styles.navActions}>

            {/* User */}
            {user ? (
              <div className={styles.userMenu}>
                <button
                  className={styles.actionBtn}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <User size={20} />
                  <span className={styles.actionLabel}>{firstName}</span>
                  <ChevronDown size={14} className={userMenuOpen ? styles.chevronUp : ''} />
                </button>
                {userMenuOpen && (
                  <div className={styles.dropdown}>
                    <Link to="/account" className={styles.dropdownItem} onClick={() => setUserMenuOpen(false)}>
                      <User size={15} /> My Account
                    </Link>
                    <Link to="/account/orders" className={styles.dropdownItem} onClick={() => setUserMenuOpen(false)}>
                      <Package size={15} /> My Orders
                    </Link>
                    <div className={styles.dropdownDivider} />
                    <button className={`${styles.dropdownItem} ${styles.dropdownDanger}`} onClick={handleSignOut}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className={styles.actionBtn}>
                <User size={20} />
                <span className={styles.actionLabel}>Sign In</span>
              </Link>
            )}

            {/* Wishlist */}
            <Link to="/wishlist" className={styles.actionBtn}>
              <Heart size={20} />
              <span className={styles.actionLabel}>Wishlist</span>
            </Link>

            {/* Cart */}
            <Link to="/cart" className={`${styles.actionBtn} ${styles.cartBtn}`}>
              <div className={styles.cartIconWrap}>
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className={styles.cartBadge}>{cartCount}</span>
                )}
              </div>
              <span className={styles.actionLabel}>Cart</span>
            </Link>

            {/* Mobile Hamburger */}
            <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>
      </div>

      {/* ── CATEGORY BAR ── */}
      <nav className={styles.categoryBar}>
        <div className={styles.categoryInner}>
          <Link to="/products" className={styles.catLink}>All Products</Link>
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className={styles.catLink}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* ── MOBILE MENU ── */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <form className={styles.mobileSearch} onSubmit={handleSearch}>
            <Search size={16} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          {user ? (
            <>
              <Link to="/account" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                <User size={16} /> My Account
              </Link>
              <Link to="/account/orders" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                <Package size={16} /> My Orders
              </Link>
            </>
          ) : (
            <Link to="/login" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
              <User size={16} /> Sign In
            </Link>
          )}
          <Link to="/cart" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <ShoppingBag size={16} /> Cart {cartCount > 0 && `(${cartCount})`}
          </Link>
          <Link to="/wishlist" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Heart size={16} /> Wishlist
          </Link>
          <div className={styles.mobileDivider} />
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className={styles.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

    </header>
  );
};

export default Navbar;
