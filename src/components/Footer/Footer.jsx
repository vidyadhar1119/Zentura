import { Link } from "react-router-dom";
import styles from './Footer.module.css';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>

                <div className={styles.brand}>
                    <span className={styles.logo}>ZENTURA</span>
                    <p className={styles.tagline}>The Peak Shopping Experience.</p>
                </div>

                <div className={styles.links}>
                    <div className={styles.linkGroup}>
                        <h4 className={styles.groupTitle}>Shop</h4>
                        <Link to="/products" className={styles.link}>All Products</Link>
                        <Link to="/products?category=electronics" className={styles.link}>Electronics</Link>
                        <Link to="/products?category=clothing" className={styles.link}>Clothing</Link>
                        <Link to="/products?category=books" className={styles.link}>Books</Link>
                    </div>
                    <div className={styles.linkGroup}>
                        <h4 className={styles.groupTitle}>Account</h4>
                        <Link to="/login" className={styles.link}>Login</Link>
                        <Link to="/register" className={styles.link}>Sign Up</Link>
                        <Link to="/account" className={styles.link}>My Account</Link>
                        <Link to="/account/orders" className={styles.link}>My Orders</Link>
                    </div>
                    <div className={styles.linkGroup}>
                        <h4 className={styles.groupTitle}>Help</h4>
                        <Link to="#" className={styles.link}>FAQ</Link>
                        <Link to="#" className={styles.link}>Shipping Policy</Link>
                        <Link to="#" className={styles.link}>Returns</Link>
                        <Link to="#" className={styles.link}>Contact Us</Link>
                    </div>
                </div>
            </div>

            <div className={styles.bottom}>
                <p>© {new Date().getFullYear()} Zentura. Built with ♥ by Vidya.</p>
            </div>
        </footer>
    );
};

export default Footer;