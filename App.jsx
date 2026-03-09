// Rockstar Games Link Management Platform - Round 2
// Full authentication, link management, and intense animations

const { useState, useEffect, useRef, useContext, useMemo, useCallback } = React;
const Motion = window.framerMotion || {};
const { motion, AnimatePresence } = Motion;
const LucideReact = window.LucideReact || {};
const { Copy, ExternalLink, TrendingUp, Zap, Target, AlertTriangle, CheckCircle, QrCode, User, LogOut, Edit, ToggleLeft, ToggleRight, Clock, Eye, X, Check } = LucideReact;

// Custom hook for cursor position
const useMousePosition = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const updateMousePosition = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', updateMousePosition);
        return () => window.removeEventListener('mousemove', updateMousePosition);
    }, []);

    return mousePosition;
};

// Generate unique short code
const generateShortCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// Validate URL
const isValidUrl = (string) => {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
};

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
    const [users, setUsers] = React.useState(() => {
        const saved = localStorage.getItem('rockstar-users');
        return saved ? JSON.parse(saved) : [];
    });
    const [currentUser, setCurrentUser] = React.useState(() => {
        const saved = localStorage.getItem('rockstar-currentUser');
        return saved ? JSON.parse(saved) : null;
    });
    const [links, setLinks] = React.useState(() => {
        const saved = localStorage.getItem('rockstar-links');
        return saved ? JSON.parse(saved).map(link => ({
            ...link,
            createdAt: new Date(link.createdAt),
            lastAccessed: link.lastAccessed ? new Date(link.lastAccessed) : null
        })) : [];
    });

    React.useEffect(() => {
        localStorage.setItem('rockstar-users', JSON.stringify(users));
    }, [users]);

    React.useEffect(() => {
        localStorage.setItem('rockstar-currentUser', JSON.stringify(currentUser));
    }, [currentUser]);

    React.useEffect(() => {
        localStorage.setItem('rockstar-links', JSON.stringify(links));
    }, [links]);

    const register = (username, email, password) => {
        if (users.find(u => u.username === username || u.email === email)) {
            throw new Error('User already exists');
        }
        const newUser = {
            id: Date.now().toString(),
            username,
            email,
            password, // In real app, hash
            createdAt: new Date()
        };
        setUsers(prev => [...prev, newUser]);
        setCurrentUser({ id: newUser.id, username: newUser.username, email: newUser.email });
        return newUser;
    };

    const login = (usernameOrEmail, password) => {
        const user = users.find(u => (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === password);
        if (!user) {
            throw new Error('Invalid credentials');
        }
        setCurrentUser({ id: user.id, username: user.username, email: user.email });
        return user;
    };

    const logout = () => {
        setCurrentUser(null);
    };

    const createLink = (originalUrl, clickLimit) => {
        if (!currentUser) throw new Error('Not authenticated');
        const shortCode = generateShortCode();
        const newLink = {
            id: Date.now().toString(),
            userId: currentUser.id,
            shortCode,
            originalUrl,
            destination: originalUrl,
            clicks: 0,
            clickLimit: clickLimit || null,
            isEnabled: true,
            createdAt: new Date(),
            lastAccessed: null
        };
        setLinks(prev => [...prev, newLink]);
        return newLink;
    };

    const updateLink = (id, updates) => {
        setLinks(prev => prev.map(link => link.id === id ? { ...link, ...updates } : link));
    };

    const deleteLink = (id) => {
        setLinks(prev => prev.filter(link => link.id !== id));
    };

    const incrementClicks = (id) => {
        setLinks(prev => prev.map(link =>
            link.id === id
                ? { ...link, clicks: link.clicks + 1, lastAccessed: new Date() }
                : link
        ));
    };

    const getUserLinks = () => {
        return links.filter(link => link.userId === currentUser?.id);
    };

    const getLinkByShortCode = (shortCode) => {
        return links.find(link => link.shortCode === shortCode);
    };

    const value = {
        users,
        currentUser,
        links,
        register,
        login,
        logout,
        createLink,
        updateLink,
        deleteLink,
        incrementClicks,
        getUserLinks,
        getLinkByShortCode
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => React.useContext(AuthContext);

// Modal Component
const Modal = ({ isOpen, onClose, children }) => (
    <AnimatePresence>
        {isOpen && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-gray-900 p-6 rounded-lg border border-gray-700 max-w-md w-full mx-4"
                    onClick={(e) => e.stopPropagation()}
                >
                    {children}
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

// Components
const SplashScreen = () => (
    <motion.div
        className="fixed inset-0 bg-black flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
    >
        <motion.div
            className="text-center"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
        >
            <motion.h1
                className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400 mb-4"
                animate={{
                    textShadow: [
                        "0 0 20px #00ff41",
                        "0 0 40px #00ff41",
                        "0 0 20px #00ff41"
                    ]
                }}
                transition={{ duration: 1, repeat: Infinity }}
            >
                LINK SHORTENER
            </motion.h1>
            <motion.div
                className="w-32 h-1 bg-gradient-to-r from-red-500 to-yellow-500 mx-auto"
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ duration: 1.5, delay: 0.5 }}
            />
        </motion.div>
    </motion.div>
);

const CursorEffect = ({ mousePosition }) => (
    <motion.div
        className="fixed pointer-events-none z-50 mix-blend-difference"
        animate={{
            x: mousePosition.x - 16,
            y: mousePosition.y - 16,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
    >
        <div className="w-8 h-8 border-2 border-green-400 rounded-full relative">
            <div className="absolute inset-1 border border-yellow-400 rounded-full" />
            <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-red-500 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
        </div>
    </motion.div>
);

const BackgroundEffects = () => (
    <div className="fixed inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900" />
        <motion.div
            className="absolute inset-0"
            animate={{
                backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
                duration: 20,
                repeat: Infinity,
                repeatType: "reverse",
            }}
            style={{
                backgroundImage: "radial-gradient(circle at 20% 50%, rgba(0,255,65,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,237,78,0.1) 0%, transparent 50%), radial-gradient(circle at 40% 80%, rgba(255,0,0,0.1) 0%, transparent 50%)",
                backgroundSize: "100% 100%",
            }}
        />
        <div className="absolute inset-0 bg-repeat opacity-10" style={{
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,65,0.1) 2px, rgba(0,255,65,0.1) 4px)",
        }} />
    </div>
);

const LandingPage = ({ onNavigate }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex items-center justify-center p-6"
    >
        <div className="text-center max-w-4xl">
            <motion.h1
                className="text-6xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                ROCKSTAR LINK SHORTENER
            </motion.h1>
            <motion.p
                className="text-xl text-gray-400 mb-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
            >
                Manage your links like a boss. Track clicks, set limits, control access.
            </motion.p>
            <motion.div
                className="flex gap-4 justify-center"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.6 }}
            >
                <motion.button
                    onClick={() => onNavigate('login')}
                    className="px-8 py-4 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded-lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    LOGIN
                </motion.button>
                <motion.button
                    onClick={() => onNavigate('register')}
                    className="px-8 py-4 bg-gray-700 text-white font-bold rounded-lg border border-gray-600"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    REGISTER
                </motion.button>
            </motion.div>
        </div>
    </motion.div>
);

