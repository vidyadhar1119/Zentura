import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Login.module.css";

const Login = () => {
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState('');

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

                    <Link to="#" className={styles.forgotLink}>Forgot password?</Link>

                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className={styles.divider}>or</div>
                <p className={styles.switchLink}>
                    New to Zentura? <Link to="/register">Create account</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
