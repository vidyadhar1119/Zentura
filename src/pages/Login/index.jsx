import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import supabase from "../../services/supabase";
import styles from "./Login.module.css";

const Login = () => {
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');

    const [forgotMode, setForgotMode] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotSent, setForgotSent] = useState(false);
    const [forgotLoading, setForgotLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        if (serverError) setServerError('');
    };

    const validate = () => {
        const newErrors = {};
        if (!form.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
        if (!form.password) newErrors.password = 'Password is required';
        else if (form.password.length < 6) newErrors.password = 'Minimum 6 characters';
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        const { error } = await signIn(form.email, form.password);
        setLoading(false);

        if (error) {
            setServerError(error.message);
        } else {
            navigate('/account');
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        if (!forgotEmail.trim()) {
            setServerError('Please enter your email address');
            return;
        }
        setForgotLoading(true);
        setServerError('');

        const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        setForgotLoading(false);
        if (error) {
            setServerError(error.message);
        } else {
            setForgotSent(true);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.card}>

                <div className={styles.logo}>
                    ZENTURA
                </div>
                <p className={styles.subtitle}>The Peak Shopping Experience</p>

                <h1 className={styles.title}>Sign In</h1>

                {serverError && (
                    <div className={styles.serverError}>
                        ⚠️ {serverError}
                    </div>
                )}

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="email">Email Address</label>
                        <input
                            id="email" name="email" type="email"
                            className={`${styles.input} ${errors.email ? styles.error : ''}`}
                            placeholder="you@example.com"
                            value={form.email} onChange={handleChange}
                        />
                        {errors.email && <p className={styles.errorMsg}>{errors.email}</p>}
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label} htmlFor="password">Password</label>
                        <input
                            id="password" name="password" type="password"
                            className={`${styles.input} ${errors.password ? styles.error : ''}`}
                            placeholder="••••••••"
                            value={form.password} onChange={handleChange}
                        />
                        {errors.password && <p className={styles.errorMsg}>{errors.password}</p>}
                    </div>

                    <button
                        type="button"
                        className={styles.forgotLink}
                        onClick={() => { setForgotMode(true); setServerError(''); }}
                    >
                        Forgot password?
                    </button>

                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className={styles.divider}>or</div>
                <p className={styles.switchLink}>
                    New to Zentura? <Link to="/register">Create account</Link>
                </p>

                {/* Forgot Password Modal */}
                {forgotMode && (
                    <div style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 999,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '20px'
                    }}>
                        <div style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            padding: '32px',
                            width: '100%',
                            maxWidth: '400px',
                            boxShadow: 'var(--shadow-lg)'
                        }}>
                            {forgotSent ? (
                                <>
                                    <div style={{ fontSize: '2rem', marginBottom: '12px', color: 'var(--success)' }}>✓</div>
                                    <h2 style={{ color: 'var(--text)', marginBottom: '10px', fontSize: '1.1rem' }}>
                                        Reset link sent!
                                    </h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '20px' }}>
                                        Check your inbox for <strong>{forgotEmail}</strong>. Click the link in the email to reset your password.
                                    </p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '20px' }}>
                                        Don't see it? Check your spam folder.
                                    </p>
                                    <button
                                        onClick={() => { setForgotMode(false); setForgotSent(false); setForgotEmail(''); }}
                                        style={{
                                            width: '100%', padding: '11px',
                                            background: 'var(--accent)', color: '#fff',
                                            border: 'none', borderRadius: 'var(--radius-sm)',
                                            fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem'
                                        }}
                                    >
                                        Back to Sign In
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h2 style={{ color: 'var(--text)', marginBottom: '8px', fontSize: '1.1rem' }}>
                                        Reset Password
                                    </h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
                                        Enter your email and we'll send you a reset link.
                                    </p>

                                    {serverError && (
                                        <p style={{ color: 'var(--error)', fontSize: '0.82rem', marginBottom: '12px' }}>
                                            {serverError}
                                        </p>
                                    )}

                                    <form onSubmit={handleForgotPassword}>
                                        <input
                                            type="email"
                                            placeholder="you@example.com"
                                            value={forgotEmail}
                                            onChange={e => setForgotEmail(e.target.value)}
                                            style={{
                                                width: '100%', padding: '11px 14px',
                                                border: '1px solid var(--border)',
                                                borderRadius: 'var(--radius-sm)',
                                                fontSize: '0.9rem', fontFamily: 'var(--font-body)',
                                                color: 'var(--text)', background: 'var(--surface)',
                                                outline: 'none', marginBottom: '14px',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button
                                                type="button"
                                                onClick={() => { setForgotMode(false); setServerError(''); }}
                                                style={{
                                                    flex: 1, padding: '11px',
                                                    background: 'none', border: '1px solid var(--border)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    color: 'var(--text-secondary)', cursor: 'pointer',
                                                    fontSize: '0.88rem'
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={forgotLoading}
                                                style={{
                                                    flex: 1, padding: '11px',
                                                    background: 'var(--accent)', color: '#fff',
                                                    border: 'none', borderRadius: 'var(--radius-sm)',
                                                    fontWeight: 700, cursor: 'pointer',
                                                    fontSize: '0.88rem', opacity: forgotLoading ? 0.7 : 1
                                                }}
                                            >
                                                {forgotLoading ? 'Sending...' : 'Send Link'}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>

    );
};

export default Login;
