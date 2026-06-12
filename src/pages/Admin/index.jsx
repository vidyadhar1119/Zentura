import { useState, useEffect } from "react";
import supabase from "../../services/supabase";
import CsvUploader from "../../components/CsvUploader/CsvUploader";
import styles from "./Admin.module.css";

const STATS = [
    { icon: '📦', label: 'Total Orders', value: '1,284', color: 'blue' },
    { icon: '💰', label: 'Revenue', value: '₹4.2L', color: 'green' },
    { icon: '🛍️', label: 'Products', value: '16', color: 'orange' },
    { icon: '👥', label: 'Customers', value: '892', color: 'red' },
];

const PRODUCTS = [
    { id: 1, emoji: '🎧', name: 'Wireless Headphones', category: 'Electronics', price: 1299, stock: 45 },
    { id: 2, emoji: '👟', name: 'Running Shoes Pro', category: 'Sports', price: 899, stock: 32 },
    { id: 3, emoji: '🥻', name: 'Cotton Casual Saree', category: 'Clothing', price: 499, stock: 78 },
    { id: 4, emoji: '⌚', name: 'Smart Watch Series 5', category: 'Electronics', price: 2499, stock: 12 },
    { id: 5, emoji: '📗', name: 'The Alchemist', category: 'Books', price: 199, stock: 200 },
    { id: 7, emoji: '🧴', name: 'Face Serum Vitamin C', category: 'Beauty', price: 349, stock: 64 },
    { id: 10, emoji: '🫙', name: 'Air Fryer 4L', category: 'Home', price: 2999, stock: 8 },
    { id: 14, emoji: '📘', name: 'JavaScript: The Good Parts', category: 'Books', price: 399, stock: 150 },
];

const RECENT_ORDERS = [
    { id: 'SV847291', amount: 2847, status: 'delivered', statusLabel: 'Delivered' },
    { id: 'SV612048', amount: 2999, status: 'shipped', statusLabel: 'Shipped' },
    { id: 'SV509173', amount: 1497, status: 'processing', statusLabel: 'Processing' },
    { id: 'SV398210', amount: 699, status: 'delivered', statusLabel: 'Delivered' },
    { id: 'SV274610', amount: 3598, status: 'shipped', statusLabel: 'Shipped' },
];

