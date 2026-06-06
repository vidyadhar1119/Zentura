import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "../Login/Login.module.css";

const Register = () => {
    const navigate = useNavigate();
    const { signUp } = useAuth();

    const [form, setForm] = useState({
        name: '', email: '', password: '', confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        if (serverError) setServerError('');
    };

    const validate = () => {
        const newErrors = {};
        if (!form.name.trim()) newErrors.name = 'Full name is required';
        if (!form.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
        if (!form.password) newErrors.password = 'Password is required';
        else if (form.password.length < 6) newErrors.password = 'Minimum 6 characters';
        if (!form.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
        else if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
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
        const { error } = await signUp(form.email, form.password, form.name);
        setLoading(false);

        if (error) {
            setServerError(error.message);
        } else {
            setSuccess(true);
        }
    };

    if (success) {
        return (
            <div className={styles.page}>
                <div className={styles.card} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '16px', color: 'var(--success)' }}>✓</div>
                    <h2 style={{ marginBottom: '12px' }}>Check your email!</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                        We've sent a confirmation link to <strong>{form.email}</strong>.
                        Click the link to activate your account, then sign in.
                    </p>
                    <Link to="/login" className={styles.submitBtn}
                        style={{ display: 'block', marginTop: '24px', textAlign: 'center', padding: '13px', textDecoration: 'none' }}>
                        Go to Sign In
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.logo}>
                    ZENTURA
                </div>
                <p className={styles.subtitle}>The Peak Shopping Experience</p>
                <h1 className={styles.title}>Create Account</h1>

                {serverError && (
                    <div className={styles.serverError}>{serverError}</div>
                )}

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Full Name</label>
                        <input name="name" type="text"
                            className={`${styles.input} ${errors.name ? styles.error : ''}`}
                            placeholder="Vidya Sharma"
                            value={form.name} onChange={handleChange} />
                        {errors.name && <p className={styles.errorMsg}>{errors.name}</p>}
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Email Address</label>
                        <input name="email" type="email"
                            className={`${styles.input} ${errors.email ? styles.error : ''}`}
                            placeholder="you@example.com"
                            value={form.email} onChange={handleChange} />
                        {errors.email && <p className={styles.errorMsg}>{errors.email}</p>}
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Password</label>
                        <input name="password" type="password"
                            className={`${styles.input} ${errors.password ? styles.error : ''}`}
                            placeholder="Min. 6 characters"
                            value={form.password} onChange={handleChange} />
                        {errors.password && <p className={styles.errorMsg}>{errors.password}</p>}
                    </div>

                    <div className={styles.fieldGroup}>
                        <label className={styles.label}>Confirm Password</label>
                        <input name="confirmPassword" type="password"
                            className={`${styles.input} ${errors.confirmPassword ? styles.error : ''}`}
                            placeholder="Repeat your password"
                            value={form.confirmPassword} onChange={handleChange} />
                        {errors.confirmPassword && <p className={styles.errorMsg}>{errors.confirmPassword}</p>}
                    </div>

                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <div className={styles.divider}>or</div>
                <p className={styles.switchLink}>
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
