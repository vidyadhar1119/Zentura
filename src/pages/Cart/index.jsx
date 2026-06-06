import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import styles from "./Cart.module.css";

const Cart = () => {
    const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

    if (cartItems.length === 0) {
        return (
            <div className={styles.emptyWrap}>
                <span className={styles.emptyEmoji}>🛒</span>
                <h2>Your cart is empty!</h2>
                <p>Looks like you haven't added anything yet.</p>
                <Link to="/products" className={styles.shopBtn}>
                    Start Shopping
                </Link>
            </div>
        );
    }

    const deliveryCharge = cartTotal >= 499 ? 0 : 49;
    const finalTotal = cartTotal + deliveryCharge;

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                {/* ── LEFT: Cart Items ── */}
                <div className={styles.itemsSection}>
                    <h2 className={styles.sectionTitle}>
                        My Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
                    </h2>

                    {cartItems.map((item) => (
                        <div key={item.id} className={styles.cartItem}>

                            {/* Emoji Image */}
                            <div className={styles.itemImage}>
                                <span className={styles.itemEmoji}>{item.emoji}</span>
                            </div>

                            {/* Item Info */}
                            <div className={styles.itemInfo}>
                                <p className={styles.itemCategory}>{item.category}</p>
                                <h3 className={styles.itemName}>{item.name}</h3>
                                <div className={styles.itemPriceRow}>
                                    <span className={styles.itemPrice}>
                                        ₹{item.price.toLocaleString()}
                                    </span>
                                    {item.originalPrice && (
                                        <span className={styles.itemOriginal}>
                                            ₹{item.originalPrice.toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Quantity + Remove */}
                            <div className={styles.itemControls}>
                                <div className={styles.qtyControl}>
                                    <button
                                        className={styles.qtyBtn}
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    >
                                        −
                                    </button>
                                    <span className={styles.qtyValue}>{item.quantity}</span>
                                    <button
                                        className={styles.qtyBtn}
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    className={styles.removeBtn}
                                    onClick={() => removeFromCart(item.id)}
                                >
                                    Remove
                                </button>
                            </div>

                            {/* Item Subtotal */}
                            <div className={styles.itemSubtotal}>
                                ₹{(item.price * item.quantity).toLocaleString()}
                            </div>

                        </div>
                    ))}
                </div>

                {/* ── RIGHT: Order Summary ── */}
                <div className={styles.summary}>
                    <h2 className={styles.summaryTitle}>Price Details</h2>

                    <div className={styles.summaryRow}>
                        <span>Price ({cartItems.length} items)</span>
                        <span>₹{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className={styles.summaryRow}>
                        <span>Delivery Charges</span>
                        <span className={deliveryCharge === 0 ? styles.free : ''}>
                            {deliveryCharge === 0 ? '🎉 FREE' : `₹${deliveryCharge}`}
                        </span>
                    </div>

                    <div className={styles.summaryDivider} />

                    <div className={styles.summaryTotal}>
                        <span>Total Amount</span>
                        <span>₹{finalTotal.toLocaleString()}</span>
                    </div>

                    {deliveryCharge === 0 && (
                        <p className={styles.savingMsg}>
                            🎉 You're saving ₹49 on delivery!
                        </p>
                    )}
                    {deliveryCharge > 0 && (
                        <p className={styles.freeDeliveryHint}>
                            Add items worth ₹{(499 - cartTotal).toLocaleString()} more for FREE delivery
                        </p>
                    )}

                    <Link to="/checkout" className={styles.checkoutBtn}>
                        Proceed to Checkout
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default Cart;
