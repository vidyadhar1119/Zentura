import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import supabase from "../../services/supabase";
import styles from "./Checkout.module.css";

const PAYMENT_METHODS = [
    { id: 'upi', emoji: '📱', label: 'UPI', desc: 'Pay via GPay, PhonePe, Paytm' },
    { id: 'card', emoji: '💳', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay' },
    { id: 'cod', emoji: '💵', label: 'Cash on Delivery', desc: 'Pay when you receive' },
    { id: 'netbanking', emoji: '🏦', label: 'Net Banking', desc: 'All major banks supported' },
];

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, cartTotal, cartCount, clearCart } = useCart();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [address, setAddress] = useState({
        fullName: '', phone: '', pincode: '',
        street: '', city: '', state: ''
    });
    const [errors, setErrors] = useState({});
    const [payment, setPayment] = useState('upi');

    const deliveryCharge = cartTotal >= 499 ? 0 : 49;
    const finalTotal = cartTotal + deliveryCharge;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const e = {};
        if (!address.fullName.trim()) e.fullName = 'Required';
        if (!address.phone.trim()) e.phone = 'Required';
        else if (!/^\d{10}$/.test(address.phone)) e.phone = 'Enter 10-digit number';
        if (!address.pincode.trim()) e.pincode = 'Required';
        else if (!/^\d{6}$/.test(address.pincode)) e.pincode = 'Enter 6-digit pincode';
        if (!address.street.trim()) e.street = 'Required';
        if (!address.city.trim()) e.city = 'Required';
        if (!address.state.trim()) e.state = 'Required';
        return e;
    };

    const handlePlaceOrder = async () => {
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);

        try {
            // Step 1: Call our Edge Function to create Razorpay order
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-razorpay-order`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ amount: finalTotal }),
                }
            );

            const { orderId, error: fnError } = await response.json();
            if (fnError) throw new Error(fnError);

            // Step 2: Open Razorpay payment popup
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: finalTotal * 100,
                currency: 'INR',
                name: 'Zentura',
                description: `Order of ${cartCount} item${cartCount > 1 ? 's' : ''}`,
                order_id: orderId,
                prefill: {
                    name: address.fullName,
                    contact: address.phone,
                },
                theme: {
                    color: '#7C3AED',
                },
                handler: async (razorpayResponse) => {
                    // Step 3: Payment successful — save order to database
                    await saveOrderToDB(razorpayResponse.razorpay_payment_id);
                },
            };

            if (!window.Razorpay) {
                alert('Payment system is still loading. Please wait a moment and try again.');
                setLoading(false);
                return;
            }
            const razorpay = new window.Razorpay(options);

            razorpay.on('payment.failed', (response) => {
                alert('Payment failed: ' + response.error.description);
                setLoading(false);
            });

            razorpay.open();
            setLoading(false);

        } catch (err) {
            alert('Something went wrong: ' + err.message);
            setLoading(false);
        }
    };

    // Separate function to save order after payment success
    const saveOrderToDB = async (paymentId) => {
        try {
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    total: finalTotal,
                    status: 'processing',
                    payment_method: 'razorpay',
                    payment_id: paymentId,
                    address: address,
                })
                .select()
                .single();

            if (orderError) throw orderError;

            const orderItems = cartItems.map(item => ({
                order_id: orderData.id,
                product_id: item.id,
                quantity: item.quantity,
                price: item.price,
            }));

            await supabase.from('order_items').insert(orderItems);
            try {
                await fetch(
                    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-email`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                        },
                        body: JSON.stringify({
                            to: user.email,
                            userName: address.fullName,
                            orderId: orderData.id,
                            items: cartItems,
                            total: finalTotal,
                        }),
                    }
                );
            } catch (emailErr) {
                console.warn('Email sending failed:', emailErr.message);
            }

            await clearCart();
            navigate('/order-success');

        } catch (err) {
            alert('Payment was successful but order save failed. Contact support with Payment ID: ' + paymentId);
            console.error('saveOrderToDB error:', err);
        }
    };



    if (cartItems.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                <h2>Your cart is empty!</h2>
                <p style={{ marginTop: '12px', color: 'var(--text-secondary)' }}>
                    Add items to cart before checking out.
                </p>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                {/* ── LEFT: Forms ── */}
                <div className={styles.formSection}>

                    {/* Delivery Address */}
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>📦 Delivery Address</h2>
                        <div className={styles.grid2}>

                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>Full Name</label>
                                <input name="fullName" className={`${styles.input} ${errors.fullName ? styles.error : ''}`}
                                    placeholder="Vidya Sharma" value={address.fullName} onChange={handleChange} />
                                {errors.fullName && <p className={styles.errorMsg}>{errors.fullName}</p>}
                            </div>

                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>Phone Number</label>
                                <input name="phone" className={`${styles.input} ${errors.phone ? styles.error : ''}`}
                                    placeholder="10-digit number" value={address.phone} onChange={handleChange} />
                                {errors.phone && <p className={styles.errorMsg}>{errors.phone}</p>}
                            </div>

                            <div className={`${styles.fieldGroup} ${styles.full}`}>
                                <label className={styles.label}>Street Address</label>
                                <input name="street" className={`${styles.input} ${errors.street ? styles.error : ''}`}
                                    placeholder="House No., Building, Street, Area" value={address.street} onChange={handleChange} />
                                {errors.street && <p className={styles.errorMsg}>{errors.street}</p>}
                            </div>

                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>City</label>
                                <input name="city" className={`${styles.input} ${errors.city ? styles.error : ''}`}
                                    placeholder="Mumbai" value={address.city} onChange={handleChange} />
                                {errors.city && <p className={styles.errorMsg}>{errors.city}</p>}
                            </div>

                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>State</label>
                                <select name="state" className={`${styles.select} ${errors.state ? styles.error : ''}`}
                                    value={address.state} onChange={handleChange}>
                                    <option value="">Select State</option>
                                    {['Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra',
                                        'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'
                                    ].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                {errors.state && <p className={styles.errorMsg}>{errors.state}</p>}
                            </div>

                            <div className={styles.fieldGroup}>
                                <label className={styles.label}>Pincode</label>
                                <input name="pincode" className={`${styles.input} ${errors.pincode ? styles.error : ''}`}
                                    placeholder="6-digit pincode" value={address.pincode} onChange={handleChange} />
                                {errors.pincode && <p className={styles.errorMsg}>{errors.pincode}</p>}
                            </div>

                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>💳 Payment Method</h2>
                        <div className={styles.paymentOptions}>
                            {PAYMENT_METHODS.map(method => (
                                <label
                                    key={method.id}
                                    className={`${styles.paymentOption} ${payment === method.id ? styles.selected : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name="payment"
                                        value={method.id}
                                        checked={payment === method.id}
                                        onChange={() => setPayment(method.id)}
                                    />
                                    <span className={styles.payIcon}>●</span>
                                    <div>
                                        <p className={styles.paymentLabel}>{method.label}</p>
                                        <p className={styles.paymentDesc}>{method.desc}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                </div>

                {/* ── RIGHT: Order Summary ── */}
                <div className={styles.summary}>
                    <div className={styles.summaryCard}>
                        <h2 className={styles.summaryTitle}>
                            Order Summary ({cartCount} items)
                        </h2>

                        {cartItems.map(item => (
                            <div key={item.id} className={styles.summaryItem}>
                                <div className={styles.summaryItemImg}>
                                    {item.primary_image
                                        ? <img src={item.primary_image} alt={item.name} />
                                        : <span style={{ fontSize: '1.2rem', color: 'var(--border-dark)' }}>□</span>
                                    }
                                </div>
                                <p className={styles.summaryItemName}>
                                    {item.name} × {item.quantity}
                                </p>
                                <span className={styles.summaryItemPrice}>
                                    ₹{(item.price * item.quantity).toLocaleString()}
                                </span>
                            </div>
                        ))}

                        <hr className={styles.divider} />

                        <div className={styles.totalRow}>
                            <span>Subtotal</span>
                            <span>₹{cartTotal.toLocaleString()}</span>
                        </div>
                        <div className={styles.totalRow}>
                            <span>Delivery</span>
                            <span style={{ color: deliveryCharge === 0 ? 'var(--success)' : 'inherit' }}>
                                {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                            </span>
                        </div>

                        <hr className={styles.divider} />

                        <div className={styles.grandTotal}>
                            <span>Total</span>
                            <span>₹{finalTotal.toLocaleString()}</span>
                        </div>
                    </div>

                    <button
                        className={styles.placeOrderBtn}
                        onClick={handlePlaceOrder}
                        disabled={loading}
                    >
                        {loading ? 'Placing Order...' : 'Place Order →'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default Checkout;
