import { useAuth } from "../../context/AuthContext";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import supabase from "../../services/supabase";
import styles from "./Account.module.css";

const Account = () => {
    const { user, signOut } = useAuth();
    const { wishlistItems } = useCart();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('profile');
    const [saved, setSaved] = useState(false);

    const [profile, setProfile] = useState({
        name: user?.user_metadata?.full_name || '',
        email: user?.email || '',
        phone: '',
        city: '',
    });

    const [stats, setStats] = useState({
        totalOrders: 0,
        totalSpent: 0,
    });

    // Fetch profile from DB
    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return;
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (data) {
                setProfile({
                    name: data.full_name || user?.user_metadata?.full_name || '',
                    email: user.email,
                    phone: data.phone || '',
                    city: data.city || '',
                });
            }
        };

        const fetchStats = async () => {
            if (!user) return;
            const { data } = await supabase
                .from('orders')
                .select('total')
                .eq('user_id', user.id);

            if (data) {
                setStats({
                    totalOrders: data.length,
                    totalSpent: data.reduce((sum, o) => sum + o.total, 0),
                });
            }
        };

        fetchProfile();
        fetchStats();
    }, [user]);

    // Added handleChange function to update the form fields
    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile((prevProfile) => ({
            ...prevProfile,
            [name]: value,
        }));
    };

    const handleSave = async () => {
        const { error } = await supabase
            .from('profiles')
            .update({
                full_name: profile.name,
                phone: profile.phone,
                city: profile.city,
            })
            .eq('id', user.id);

        if (!error) {
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        }
    };

    const initials = profile.name
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                {/* ── LEFT: Profile Sidebar ── */}
                <aside className={styles.profileCard}>
                    <div className={styles.avatar}>{initials}</div>
                    <p className={styles.userName}>{profile.name}</p>
                    <p className={styles.userEmail}>{profile.email}</p>

                    <nav className={styles.sideNav}>
                        {[
                            { id: 'profile', label: 'My Profile' },
                            { id: 'stats', label: 'My Stats' },
                        ].map(item => (
                            <button
                                key={item.id}
                                className={styles.sideLink}
                                style={activeSection === item.id ? { background: 'var(--accent-muted)', color: 'var(--accent)', fontWeight: 700 } : {}}
                                onClick={() => setActiveSection(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}

                        <Link to="/account/orders" className={styles.sideLink}>
                            My Orders
                        </Link>
                        <Link to="/wishlist" className={styles.sideLink}>
                            Wishlist
                        </Link>
                        <button
                            className={`${styles.sideLink} ${styles.sideLinkDanger}`}
                            onClick={async () => {
                                await signOut();
                                navigate('/');
                            }}
                        >
                            Logout
                        </button>
                    </nav>
                </aside>

                {/* ── RIGHT: Content ── */}
                <div className={styles.content}>

                    {activeSection === 'profile' && (
                        <div className={styles.sectionCard}>
                            <h2 className={styles.sectionTitle}>My Profile</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                <div className={styles.fieldGroup}>
                                    <label className={styles.label}>Full Name</label>
                                    <input className={styles.input} name="name"
                                        value={profile.name} onChange={handleChange} />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label className={styles.label}>Phone Number</label>
                                    <input className={styles.input} name="phone"
                                        value={profile.phone} onChange={handleChange} />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label className={styles.label}>Email Address</label>
                                    <input className={styles.input} name="email"
                                        value={profile.email} onChange={handleChange} />
                                </div>
                                <div className={styles.fieldGroup}>
                                    <label className={styles.label}>City</label>
                                    <input className={styles.input} name="city"
                                        value={profile.city} onChange={handleChange} />
                                </div>
                            </div>
                            <button className={styles.saveBtn} onClick={handleSave} style={{ marginTop: '16px' }}>
                                {saved ? 'Saved!' : 'Save Changes'}
                            </button>
                        </div>
                    )}

                    {activeSection === 'stats' && (
                        <div className={styles.sectionCard}>
                            <h2 className={styles.sectionTitle}>My Stats</h2>
                            <div className={styles.statsRow}>
                                <div className={styles.statCard}>
                                    <span className={styles.statNum}>{stats.totalOrders}</span>
                                    <p className={styles.statLabel}>Total Orders</p>
                                </div>
                                <div className={styles.statCard}>
                                    <span className={styles.statNum}>{wishlistItems.length}</span>
                                    <p className={styles.statLabel}>Wishlisted</p>
                                </div>
                                <div className={styles.statCard}>
                                    <span className={styles.statNum}>
                                        ₹{(stats.totalSpent / 1000).toFixed(1)}k
                                    </span>
                                    <p className={styles.statLabel}>Total Spent</p>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Account;