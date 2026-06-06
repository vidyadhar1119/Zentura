import { createContext, useContext, useState, useEffect } from "react";
import supabase from "../services/supabase";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cartItems, setCartItems]       = useState([]);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [cartLoading, setCartLoading]   = useState(false);

    // ─────────────────────────────────────
    // CART LOGIC
    // ─────────────────────────────────────

    // Load cart whenever user changes (login/logout)
    useEffect(() => {
        if (user) {
            fetchCartFromDB();
            fetchWishlistFromDB();
        } else {
            // Guest: load from localStorage
            const saved = localStorage.getItem('shopvibe_cart');
            setCartItems(saved ? JSON.parse(saved) : []);
            setWishlistItems([]);
        }
    }, [user]);

    // Save guest cart to localStorage whenever it changes
    useEffect(() => {
        if (!user) {
            localStorage.setItem('shopvibe_cart', JSON.stringify(cartItems));
        }
    }, [cartItems, user]);

    // Fetch cart from Supabase (logged in users)
    const fetchCartFromDB = async () => {
        setCartLoading(true);
        const { data, error } = await supabase
            .from('cart')
            .select('*, products(*)')
            .eq('user_id', user.id);

        if (!error && data) {
            // Flatten: merge cart quantity with product details
            const items = data.map(row => ({
                ...row.products,
                quantity: row.quantity,
                cartRowId: row.id,
            }));
            setCartItems(items);
        }
        setCartLoading(false);
    };

    const addToCart = async (product, quantity = 1) => {
        if (user) {
            // Logged in: save to database
            const existing = cartItems.find(item => item.id === product.id);

            if (existing) {
                // Update quantity in DB
                await supabase
                    .from('cart')
                    .update({ quantity: existing.quantity + quantity })
                    .eq('user_id', user.id)
                    .eq('product_id', product.id);
            } else {
                // Insert new row
                await supabase
                    .from('cart')
                    .insert({ user_id: user.id, product_id: product.id, quantity });
            }
            // Refresh cart from DB to get latest
            fetchCartFromDB();
        } else {
            // Guest: save to localStorage via state
            setCartItems(prev => {
                const existing = prev.find(item => item.id === product.id);
                if (existing) {
                    return prev.map(item =>
                        item.id === product.id
                            ? { ...item, quantity: item.quantity + quantity }
                            : item
                    );
                }
                return [...prev, { ...product, quantity }];
            });
        }
    };

    const removeFromCart = async (productId) => {
        if (user) {
            await supabase
                .from('cart')
                .delete()
                .eq('user_id', user.id)
                .eq('product_id', productId);
            fetchCartFromDB();
        } else {
            setCartItems(prev => prev.filter(item => item.id !== productId));
        }
    };

    const updateQuantity = async (productId, newQty) => {
        if (newQty < 1) {
            removeFromCart(productId);
            return;
        }
        if (user) {
            await supabase
                .from('cart')
                .update({ quantity: newQty })
                .eq('user_id', user.id)
                .eq('product_id', productId);
            fetchCartFromDB();
        } else {
            setCartItems(prev =>
                prev.map(item =>
                    item.id === productId ? { ...item, quantity: newQty } : item
                )
            );
        }
    };

    const clearCart = async () => {
        if (user) {
            await supabase
                .from('cart')
                .delete()
                .eq('user_id', user.id);
        }
        setCartItems([]);
        localStorage.removeItem('shopvibe_cart');
    };

    // ─────────────────────────────────────
    // WISHLIST LOGIC
    // ─────────────────────────────────────

    const fetchWishlistFromDB = async () => {
        const { data, error } = await supabase
            .from('wishlist')
            .select('*, products(*)')
            .eq('user_id', user.id);

        if (!error && data) {
            const items = data.map(row => ({
                ...row.products,
                wishlistRowId: row.id,
            }));
            setWishlistItems(items);
        }
    };

    const toggleWishlist = async (product) => {
        if (!user) {
            // Not logged in — redirect handled in component
            return;
        }
        const exists = wishlistItems.find(item => item.id === product.id);
        if (exists) {
            await supabase
                .from('wishlist')
                .delete()
                .eq('user_id', user.id)
                .eq('product_id', product.id);
        } else {
            await supabase
                .from('wishlist')
                .insert({ user_id: user.id, product_id: product.id });
        }
        fetchWishlistFromDB();
    };

    const isInWishlist = (productId) => {
        return wishlistItems.some(item => item.id === productId);
    };

    // ─────────────────────────────────────
    // COMPUTED VALUES
    // ─────────────────────────────────────

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            wishlistItems,
            cartLoading,
            addToCart,
            removeFromCart,
            updateQuantity,
            toggleWishlist,
            isInWishlist,
            clearCart,
            cartCount,
            cartTotal,
            user,
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    return useContext(CartContext);
};
