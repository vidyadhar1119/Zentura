import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import styles from "./OrderSuccess.module.css";

const OrderSuccess = () => {
    const { clearCart } = useCart();

    useEffect(() => {
        clearCart();
    }, []);

    const orderId = 'SV' + Math.floor(100000 + Math.random() * 900000);

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.checkmark}>✅</div>
                <h1 className={styles.title}>Order Placed Successfully!</h1>
                <p className={styles.subtitle}>
                    Thank you for shopping with ShopVibe. Your order is confirmed.
                </p>

                <div className={styles.orderInfo}>
                    <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Order ID</span>
                        <span className={styles.infoValue}>#{orderId}</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Estimated Delivery</span>
                        <span className={styles.infoValue}>3–5 Business Days</span>
                    </div>
                    <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Payment Status</span>
                        <span className={styles.infoBadge}>Confirmed</span>
                    </div>
                </div>

                <div className={styles.actions}>
                    <Link to="/products" className={styles.primaryBtn}>
                        Continue Shopping
                    </Link>
                    <Link to="/account/orders" className={styles.secondaryBtn}>
                        View My Orders
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccess;