const LoginPage = ({ onNavigate }) => {
    const { login } = useAuth();
    const [form, setForm] = React.useState({ username: '', password: '' });
    const [error, setError] = React.useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        try {
            login(form.username, form.password);
            onNavigate('dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="min-h-screen flex items-center justify-center p-6"
        >
            <motion.form
                onSubmit={handleSubmit}
                className="bg-gray-900 p-8 rounded-lg border border-gray-700 max-w-md w-full"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
            >
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400">
                    LOGIN
                </h2>
                <input
                    type="text"
                    placeholder="Username or Email"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                />
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <motion.button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    LOGIN
                </motion.button>
                <p className="text-center mt-4 text-gray-400">
                    Don't have an account? <button onClick={() => onNavigate('register')} className="text-green-400">Register</button>
                </p>
            </motion.form>
        </motion.div>
    );
};

const RegisterPage = ({ onNavigate }) => {
    const { register } = useAuth();
    const [form, setForm] = React.useState({ username: '', email: '', password: '' });
    const [error, setError] = React.useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        try {
            register(form.username, form.email, form.password);
            onNavigate('dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="min-h-screen flex items-center justify-center p-6"
        >
            <motion.form
                onSubmit={handleSubmit}
                className="bg-gray-900 p-8 rounded-lg border border-gray-700 max-w-md w-full"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
            >
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400">
                    REGISTER
                </h2>
                <input
                    type="text"
                    placeholder="Username"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                />
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <motion.button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    REGISTER
                </motion.button>
                <p className="text-center mt-4 text-gray-400">
                    Already have an account? <button onClick={() => onNavigate('login')} className="text-green-400">Login</button>
                </p>
            </motion.form>
        </motion.div>
    );
};

const Dashboard = ({ onNavigate }) => {
    const { currentUser, logout, createLink, getUserLinks, updateLink, deleteLink } = useAuth();
    const [newLink, setNewLink] = React.useState({ url: '', limit: '' });
    const [editingLink, setEditingLink] = React.useState(null);
    const [editUrl, setEditUrl] = React.useState('');
    const [copiedId, setCopiedId] = React.useState(null);

    if (!currentUser) {
        onNavigate('login');
        return null;
    }

    const userLinks = getUserLinks();
    const totalClicks = userLinks.reduce((sum, link) => sum + link.clicks, 0);
    const activeLinks = userLinks.filter(l => l.isEnabled && (!l.clickLimit || l.clicks < l.clickLimit)).length;

    const handleCreate = () => {
        if (!isValidUrl(newLink.url)) {
            alert('Please enter a valid URL');
            return;
        }
        try {
            createLink(newLink.url, newLink.limit ? parseInt(newLink.limit) : null);
            setNewLink({ url: '', limit: '' });
        } catch (err) {
            alert(err.message);
        }
    };

    const handleEdit = () => {
        if (!isValidUrl(editUrl)) {
            alert('Please enter a valid URL');
            return;
        }
        updateLink(editingLink.id, { destination: editUrl });
        setEditingLink(null);
        setEditUrl('');
    };

    const toggleEnabled = (id, isEnabled) => {
        updateLink(id, { isEnabled });
    };

    const copyToClipboard = async (shortCode) => {
        const url = `${window.location.origin}/s/${shortCode}`;
        await navigator.clipboard.writeText(url);
        setCopiedId(shortCode);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const formatTime = (date) => {
        if (!date) return 'Never';
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        return 'Just now';
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6"
        >
            <motion.header
                className="flex justify-between items-center mb-8"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
            >
                <div>
                    <motion.h1
                        className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400"
                        animate={{
                            textShadow: [
                                "0 0 20px #00ff41",
                                "0 0 40px #00ff41",
                                "0 0 20px #00ff41"
                            ]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        Welcome back, {currentUser.username}
                    </motion.h1>
                    <div className="flex gap-6 mt-4 text-sm text-gray-400">
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            {userLinks.length} links created
                        </motion.span>
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            {totalClicks} total clicks
                        </motion.span>
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            {activeLinks} active links
                        </motion.span>
                    </div>
                </div>
                <motion.button
                    onClick={() => { logout(); onNavigate('landing'); }}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-lg border border-red-400"
                    whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(255,0,0,0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <LogOut className="inline mr-2" size={18} />
                    LOGOUT
                </motion.button>
            </motion.header>

            <motion.div
                className="mb-8"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <motion.h2
                    className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-400"
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                >
                    Create New Link
                </motion.h2>
                <div className="flex gap-4 flex-wrap">
                    <motion.input
                        type="url"
                        placeholder="Enter long URL (https://...)"
                        value={newLink.url}
                        onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                        className="flex-1 min-w-64 p-4 bg-gray-900 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-green-400 focus:outline-none transition-colors"
                        whileFocus={{ scale: 1.02, borderColor: "#00ff41" }}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    />
                    <motion.input
                        type="number"
                        placeholder="Click limit (optional)"
                        value={newLink.limit}
                        onChange={(e) => setNewLink({ ...newLink, limit: e.target.value })}
                        className="w-48 p-4 bg-gray-900 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none transition-colors"
                        whileFocus={{ scale: 1.02, borderColor: "#ffed4e" }}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.7 }}
                    />
                    <motion.button
                        onClick={handleCreate}
                        disabled={!newLink.url}
                        className="px-8 py-4 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0,255,65,0.5)" }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.9 }}
                    >
                        <Zap className="inline mr-2" size={18} />
                        CREATE LINK
                    </motion.button>
                </div>
            </motion.div>

            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                {userLinks.map((link, index) => {
                    const isExpired = link.clickLimit && link.clicks >= link.clickLimit;
                    const isDisabled = !link.isEnabled;
                    const progressPercent = link.clickLimit ? Math.min((link.clicks / link.clickLimit) * 100, 100) : 0;

                    return (
                        <motion.div
                            key={link.id}
                            className={`bg-gray-900 border-2 rounded-lg p-6 relative overflow-hidden ${isDisabled ? 'border-gray-600 opacity-75' :
                                isExpired ? 'border-red-500' : 'border-gray-700'
                                }`}
                            initial={{ opacity: 0, y: 20, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: index * 0.1 + 1.2 }}
                            whileHover={{
                                scale: 1.03,
                                boxShadow: isDisabled ? "0 0 30px rgba(128,128,128,0.3)" :
                                    isExpired ? "0 0 30px rgba(255,0,0,0.3)" :
                                        "0 0 30px rgba(0,255,65,0.3)",
                                borderColor: isDisabled ? "#666" : isExpired ? "#ff0000" : "#00ff41"
                            }}
                        >
                            {/* Status Badge */}
                            <div className="absolute top-4 right-4">
                                <motion.span
                                    className={`px-3 py-1 rounded-full text-xs font-bold ${isDisabled ? 'bg-gray-600 text-gray-300' :
                                        isExpired ? 'bg-red-600 text-white' :
                                            'bg-green-600 text-white'
                                        }`}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: index * 0.1 + 1.5 }}
                                >
                                    {isDisabled ? 'INACTIVE' : isExpired ? 'EXPIRED' : 'ACTIVE'}
                                </motion.span>
                            </div>

                            {/* URL Display */}
                            <div className="mb-4">
                                <p className="text-sm text-gray-400 truncate mb-1" title={link.destination}>
                                    {link.destination}
                                </p>
                                <motion.p
                                    className="text-green-400 font-mono text-lg font-bold"
                                    whileHover={{ scale: 1.05 }}
                                >
                                    /{link.shortCode}
                                </motion.p>
                            </div>

                            {/* Click Progress */}
                            <div className="mb-4">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-400">Clicks: {link.clicks}{link.clickLimit ? `/${link.clickLimit}` : ''}</span>
                                    <span className="text-gray-500">{Math.round(progressPercent)}%</span>
                                </div>
                                {link.clickLimit && (
                                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                                        <motion.div
                                            className={`h-3 rounded-full ${progressPercent > 80 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                                                progressPercent > 50 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                                                    'bg-gradient-to-r from-green-500 to-green-600'
                                                }`}
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progressPercent}%` }}
                                            transition={{ duration: 1, delay: index * 0.1 + 1.8 }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Timestamps */}
                            <div className="text-xs text-gray-500 mb-4 space-y-1">
                                <p>Created: {formatTime(link.createdAt)}</p>
                                <p>Last accessed: {formatTime(link.lastAccessed)}</p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 flex-wrap">
                                <motion.button
                                    onClick={() => copyToClipboard(link.shortCode)}
                                    className="flex-1 py-2 px-3 bg-blue-600 text-white rounded font-bold text-sm"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    animate={copiedId === link.shortCode ? { scale: [1, 1.1, 1] } : {}}
                                >
                                    {copiedId === link.shortCode ? (
                                        <>
                                            <Check className="inline mr-1" size={14} />
                                            COPIED!
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="inline mr-1" size={14} />
                                            COPY
                                        </>
                                    )}
                                </motion.button>

                                <motion.button
                                    onClick={() => { setEditingLink(link); setEditUrl(link.destination); }}
                                    className="px-3 py-2 bg-yellow-600 text-white rounded font-bold text-sm"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Edit size={14} />
                                </motion.button>

                                <motion.button
                                    onClick={() => toggleEnabled(link.id, !link.isEnabled)}
                                    className={`px-3 py-2 rounded font-bold text-sm ${link.isEnabled ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                                        }`}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {link.isEnabled ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                                </motion.button>

                                <motion.button
                                    onClick={() => deleteLink(link.id)}
                                    className="px-3 py-2 bg-red-600 text-white rounded font-bold text-sm"
                                    whileHover={{ scale: 1.05, backgroundColor: "#ff0000" }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <X size={14} />
                                </motion.button>
                            </div>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Edit Modal */}
            <Modal isOpen={!!editingLink} onClose={() => { setEditingLink(null); setEditUrl(''); }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h3 className="text-xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-400">
                        Edit Destination URL
                    </h3>
                    <input
                        type="url"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="w-full p-3 mb-4 bg-gray-800 border border-gray-600 rounded text-white"
                        placeholder="Enter new URL"
                        autoFocus
                    />
                    <div className="flex gap-3">
                        <motion.button
                            onClick={handleEdit}
                            className="flex-1 py-2 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold rounded"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Check className="inline mr-2" size={16} />
                            UPDATE
                        </motion.button>
                        <motion.button
                            onClick={() => { setEditingLink(null); setEditUrl(''); }}
                            className="px-4 py-2 bg-gray-600 text-white rounded"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <X size={16} />
                        </motion.button>
                    </div>
                </motion.div>
            </Modal>
        </motion.div>
    );
};

const RedirectPage = ({ url, onNavigate }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex items-center justify-center"
    >
        <motion.div
            className="text-center"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <motion.div
                className="w-32 h-32 border-4 border-green-400 rounded-full mx-auto mb-8 relative"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
                <div className="absolute inset-2 border-2 border-yellow-400 rounded-full" />
                <div className="absolute inset-4 border border-red-500 rounded-full" />
            </motion.div>
            <motion.h2
                className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400 mb-4"
                animate={{
                    textShadow: [
                        "0 0 20px #00ff41",
                        "0 0 40px #00ff41",
                        "0 0 20px #00ff41"
                    ]
                }}
                transition={{ duration: 1, repeat: Infinity }}
            >
                REDIRECTING...
            </motion.h2>
            <p className="text-gray-400">Taking you to {url}</p>
        </motion.div>
    </motion.div>
);

const ErrorPage = ({ message, onNavigate }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex items-center justify-center p-6"
    >
        <motion.div
            className="text-center bg-red-900 p-8 rounded-lg border-2 border-red-500 max-w-md w-full relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ boxShadow: "0 0 50px rgba(255,0,0,0.5)" }}
        >
            {/* Animated background */}
            <motion.div
                className="absolute inset-0 opacity-20"
                animate={{
                    background: [
                        "radial-gradient(circle at 30% 30%, #ff0000 0%, transparent 70%)",
                        "radial-gradient(circle at 70% 70%, #ffed4e 0%, transparent 70%)",
                        "radial-gradient(circle at 30% 30%, #ff0000 0%, transparent 70%)"
                    ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
            />

            <motion.div
                animate={{
                    rotate: [0, -5, 5, 0],
                    scale: [1, 1.05, 1]
                }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                className="relative z-10"
            >
                <motion.h2
                    className="text-5xl font-bold text-red-400 mb-4"
                    animate={{
                        textShadow: [
                            "0 0 20px #ff0000",
                            "0 0 40px #ff0000",
                            "0 0 20px #ff0000"
                        ]
                    }}
                    transition={{ duration: 1, repeat: Infinity }}
                >
                    ERROR
                </motion.h2>
            </motion.div>

            <motion.p
                className="text-white mb-6 text-lg relative z-10"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                {message}
            </motion.p>

            <motion.button
                onClick={() => onNavigate('dashboard')}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-bold border border-red-400 relative z-10"
                whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(255,0,0,0.8)" }}
                whileTap={{ scale: 0.95 }}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
            >
                BACK TO DASHBOARD
            </motion.button>
        </motion.div>
    </motion.div>
);

const App = () => {
    const [currentView, setCurrentView] = React.useState('landing');
    const [redirectUrl, setRedirectUrl] = React.useState('');
    const [showSplash, setShowSplash] = React.useState(true);
    const mousePosition = useMousePosition();
    const { getLinkByShortCode, incrementClicks, currentUser } = useAuth();

    React.useEffect(() => {
        const timer = setTimeout(() => setShowSplash(false), 2000);
        return () => clearTimeout(timer);
    }, []);

    React.useEffect(() => {
        // Check for short link on load
        const path = window.location.pathname;
        if (path.startsWith('/s/')) {
            const shortCode = path.slice(3);
            const link = getLinkByShortCode(shortCode);
            if (link) {
                if (!link.isEnabled) {
                    setCurrentView('error');
                    setRedirectUrl('Link is inactive');
                    return;
                }
                if (link.clickLimit && link.clicks >= link.clickLimit) {
                    setCurrentView('error');
                    setRedirectUrl('Link has expired');
                    return;
                }
                incrementClicks(link.id);
                setCurrentView('redirect');
                setRedirectUrl(link.destination);
                setTimeout(() => {
                    window.location.href = link.destination;
                }, 2000);
            } else {
                setCurrentView('error');
                setRedirectUrl('Link not found');
            }
        }
    }, [getLinkByShortCode, incrementClicks]);

    const navigate = (view) => setCurrentView(view);

    const handleRedirect = (link) => {
        if (!link.isEnabled) {
            setCurrentView('error');
            setRedirectUrl('Link is inactive');
            return;
        }
        if (link.clickLimit && link.clicks >= link.clickLimit) {
            setCurrentView('error');
            setRedirectUrl('Link has expired');
            return;
        }
        setCurrentView('redirect');
        setRedirectUrl(link.destination);
        // Update clicks - in real app, this would be in context
    };

    if (showSplash) {
        return <SplashScreen />;
    }

    return (
        <AuthProvider>
            <div className="min-h-screen bg-black text-white overflow-hidden relative">
                <CursorEffect mousePosition={mousePosition} />
                <BackgroundEffects />

                <AnimatePresence mode="wait">
                    {currentView === 'landing' && <LandingPage onNavigate={navigate} />}
                    {currentView === 'login' && <LoginPage onNavigate={navigate} />}
                    {currentView === 'register' && <RegisterPage onNavigate={navigate} />}
                    {currentView === 'dashboard' && <Dashboard onNavigate={navigate} />}
                    {currentView === 'redirect' && <RedirectPage url={redirectUrl} onNavigate={navigate} />}
                    {currentView === 'error' && <ErrorPage message={redirectUrl} onNavigate={navigate} />}
                </AnimatePresence>
            </div>
        </AuthProvider>
    );
};

ReactDOM.render(<App />, document.getElementById('root'));