const Admin = () => {
    const [products, setProducts] = useState([]);
    const [stats, setStats] = useState({
        orders: 0, revenue: 0, products: 0, customers: 0
    });
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('products');
    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null); // null = Add mode, object = Edit mode
    const [saving, setSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState('');

    // Form fields
    const [form, setForm] = useState({
        name: '',
        category: 'electronics',
        price: '',
        original_price: '',
        stock: '',
        rating: '',
        reviews: '',
        badge: '',
        description: '',
    });
    // Multi-image state: each entry = { file, preview, existing }
    const [imageFiles, setImageFiles] = useState([]);
    // existing images already saved in DB (used in edit mode)
    const [existingImages, setExistingImages] = useState([]);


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
                customers: count || 0,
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
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
        if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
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

    // Opens modal — either blank (Add) or pre-filled (Edit)
    const openModal = async (product = null) => {
        if (product) {
            setForm({
                name: product.name || '',
                category: product.category || 'electronics',
                price: product.price || '',
                original_price: product.original_price || '',
                stock: product.stock || '',
                rating: product.rating || '',
                reviews: product.reviews || '',
                badge: product.badge || '',
                description: product.description || '',
            });
            setEditProduct(product);
            // Fetch all existing images for this product
            const { data: imgs } = await supabase
                .from('product_images')
                .select('id, image_url, is_primary')
                .eq('product_id', product.id);
            setExistingImages(imgs || []);
        } else {
            setForm({
                name: '', category: 'electronics', price: '',
                original_price: '', stock: '', rating: '',
                reviews: '', badge: '', description: '',
            });
            setEditProduct(null);
            setExistingImages([]);
        }
        setImageFiles([]);
        setShowModal(true);
    };

    // User picks new images — append to list
    const handleImagePick = (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        const newEntries = files.map(file => ({
            file,
            preview: URL.createObjectURL(file),
        }));
        setImageFiles(prev => [...prev, ...newEntries]);
        // reset input so same file can be picked again
        e.target.value = '';
    };

    // Remove a newly picked image (not yet uploaded)
    const removeNewImage = (index) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Remove an already-saved existing image from DB
    const removeExistingImage = async (imgId) => {
        await supabase.from('product_images').delete().eq('id', imgId);
        setExistingImages(prev => prev.filter(img => img.id !== imgId));
    };

    // Save product (Add or Edit) — uploads ALL new images
    const handleSave = async () => {
        if (!form.name || !form.price) {
            alert('Name and Price are required');
            return;
        }
        setSaving(true);

        try {
            const productData = {
                name: form.name.trim(),
                category: form.category,
                price: Number(form.price),
                original_price: form.original_price ? Number(form.original_price) : null,
                stock: Number(form.stock) || 0,
                rating: Number(form.rating) || 4.0,
                reviews: Number(form.reviews) || 0,
                badge: form.badge.trim() || null,
                description: form.description.trim() || null,
            };

            let productId;

            if (editProduct) {
                const { error } = await supabase
                    .from('products').update(productData).eq('id', editProduct.id);
                if (error) throw error;
                productId = editProduct.id;
            } else {
                const { data: newProduct, error } = await supabase
                    .from('products').insert(productData).select().single();
                if (error) throw error;
                productId = newProduct.id;
            }

            // Upload all new images one by one
            if (imageFiles.length > 0) {
                setUploadProgress(`Uploading 0/${imageFiles.length} images...`);
                const isFirstBatch = existingImages.length === 0;

                for (let i = 0; i < imageFiles.length; i++) {
                    const { file } = imageFiles[i];
                    const fileExt = file.name.split('.').pop();
                    const fileName = `${productId}-${Date.now()}-${i}.${fileExt}`;

                    const { error: upErr } = await supabase.storage
                        .from('product-images')
                        .upload(fileName, file, { upsert: true });
                    if (upErr) throw upErr;

                    const { data: urlData } = supabase.storage
                        .from('product-images').getPublicUrl(fileName);

                    // First image of a brand-new product is primary
                    const isPrimary = isFirstBatch && i === 0;
                    await supabase.from('product_images').insert({
                        product_id: productId,
                        image_url: urlData.publicUrl,
                        is_primary: isPrimary,
                    });

                    setUploadProgress(`Uploading ${i + 1}/${imageFiles.length} images...`);
                }
            }

            // Refresh products list
            const { data: refreshed } = await supabase.from('products').select('*').order('id');
            setProducts(refreshed || []);
            setShowModal(false);
            setUploadProgress('');

        } catch (err) {
            alert('Error saving: ' + err.message);
        } finally {
            setSaving(false);
            setUploadProgress('');
        }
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
                    <button
                        className={`${styles.tab} ${activeTab === 'csv' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('csv')}
                    >
                        📂 CSV Import
                    </button>
                </div>
                {/* ── STATS ── */}
                <div className={styles.statsGrid}>
                    {[
                        { icon: '📦', label: 'Total Orders', value: stats.orders, color: 'blue' },
                        { icon: '💰', label: 'Revenue', value: formatRevenue(stats.revenue), color: 'green' },
                        { icon: '🛍️', label: 'Products', value: stats.products, color: 'orange' },
                        { icon: '👥', label: 'Customers', value: stats.customers, color: 'red' },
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
                                <button className={styles.addBtn} onClick={() => openModal()}>
                                    + Add Product
                                </button>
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
                                                <button className={styles.editBtn} onClick={() => openModal(p)}>
                                                    Edit
                                                </button>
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
                                        <td>#{order.id.slice(0, 8).toUpperCase()}</td>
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
                                                style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border)', cursor: 'pointer' }}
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
                {activeTab === 'csv' && (
                    <div className={styles.card}>
                        <CsvUploader onDone={() => {
                            // Refresh products list after import
                            supabase.from('products').select('*').order('id')
                                .then(({ data }) => setProducts(data || []));
                        }} />
                    </div>
                )}

                {/* ── ADD/EDIT PRODUCT MODAL ── */}
                {showModal && (
                    <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                        <div className={styles.modal} onClick={e => e.stopPropagation()}>

                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>
                                    {editProduct ? 'Edit Product' : 'Add New Product'}
                                </h2>
                                <button className={styles.modalClose} onClick={() => setShowModal(false)}>✕</button>
                            </div>

                            <div className={styles.modalBody}>

                                {/* ── IMAGES SECTION ── */}
                                <div className={styles.imagesSection}>
                                    <p className={styles.imagesSectionLabel}>
                                        Product Images
                                        <span className={styles.imagesSectionHint}>
                                            First image will be the primary (main) image
                                        </span>
                                    </p>

                                    <div className={styles.imagesGrid}>
                                        {/* Already saved images (edit mode) */}
                                        {existingImages.map((img) => (
                                            <div key={img.id} className={styles.imageTile}>
                                                <img src={img.image_url} alt="product" className={styles.imageTileImg} />
                                                {img.is_primary && (
                                                    <span className={styles.primaryBadge}>Primary</span>
                                                )}
                                                <button
                                                    className={styles.imageTileRemove}
                                                    onClick={() => removeExistingImage(img.id)}
                                                    title="Remove image"
                                                >✕</button>
                                            </div>
                                        ))}

                                        {/* Newly picked images (not yet uploaded) */}
                                        {imageFiles.map((entry, idx) => (
                                            <div key={idx} className={styles.imageTile}>
                                                <img src={entry.preview} alt="new" className={styles.imageTileImg} />
                                                <span className={styles.newBadge}>New</span>
                                                <button
                                                    className={styles.imageTileRemove}
                                                    onClick={() => removeNewImage(idx)}
                                                    title="Remove"
                                                >✕</button>
                                            </div>
                                        ))}

                                        {/* Add Image button tile */}
                                        <label className={styles.addImageTile}>
                                            <span className={styles.addImageIcon}>+</span>
                                            <span className={styles.addImageText}>Add Images</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                style={{ display: 'none' }}
                                                onChange={handleImagePick}
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* Form Fields */}
                                <div className={styles.formGrid}>
                                    <div className={styles.formField}>
                                        <label>Product Name *</label>
                                        <input
                                            value={form.name}
                                            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                                            placeholder="e.g. Wireless Headphones"
                                        />
                                    </div>

                                    <div className={styles.formField}>
                                        <label>Category *</label>
                                        <select
                                            value={form.category}
                                            onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                                        >
                                            <option value="electronics">Electronics</option>
                                            <option value="clothing">Clothing</option>
                                            <option value="books">Books</option>
                                            <option value="sports">Sports</option>
                                            <option value="beauty">Beauty</option>
                                            <option value="home">Home & Kitchen</option>
                                            <option value="toys">Toys</option>
                                        </select>
                                    </div>

                                    <div className={styles.formField}>
                                        <label>Price (₹) *</label>
                                        <input
                                            type="number"
                                            value={form.price}
                                            onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                                            placeholder="999"
                                        />
                                    </div>

                                    <div className={styles.formField}>
                                        <label>Original Price (₹)</label>
                                        <input
                                            type="number"
                                            value={form.original_price}
                                            onChange={e => setForm(p => ({ ...p, original_price: e.target.value }))}
                                            placeholder="1499"
                                        />
                                    </div>

                                    <div className={styles.formField}>
                                        <label>Stock</label>
                                        <input
                                            type="number"
                                            value={form.stock}
                                            onChange={e => setForm(p => ({ ...p, stock: e.target.value }))}
                                            placeholder="50"
                                        />
                                    </div>

                                    <div className={styles.formField}>
                                        <label>Badge (optional)</label>
                                        <input
                                            value={form.badge}
                                            onChange={e => setForm(p => ({ ...p, badge: e.target.value }))}
                                            placeholder="e.g. Best Seller"
                                        />
                                    </div>

                                    <div className={styles.formField} style={{ gridColumn: '1 / -1' }}>
                                        <label>Description</label>
                                        <textarea
                                            value={form.description}
                                            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                            placeholder="Short product description..."
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.modalFooter}>
                                {uploadProgress && <span className={styles.uploadStatus}>{uploadProgress}</span>}
                                <button className={styles.cancelBtn} onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                                    {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
                                </button>
                            </div>

                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
export default Admin;
