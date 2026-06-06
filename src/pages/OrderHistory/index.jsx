import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import supabase from "../../services/supabase";
import styles from "./OrderHistory.module.css";

const STATUS_CONFIG = {
    processing: { label: '⏳ Processing', className: 'processing' },
    shipped:    { label: '🚚 Shipped',    className: 'shipped'    },
    delivered:  { label: '✅ Delivered',  className: 'delivered'  },
    cancelled:  { label: '❌ Cancelled',  className: 'processing' },
};

const OrderHistory = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);

            const { data, error } = await supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (
                            id, name, emoji, image_url: product_images(image_url, is_primary)
                        )
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) {
                setError(error.message);
            } else {
                setOrders(data || []);
            }
            setLoading(false);
        };

        if (user) fetchOrders();
    }, [user]);

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    if (loading) {
        return (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', flexDirection:'column', gap:'16px' }}>
                <div style={{ width:'36px', height:'36px', border:'3px solid #e0e0e0', borderTopColor:'#2874f0', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}></div>
                <p style={{ color:'#717171' }}>Loading your orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--text-secondary)' }}>
                <p>⚠️ Failed to load orders: {error}</p>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <h1 className={styles.pageTitle}>📦 My Orders</h1>
                    <div style={{ textAlign:'center', padding:'60px 20px', background:'var(--white)', borderRadius:'10px', border:'1px solid var(--border)' }}>
                        <div style={{ fontSize:'3rem', marginBottom:'16px' }}>📦</div>
                        <h2 style={{ marginBottom:'12px' }}>No orders yet!</h2>
                        <p style={{ color:'var(--text-secondary)', marginBottom:'20px' }}>
                            Looks like you haven't placed any orders yet.
                        </p>
                        <button
                            onClick={() => navigate('/products')}
                            style={{ background:'var(--primary)', color:'white', border:'none', borderRadius:'8px', padding:'12px 28px', fontWeight:'700', cursor:'pointer' }}
                        >
                            Start Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.pageTitle}>📦 My Orders ({orders.length})</h1>

                {orders.map(order => {
                    const statusInfo = STATUS_CONFIG[order.status] || STATUS_CONFIG.processing;

                    return (
                        <div key={order.id} className={styles.orderCard}>

                            <div className={styles.orderHeader}>
                                <div>
                                    <p className={styles.orderId}>
                                        Order #{order.id.slice(0, 8).toUpperCase()}
                                    </p>
                                    <p className={styles.orderDate}>
                                        Placed on {formatDate(order.created_at)}
                                    </p>
                                </div>
                                <span className={`${styles.statusBadge} ${styles[statusInfo.className]}`}>
                                    {statusInfo.label}
                                </span>
                            </div>

                            <div className={styles.orderItems}>
                                {order.order_items.map(item => (
                                    <div key={item.id} className={styles.orderItem}>
                                        <div className={styles.itemEmoji}>
                                            {item.products?.emoji || '📦'}
                                        </div>
                                        <div className={styles.itemInfo}>
                                            <p className={styles.itemName}>
                                                {item.products?.name || 'Product'}
                                            </p>
                                            <p className={styles.itemQty}>Qty: {item.quantity}</p>
                                        </div>
                                        <span className={styles.itemPrice}>
                                            ₹{(item.price * item.quantity).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className={styles.orderFooter}>
                                <p className={styles.orderTotal}>
                                    Total: ₹{order.total.toLocaleString()}
                                </p>
                                <span style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>
                                    via {order.payment_method?.toUpperCase() || 'N/A'}
                                </span>
                            </div>

                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default OrderHistory;
