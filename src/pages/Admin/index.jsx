import { useState, useEffect } from "react";
import supabase from "../../services/supabase";
import styles from "./Admin.module.css";

const STATS = [
    { icon: '📦', label: 'Total Orders',    value: '1,284',  color: 'blue'   },
    { icon: '💰', label: 'Revenue',          value: '₹4.2L',  color: 'green'  },
    { icon: '🛍️', label: 'Products',         value: '16',     color: 'orange' },
    { icon: '👥', label: 'Customers',        value: '892',    color: 'red'    },
];

const PRODUCTS = [
    { id: 1,  emoji: '🎧', name: 'Wireless Headphones',      category: 'Electronics', price: 1299, stock: 45  },
    { id: 2,  emoji: '👟', name: 'Running Shoes Pro',         category: 'Sports',      price: 899,  stock: 32  },
    { id: 3,  emoji: '🥻', name: 'Cotton Casual Saree',       category: 'Clothing',    price: 499,  stock: 78  },
    { id: 4,  emoji: '⌚', name: 'Smart Watch Series 5',      category: 'Electronics', price: 2499, stock: 12  },
    { id: 5,  emoji: '📗', name: 'The Alchemist',             category: 'Books',       price: 199,  stock: 200 },
    { id: 7,  emoji: '🧴', name: 'Face Serum Vitamin C',      category: 'Beauty',      price: 349,  stock: 64  },
    { id: 10, emoji: '🫙', name: 'Air Fryer 4L',              category: 'Home',        price: 2999, stock: 8   },
    { id: 14, emoji: '📘', name: 'JavaScript: The Good Parts',category: 'Books',       price: 399,  stock: 150 },
];

const RECENT_ORDERS = [
    { id: 'SV847291', amount: 2847, status: 'delivered', statusLabel: 'Delivered' },
    { id: 'SV612048', amount: 2999, status: 'shipped',   statusLabel: 'Shipped'   },
    { id: 'SV509173', amount: 1497, status: 'processing',statusLabel: 'Processing'},
    { id: 'SV398210', amount: 699,  status: 'delivered', statusLabel: 'Delivered' },
    { id: 'SV274610', amount: 3598, status: 'shipped',   statusLabel: 'Shipped'   },
];

const Admin = () => {
    const [products, setProducts] = useState([]);
    const [stats, setStats]       = useState({
        orders: 0, revenue: 0, products: 0, customers: 0
    });
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('products');


    useEffect(() => {
        const fetchData = async () => {
            // Fetch products
            const { data: productsData } = await supabase
                .from('products')
                .select('*')
                .order('id');

            // Fetch order stats
            const { data: ordersData } = await supabase
                .from('orders')
                .select(`
                    id, total, status, created_at, payment_method,
                    profiles ( full_name ),
                    order_items ( quantity, products ( name, emoji ) )
                `)
                .order('created_at', { ascending: false })
                .limit(20);
            setOrders(ordersData || []);

            // Fetch customer count
            const { count } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            setProducts(productsData || []);
            setStats({
                orders: ordersData?.length || 0,
                revenue: ordersData?.reduce((sum, o) => sum + o.total, 0) || 0,
                products: productsData?.length || 0,
                customers: customerCount || 0,
            });
            setLoading(false);
        };

        fetchData();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete this product?')) {
            await supabase.from('products').delete().eq('id', id);
            setProducts(prev => prev.filter(p => p.id !== id));
        }
    };

    const formatRevenue = (amount) => {
        if (amount >= 100000) return `₹${(amount/100000).toFixed(1)}L`;
        if (amount >= 1000)   return `₹${(amount/1000).toFixed(1)}k`;
        return `₹${amount}`;
    };

    const handleStatusChange = async (orderId, newStatus) => {
        await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);

        setOrders(prev =>
            prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
        );
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.pageTitle}>🛠️ Admin Dashboard</h1>
                <div className={styles.tabs}>
                    <button
                        className={`${styles.tab} ${activeTab === 'products' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('products')}
                    >
                        📦 Products
                    </button>
                    <button
                        className={`${styles.tab} ${activeTab === 'orders' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        🧾 Orders
                    </button>
                </div>
                {/* ── STATS ── */}
                <div className={styles.statsGrid}>
                    {[
                        { icon: '📦', label: 'Total Orders',  value: stats.orders,              color: 'blue'   },
                        { icon: '💰', label: 'Revenue',        value: formatRevenue(stats.revenue), color: 'green'  },
                        { icon: '🛍️', label: 'Products',       value: stats.products,            color: 'orange' },
                        { icon: '👥', label: 'Customers',      value: stats.customers,           color: 'red'    },
                    ].map(stat => (
                        <div key={stat.label} className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                                {stat.icon}
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statValue}>{stat.value}</span>
                                <p className={styles.statLabel}>{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── MAIN GRID ── */}
                {activeTab === 'products' && (
                    <div className={styles.mainGrid}>

                        {/* Products Table */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h2 className={styles.cardTitle}>📦 Products</h2>
                                <button className={styles.addBtn}>+ Add Product</button>
                            </div>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <td>
                                                <div className={styles.productCell}>
                                                    <div className={styles.productThumb}>{p.emoji}</div>
                                                    {p.name}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={styles.catBadge}>{p.category}</span>
                                            </td>
                                            <td>₹{p.price.toLocaleString()}</td>
                                            <td>{p.stock}</td>
                                            <td>
                                                <button className={styles.editBtn}>Edit</button>
                                                <button
                                                    className={styles.deleteBtn}
                                                    onClick={() => handleDelete(p.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Recent Orders */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h2 className={styles.cardTitle}>🧾 Recent Orders</h2>
                            </div>
                            <div className={styles.orderList}>
                                {RECENT_ORDERS.map(order => (
                                    <div key={order.id} className={styles.orderRow}>
                                        <p className={styles.orderRowId}>#{order.id}</p>
                                        <span className={`${styles.miniStatus} ${styles[order.status]}`}>
                                            {order.statusLabel}
                                        </span>
                                        <p className={styles.orderRowAmt}>
                                            ₹{order.amount.toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>All Orders</h2>
                        </div>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Update</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => (
                                    <tr key={order.id}>
                                        <td>#{order.id.slice(0,8).toUpperCase()}</td>
                                        <td>{order.profiles?.full_name || 'Guest'}</td>
                                        <td>{order.order_items?.length || 0} items</td>
                                        <td>₹{order.total.toLocaleString()}</td>
                                        <td>
                                            <span className={`${styles.catBadge}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                style={{ fontSize:'0.8rem', padding:'4px 8px', borderRadius:'6px', border:'1px solid var(--border)', cursor:'pointer' }}
                                            >
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                
            </div>
        </div>
    );
};
export default Admin;
