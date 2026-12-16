import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs
} from 'firebase/firestore';
import {
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Check,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Edit3,
  Copy,
  ExternalLink,
  MessageCircle,
  Lock,
  LogOut,
  Package,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Truck,
  Settings,
  LayoutDashboard,
  Search,
  ChevronRight,
  SlidersHorizontal,
  QrCode,
  Upload,
  Phone,
  Mail,
  MapPin,
  Instagram,
  User,
  Heart,
  PackageCheck,
  MapPinned,
  ChevronDown,
  SearchCheck,
  XCircle
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION & CONFIGURATION
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      apiKey: "demo-key",
      authDomain: "demo.firebaseapp.com",
      projectId: "demo-project"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'zova-luxury-streetwear';
const AUTHORIZED_ADMIN_EMAIL = 'devxenyt@gmail.com';

// ============================================================================
// DEFAULT SEED DATA (Luxury Oversized Streetwear Catalog & Brand Config)
// ============================================================================
const DEFAULT_SETTINGS = {
  brandName: 'ZOVA',
  tagline: 'ARCHITECTURAL OVERSIZED STREETWEAR',
  heroTitle: 'SILHOUETTES IN CONCRETE & SAND',
  heroSubtitle: 'Heavyweight 320 GSM drop-shoulder tees and 14oz raw selvedge baggy denim engineered for modern proportions.',
  heroImage: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=2000&q=85',
  promoBanner: 'COMPLIMENTARY EXPRESS SHIPPING ON ORDERS ABOVE ₹2,999 — USE CODE: ZOVA10',
  upiId: 'shambhu12@fam',
  whatsappNumber: '918100521025',
  supportEmail: 'devxenyt@gmail.com',
  aboutText: 'Founded at the intersection of brutalist architecture and contemporary street culture, ZOVA crafts uncompromising oversized silhouettes. Every garment is cut from custom-milled heavyweight cottons and Japanese-inspired raw denims, washed and finished for structured drape and enduring wear.'
};

// Helper: Format Indian Phone Number (+91 81005 21025)
const formatPhoneDisplay = (num) => {
  const digits = String(num || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return `+${digits}`;
};

const DEFAULT_PRODUCTS = [
  {
    id: 'zova-tee-01',
    name: 'MONOLITH 320GSM BOXY TEE',
    category: 'Oversized / Baggy T-Shirts',
    tags: ['New Arrivals', 'Best Sellers'],
    price: 2499,
    discountPrice: 1899,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 42,
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85',
    description: 'Cut from custom-milled 320 GSM combed organic cotton jersey in Obsidian Black. Features a high-ribbed mock collar, dropped shoulders, and an architectural boxy drape.'
  },
  {
    id: 'zova-denim-01',
    name: 'RAW SELVEDGE BAGGY DENIM',
    category: 'Baggy Jeans',
    tags: ['Best Sellers', 'New Arrivals'],
    price: 4999,
    discountPrice: 3999,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 28,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=85',
    description: '14.5oz rigid cotton denim in vintage concrete indigo wash. Designed with an exaggerated wide-leg stack, reinforced double-knee paneling, and brushed steel hardware.'
  },
  {
    id: 'zova-tee-02',
    name: 'WARM SAND ACID-WASH OVERSIZED TEE',
    category: 'Oversized / Baggy T-Shirts',
    tags: ['New Arrivals'],
    price: 2699,
    discountPrice: 2099,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 35,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=85',
    description: 'Enzyme and mineral-washed in warm desert sand for a lived-in vintage patina. Heavyweight 300 GSM loopback jersey with tonal embroidered ZOVA crest on the chest.'
  },
  {
    id: 'zova-denim-02',
    name: 'DUNE DISTRESSED WIDE-LEG JEANS',
    category: 'Baggy Jeans',
    tags: ['New Arrivals'],
    price: 5499,
    discountPrice: 4499,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 19,
    image: 'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=85',
    description: 'Sand-tinted 14oz bull denim featuring subtle hand-abraded distressing, deep utility pockets, and an ultra-wide puddle hem silhouette.'
  },
  {
    id: 'zova-tee-03',
    name: 'CONCRETE GRAPHIC DROP-SHOULDER TEE',
    category: 'Oversized / Baggy T-Shirts',
    tags: ['Best Sellers'],
    price: 2799,
    discountPrice: 2199,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 50,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85',
    description: 'Crisp stark white heavyweight cotton featuring high-density puff-print architectural typography across the back and minimal front branding.'
  },
  {
    id: 'zova-denim-03',
    name: 'OBSIDIAN CARPENTER BAGGY DENIM',
    category: 'Baggy Jeans',
    tags: ['Best Sellers'],
    price: 5299,
    discountPrice: 4299,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 24,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=85',
    description: 'Washed charcoal-black baggy carpenter jeans with hammer loop, oversized rear patch pockets, and structured 15oz weave.'
  },
  {
    id: 'zova-tee-04',
    name: 'STUDIO WAFFLE-KNIT OVERSIZED LONGSLEEVE',
    category: 'Oversized / Baggy T-Shirts',
    tags: ['New Arrivals'],
    price: 3199,
    discountPrice: 2599,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 31,
    image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85',
    description: 'Textured 340 GSM thermal waffle knit in muted ash grey. Engineered for effortless layering with elongated sleeves and raw-edge seam detailing.'
  },
  {
    id: 'zova-denim-04',
    name: 'ARCHITECTURAL PLEATED CARGO DENIM',
    category: 'Baggy Jeans',
    tags: ['New Arrivals', 'Best Sellers'],
    price: 5899,
    discountPrice: 4799,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 15,
    image: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=1000&q=85',
    description: 'Volume-focused baggy cargo denim featuring articulated knee pleats, gusseted side pockets, and adjustable ankle drawcords.'
  }
];

const ORDER_STATUSES = [
  'New Order',
  'Payment Pending',
  'Payment Verified',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

// Helper: Format INR Currency
const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
};

// Helper: Generate Unique ZOVA Order ID
const generateOrderId = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `ZOVA-${randomDigits}`;
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Initialization States
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [customerProfile, setCustomerProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Live Firestore Data States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loadingData, setLoadingData] = useState(true);

  // Navigation & Routing State
  const [activePage, setActivePage] = useState('home'); // home, shop-all, t-shirts, baggy-jeans, new-arrivals, best-sellers, product-detail, checkout, order-confirmation, customer-auth, customer-account, track-order, about, contact, privacy, terms, shipping, returns, admin-login, admin-dashboard
  const [accountTab, setAccountTab] = useState('orders'); // orders, profile, addresses, wishlist
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shopping Bag & Direct Checkout States
  const [cart, setCart] = useState([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [directCheckoutItem, setDirectCheckoutItem] = useState(null); // Used when clicking "Buy Now" directly
  const [latestConfirmedOrder, setLatestConfirmedOrder] = useState(null);

  // Toast Notification State (Replaces alert/confirm)
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Check URL hash or pathname for /admin, /account, /login, /register
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;
      if (hash === '#/admin' || path === '/admin' || path.endsWith('/admin')) {
        setActivePage(isAdminAuthenticated ? 'admin-dashboard' : 'admin-login');
      } else if (hash === '#/account') {
        setActivePage(customerProfile ? 'customer-account' : 'customer-auth');
      } else if (hash === '#/login' || hash === '#/register') {
        setActivePage('customer-auth');
      }
    };
    checkRoute();
    window.addEventListener('hashchange', checkRoute);
    return () => window.removeEventListener('hashchange', checkRoute);
  }, [isAdminAuthenticated, customerProfile]);

  // 1. Firebase Auth Initialization (Custom Token / Anonymous for Storefront + Email/Pass for Admin & Customers)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth initialization warning:', err);
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      // Only the authorized owner email signed in via Email/Password is granted Admin access
      if (
        user &&
        !user.isAnonymous &&
        user.email &&
        user.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()
      ) {
        setIsAdminAuthenticated(true);
      } else {
        setIsAdminAuthenticated(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Customer Profile Listener (when a non-admin customer signs in)
  useEffect(() => {
    if (
      !firebaseUser ||
      firebaseUser.isAnonymous ||
      (firebaseUser.email &&
        firebaseUser.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase())
    ) {
      setCustomerProfile(null);
      return;
    }

    const custDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'customers',
      firebaseUser.uid
    );

    const unsubCustomer = onSnapshot(
      custDocRef,
      async (snap) => {
        if (snap.exists()) {
          setCustomerProfile({ uid: firebaseUser.uid, ...snap.data() });
        } else {
          const fallbackProfile = {
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'ZOVA Member',
            email: firebaseUser.email || '',
            mobileNumber: '',
            gender: '',
            addresses: [],
            wishlist: [],
            createdAt: Date.now()
          };
          await setDoc(custDocRef, fallbackProfile);
          setCustomerProfile(fallbackProfile);
        }
      },
      (err) => console.error('Customer profile listener error:', err)
    );

    return () => unsubCustomer();
  }, [firebaseUser]);

  // 3. Real-time Firestore Subscriptions & Auto-Seeding
  useEffect(() => {
    if (!firebaseUser) return;

    const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const ordersRef = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
    const customersRef = collection(db, 'artifacts', appId, 'public', 'data', 'customers');
    const settingsDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'storeConfig');

    // Seed initial data if collections are empty
    const seedIfEmpty = async () => {
      try {
        const prodSnap = await getDocs(productsRef);
        if (prodSnap.empty) {
          for (const item of DEFAULT_PRODUCTS) {
            await setDoc(doc(productsRef, item.id), item);
          }
        }
        const settingsSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'settings'));
        if (settingsSnap.empty) {
          await setDoc(settingsDocRef, DEFAULT_SETTINGS);
        }
      } catch (err) {
        console.error('Seeding error:', err);
      }
    };
    seedIfEmpty();

    // Listen to Products
    const unsubProducts = onSnapshot(
      productsRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(list.length > 0 ? list : DEFAULT_PRODUCTS);
        setLoadingData(false);
      },
      (error) => {
        console.error('Products listener error:', error);
        setProducts(DEFAULT_PRODUCTS);
        setLoadingData(false);
      }
    );

    // Listen to Orders
    const unsubOrders = onSnapshot(
      ordersRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        // Sort newest first in memory
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(list);
      },
      (error) => {
        console.error('Orders listener error:', error);
      }
    );

    // Listen to Registered Customers (for Admin metrics)
    const unsubCustomersList = onSnapshot(
      customersRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }));
        setAllCustomers(list);
      },
      (error) => {
        console.error('Customers listener error:', error);
      }
    );

    // Listen to Store Settings
    const unsubSettings = onSnapshot(
      settingsDocRef,
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...snap.data() });
        }
      },
      (error) => {
        console.error('Settings listener error:', error);
      }
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubCustomersList();
      unsubSettings();
    };
  }, [firebaseUser]);

  // Unified Storefront Navigation Helper
  const navigateTo = (pageKey, product = null, nextAccountTab = null) => {
    if (product) {
      setSelectedProduct(product);
    }
    if (nextAccountTab) {
      setAccountTab(nextAccountTab);
    }
    setActivePage(pageKey);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check URL hash or pathname for /admin entry
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;
      if (hash === '#/admin' || path === '/admin' || path.endsWith('/admin')) {
        setActivePage(isAdminAuthenticated ? 'admin-dashboard' : 'admin-login');
      }
    };
    checkRoute();
    window.addEventListener('hashchange', checkRoute);
    return () => window.removeEventListener('hashchange', checkRoute);
  }, [isAdminAuthenticated]);

  // Helper to navigate cleanly between Storefront and Standalone Admin Portal (#/admin)
  const openAdminPortal = () => {
    try {
      window.location.hash = '#/admin';
    } catch (e) {
      // ignore hash restriction in sandboxed iframes
    }
    setActivePage(isAdminAuthenticated ? 'admin-dashboard' : 'admin-login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStorefrontPortal = () => {
    try {
      if (window.location.hash === '#/admin') {
        window.location.hash = '';
      }
    } catch (e) {
      // ignore hash restriction in sandboxed iframes
    }
    setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle Wishlist Item for Customer
  const handleToggleWishlist = async (productId) => {
    if (!customerProfile) {
      showToast('Sign in to your ZOVA account to save items to your Wishlist', 'info');
      navigateTo('customer-auth');
      return;
    }
    try {
      const currentWishlist = customerProfile.wishlist || [];
      const exists = currentWishlist.includes(productId);
      const updatedWishlist = exists
        ? currentWishlist.filter((id) => id !== productId)
        : [...currentWishlist, productId];

      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
        { wishlist: updatedWishlist }
      );
      showToast(exists ? 'Removed from Wishlist' : 'Saved to your ZOVA Wishlist');
    } catch (err) {
      console.error('Wishlist update error:', err);
      showToast('Could not update wishlist', 'error');
    }
  };

  // Customer Sign Out Handler
  const handleCustomerLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      setCustomerProfile(null);
      navigateTo('home');
      showToast('Signed out of your ZOVA account');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Cart & Buy Now Handlers
  const handleAddToCart = (product, size, quantity = 1) => {
    if (!size) {
      showToast('Please select a size (S, M, L, XL, XXL) first.', 'error');
      return;
    }
    const unitPrice = product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          image: product.image,
          price: unitPrice,
          originalPrice: product.price,
          size,
          quantity
        }
      ];
    });
    setCartDrawerOpen(true);
    showToast(`${product.name} (${size}) added to bag`);
  };

  const handleBuyNowDirect = (product, size, quantity = 1) => {
    if (!size) {
      // Open product details so customer selects mandatory size
      navigateTo('product-detail', product);
      showToast('Select your oversized fit size to proceed', 'info');
      return;
    }
    const unitPrice = product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

    setDirectCheckoutItem([
      {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: unitPrice,
        originalPrice: product.price,
        size,
        quantity
      }
    ]);
    navigateTo('checkout');
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      const nextQty = updated[index].quantity + delta;
      if (nextQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].quantity = nextQty;
      }
      return updated;
    });
  };

  const removeCartItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  // Place Order Handler (Writes to Firestore)
  const handlePlaceOrder = async (orderPayload) => {
    try {
      const ordersRef = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
      const orderId = generateOrderId();
      const newOrder = {
        ...orderPayload,
        orderId,
        customerUid: customerProfile?.uid || null,
        customerEmail: customerProfile?.email || orderPayload.customerEmail || '',
        isRegisteredCustomer: Boolean(customerProfile),
        createdAt: Date.now(),
        createdAtFormatted: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      };

      await setDoc(doc(ordersRef, orderId), newOrder);

      // Decrement product stock in Firestore
      for (const item of orderPayload.items) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod && typeof prod.stock === 'number') {
          const updatedStock = Math.max(0, prod.stock - item.quantity);
          await updateDoc(
            doc(db, 'artifacts', appId, 'public', 'data', 'products', prod.id),
            { stock: updatedStock }
          );
        }
      }

      if (directCheckoutItem) {
        setDirectCheckoutItem(null);
      } else {
        setCart([]);
      }

      setLatestConfirmedOrder(newOrder);
      navigateTo('order-confirmation');
      showToast(`Order ${orderId} placed successfully!`);
    } catch (err) {
      console.error('Error placing order:', err);
      showToast('Unable to submit order. Please try again.', 'error');
    }
  };

  // Check if currently viewing Admin routes
  const isAdminRoute = activePage === 'admin-login' || activePage === 'admin-dashboard';

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A] font-sans antialiased selection:bg-[#0A0A0A] selection:text-[#FFFFFF] flex flex-col">
      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm bg-[#0A0A0A] text-[#FFFFFF] border border-[#27272A] px-5 py-3.5 shadow-2xl flex items-center gap-3 animate-fade-in">
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#D6CFC7] shrink-0" />
          )}
          <span className="text-xs tracking-wider uppercase font-medium">{toast.message}</span>
        </div>
      )}

      {/* Render Admin Portal or Luxury Storefront */}
      {isAdminRoute ? (
        isAdminAuthenticated ? (
          <AdminDashboard
            products={products}
            orders={orders}
            settings={settings}
            showToast={showToast}
            onExitToStore={openStorefrontPortal}
            onLogout={async () => {
              await signOut(auth);
              await signInAnonymously(auth);
              setIsAdminAuthenticated(false);
              openStorefrontPortal();
              showToast('Signed out of ZOVA Admin');
            }}
          />
        ) : (
          <AdminLoginPage
            onSuccess={() => {
              setIsAdminAuthenticated(true);
              setActivePage('admin-dashboard');
              showToast('Authenticated into ZOVA Standalone Admin Portal');
            }}
            onBackToStore={openStorefrontPortal}
          />
        )
      ) : (
        <>
          {/* Promotional Announcement Bar */}
          <div className="bg-[#0A0A0A] text-[#E8E2D9] text-[11px] tracking-[0.2em] uppercase py-2.5 px-4 text-center font-medium border-b border-[#27272A]">
            {settings.promoBanner}
          </div>

          {/* Main Navigation Header */}
          <Navbar
            brandName={settings.brandName}
            activePage={activePage}
            navigateTo={navigateTo}
            cartCount={cartCount}
            onOpenCart={() => setCartDrawerOpen(true)}
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            customerProfile={customerProfile}
            onCustomerLogout={handleCustomerLogout}
          />

          {/* Main Storefront Content */}
          <main className="flex-grow">
            {activePage === 'home' && (
              <HomePage
                settings={settings}
                products={products}
                navigateTo={navigateTo}
                onBuyNow={handleBuyNowDirect}
                wishlist={customerProfile?.wishlist || []}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {['shop-all', 't-shirts', 'baggy-jeans', 'new-arrivals', 'best-sellers'].includes(activePage) && (
              <CatalogPage
                categoryKey={activePage}
                products={products}
                navigateTo={navigateTo}
                onBuyNow={handleBuyNowDirect}
                wishlist={customerProfile?.wishlist || []}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {activePage === 'product-detail' && selectedProduct && (
              <ProductDetailPage
                product={products.find((p) => p.id === selectedProduct.id) || selectedProduct}
                relatedProducts={products.filter((p) => p.id !== selectedProduct.id).slice(0, 4)}
                navigateTo={navigateTo}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNowDirect}
                wishlist={customerProfile?.wishlist || []}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {activePage === 'checkout' && (
              <CheckoutPage
                items={directCheckoutItem || cart}
                settings={settings}
                customerProfile={customerProfile}
                onPlaceOrder={handlePlaceOrder}
                onBack={() => {
                  setDirectCheckoutItem(null);
                  navigateTo('shop-all');
                }}
              />
            )}

            {activePage === 'order-confirmation' && latestConfirmedOrder && (
              <OrderConfirmationPage
                order={latestConfirmedOrder}
                settings={settings}
                customerProfile={customerProfile}
                navigateTo={navigateTo}
              />
            )}

            {activePage === 'customer-auth' && (
              <CustomerAuthPage
                onSuccess={(tab = 'orders') => {
                  navigateTo('customer-account', null, tab);
                  showToast('Welcome to your ZOVA Account');
                }}
                onBack={() => navigateTo('home')}
              />
            )}

            {activePage === 'customer-account' && (
              <CustomerAccountDashboard
                customerProfile={customerProfile}
                orders={orders}
                products={products}
                settings={settings}
                activeTab={accountTab}
                setActiveTab={setAccountTab}
                navigateTo={navigateTo}
                onBuyNow={handleBuyNowDirect}
                onToggleWishlist={handleToggleWishlist}
                onLogout={handleCustomerLogout}
                showToast={showToast}
              />
            )}

            {activePage === 'track-order' && (
              <GuestOrderTrackPage
                orders={orders}
                settings={settings}
                customerProfile={customerProfile}
                navigateTo={navigateTo}
                showToast={showToast}
              />
            )}

            {['about', 'contact', 'privacy', 'terms', 'shipping', 'returns'].includes(activePage) && (
              <InfoAndPolicyPage
                pageKey={activePage}
                settings={settings}
                navigateTo={navigateTo}
                showToast={showToast}
              />
            )}
          </main>

          {/* Slide-Out Shopping Bag Drawer */}
          <CartDrawer
            open={cartDrawerOpen}
            onClose={() => setCartDrawerOpen(false)}
            cart={cart}
            subtotal={cartSubtotal}
            updateQty={updateCartQty}
            removeItem={removeCartItem}
            onProceedCheckout={() => {
              setDirectCheckoutItem(null);
              setCartDrawerOpen(false);
              navigateTo('checkout');
            }}
          />

          {/* Floating Customer Support WhatsApp Button */}
          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
              `Hello ${settings.brandName} Concierge, I need assistance with my streetwear order.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Concierge Support"
            className="fixed bottom-6 right-6 z-40 bg-[#0A0A0A] hover:bg-[#27272A] text-[#FFFFFF] border border-[#D6CFC7]/40 px-4 py-3.5 shadow-2xl flex items-center gap-2.5 transition-all duration-300 group"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <MessageCircle className="w-5 h-5 text-[#E8E2D9]" />
            <span className="hidden sm:inline text-xs uppercase tracking-[0.18em] font-semibold">
              WhatsApp Support
            </span>
          </a>

          {/* Luxury Footer */}
          <Footer
            settings={settings}
            navigateTo={navigateTo}
            onOpenAdmin={openAdminPortal}
          />
        </>
      )}
    </div>
  );
}

// ============================================================================
// NAVIGATION BAR COMPONENT
// ============================================================================
function Navbar({
  brandName,
  activePage,
  navigateTo,
  cartCount,
  onOpenCart,
  mobileMenuOpen,
  setMobileMenuOpen,
  customerProfile,
  onCustomerLogout
}) {
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const navLinks = [
    { label: 'Home', key: 'home' },
    { label: 'Shop All', key: 'shop-all' },
    { label: 'Oversized T-Shirts', key: 't-shirts' },
    { label: 'Baggy Jeans', key: 'baggy-jeans' },
    { label: 'New Arrivals', key: 'new-arrivals' },
    { label: 'Track Order', key: 'track-order' }
  ];

  const firstName = customerProfile?.fullName
    ? customerProfile.fullName.trim().split(' ')[0]
    : '';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E8E2D9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 -ml-2 text-[#0A0A0A] hover:bg-[#F4F4F5] transition"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Brand Wordmark */}
        <button
          onClick={() => navigateTo('home')}
          className="text-2xl sm:text-3xl font-black tracking-[0.28em] uppercase text-[#0A0A0A] hover:opacity-80 transition"
        >
          {brandName}
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-6">
          {navLinks.map((link) => (
            <button
              key={link.key}
              onClick={() => navigateTo(link.key)}
              className={`text-xs uppercase tracking-[0.16em] font-semibold transition-colors py-1 border-b-2 ${
                activePage === link.key
                  ? 'border-[#0A0A0A] text-[#0A0A0A]'
                  : 'border-transparent text-[#27272A]/75 hover:text-[#0A0A0A]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Customer Account & Shopping Bag Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Customer Account Button / Dropdown */}
          <div className="relative">
            {customerProfile ? (
              <>
                <button
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 border border-[#0A0A0A] bg-[#F4F4F5] hover:bg-[#E8E2D9] text-[#0A0A0A] transition text-xs uppercase tracking-[0.14em] font-bold"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    Hi, {firstName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {accountDropdownOpen && (
                  <>
                    <div
                      onClick={() => setAccountDropdownOpen(false)}
                      className="fixed inset-0 z-10"
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-[#FFFFFF] border border-[#0A0A0A] shadow-2xl z-20 py-2">
                      <div className="px-4 py-2.5 border-b border-[#E8E2D9]">
                        <p className="text-xs font-black uppercase tracking-wider truncate">
                          {customerProfile.fullName}
                        </p>
                        <p className="text-[10px] text-[#27272A]/60 truncate">
                          {customerProfile.email}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          navigateTo('customer-account', null, 'orders');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider font-semibold hover:bg-[#F4F4F5] flex items-center gap-2.5"
                      >
                        <PackageCheck className="w-4 h-4" />
                        <span>My Orders & Tracking</span>
                      </button>
                      <button
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          navigateTo('customer-account', null, 'profile');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider font-semibold hover:bg-[#F4F4F5] flex items-center gap-2.5"
                      >
                        <User className="w-4 h-4" />
                        <span>My Profile</span>
                      </button>
                      <button
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          navigateTo('customer-account', null, 'addresses');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider font-semibold hover:bg-[#F4F4F5] flex items-center gap-2.5"
                      >
                        <MapPinned className="w-4 h-4" />
                        <span>Saved Addresses</span>
                      </button>
                      <button
                        onClick={() => {
                          setAccountDropdownOpen(false);
                          navigateTo('customer-account', null, 'wishlist');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider font-semibold hover:bg-[#F4F4F5] flex items-center gap-2.5"
                      >
                        <Heart className="w-4 h-4" />
                        <span>
                          Wishlist ({(customerProfile.wishlist || []).length})
                        </span>
                      </button>
                      <div className="border-t border-[#E8E2D9] mt-1 pt-1">
                        <button
                          onClick={() => {
                            setAccountDropdownOpen(false);
                            onCustomerLogout();
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <button
                onClick={() => navigateTo('customer-auth')}
                className="flex items-center gap-2 px-3 py-2 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#F4F4F5] transition text-xs uppercase tracking-[0.16em] font-bold"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>

          {/* Shopping Bag Button */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3.5 py-2 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] transition text-xs uppercase tracking-[0.18em] font-semibold"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="bg-[#D6CFC7] text-[#0A0A0A] px-1.5 py-0.5 text-[10px] font-bold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FFFFFF] border-b border-[#E8E2D9] px-6 py-6 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.key}
              onClick={() => navigateTo(link.key)}
              className={`block w-full text-left text-sm uppercase tracking-[0.2em] py-2 font-semibold ${
                activePage === link.key ? 'text-[#0A0A0A] underline' : 'text-[#27272A]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="border-t border-[#E8E2D9] pt-3 space-y-2">
            {customerProfile ? (
              <>
                <button
                  onClick={() => navigateTo('customer-account', null, 'orders')}
                  className="block w-full text-left text-sm uppercase tracking-[0.2em] py-2 font-bold text-[#0A0A0A]"
                >
                  My Account & Orders ({firstName})
                </button>
                <button
                  onClick={() => navigateTo('customer-account', null, 'wishlist')}
                  className="block w-full text-left text-sm uppercase tracking-[0.2em] py-2 font-semibold text-[#27272A]"
                >
                  My Wishlist ({(customerProfile.wishlist || []).length})
                </button>
                <button
                  onClick={onCustomerLogout}
                  className="block w-full text-left text-sm uppercase tracking-[0.2em] py-2 font-bold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => navigateTo('customer-auth')}
                className="block w-full text-left text-sm uppercase tracking-[0.2em] py-2 font-bold text-[#0A0A0A]"
              >
                Customer Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

// ============================================================================
// PRODUCT CARD COMPONENT
// ============================================================================
function ProductCard({
  product,
  navigateTo,
  onBuyNow,
  wishlist = [],
  onToggleWishlist
}) {
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const activePrice = hasDiscount ? product.discountPrice : product.price;
  const inStock = product.stock > 0;
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="group bg-[#FFFFFF] border border-[#E8E2D9] flex flex-col justify-between transition-all duration-300 hover:border-[#0A0A0A]">
      <div>
        {/* Image Container */}
        <div
          onClick={() => navigateTo('product-detail', product)}
          className="relative aspect-[3/4] bg-[#F4F4F5] overflow-hidden cursor-pointer"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 font-bold">
                -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
              </span>
            )}
            {product.tags?.includes('New Arrivals') && (
              <span className="bg-[#E8E2D9] text-[#0A0A0A] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 font-bold">
                New
              </span>
            )}
            {product.tags?.includes('Best Sellers') && (
              <span className="bg-[#FFFFFF] text-[#0A0A0A] border border-[#0A0A0A] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 font-bold">
                Best Seller
              </span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product.id);
              }}
              aria-label="Save to Wishlist"
              className="absolute top-3 right-3 w-9 h-9 bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] border border-[#E8E2D9] flex items-center justify-center transition shadow-sm"
            >
              <Heart
                className={`w-4 h-4 transition ${
                  isWishlisted ? 'fill-red-600 text-red-600' : 'text-[#0A0A0A]'
                }`}
              />
            </button>
          )}

          {!inStock && (
            <div className="absolute inset-0 bg-[#0A0A0A]/70 flex items-center justify-center">
              <span className="text-[#FFFFFF] text-xs uppercase tracking-[0.25em] font-bold border border-[#FFFFFF] px-4 py-2">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4 sm:p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#27272A]/60 mb-1">
            {product.category}
          </p>
          <h3
            onClick={() => navigateTo('product-detail', product)}
            className="text-sm sm:text-base font-bold uppercase tracking-[0.08em] text-[#0A0A0A] cursor-pointer hover:underline line-clamp-1"
          >
            {product.name}
          </h3>

          {/* Pricing */}
          <div className="mt-2 flex items-center gap-2.5">
            <span className="text-base font-extrabold text-[#0A0A0A]">
              {formatINR(activePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#27272A]/50 line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          {/* Available Sizes & Stock */}
          <div className="mt-3 flex items-center justify-between text-[11px] text-[#27272A]/75">
            <div className="flex items-center gap-1">
              {(product.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => (
                <span
                  key={sz}
                  className="px-1.5 py-0.5 bg-[#F4F4F5] text-[#0A0A0A] font-semibold text-[10px]"
                >
                  {sz}
                </span>
              ))}
            </div>
            <span className={inStock ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
              {inStock ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 grid grid-cols-2 gap-2">
        <button
          onClick={() => navigateTo('product-detail', product)}
          className="py-2.5 px-3 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#F4F4F5] text-[11px] uppercase tracking-[0.16em] font-bold transition"
        >
          Details
        </button>
        <button
          disabled={!inStock}
          onClick={() => onBuyNow(product, null, 1)}
          className="py-2.5 px-3 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] disabled:bg-[#27272A]/40 text-[11px] uppercase tracking-[0.16em] font-bold transition"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// HOMEPAGE COMPONENT
// ============================================================================
function HomePage({
  settings,
  products,
  navigateTo,
  onBuyNow,
  wishlist = [],
  onToggleWishlist
}) {
  const newArrivals = products.filter((p) => p.tags?.includes('New Arrivals')).slice(0, 4);
  const bestSellers = products.filter((p) => p.tags?.includes('Best Sellers')).slice(0, 4);
  const tShirts = products.filter((p) => p.category === 'Oversized / Baggy T-Shirts').slice(0, 4);
  const jeans = products.filter((p) => p.category === 'Baggy Jeans').slice(0, 4);

  return (
    <div>
      {/* Full-Bleed Luxury Hero Banner */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[860px] bg-[#0A0A0A] overflow-hidden flex items-center">
        <img
          src={settings.heroImage}
          alt="ZOVA Oversized Streetwear Campaign"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-65 scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <p className="text-[#D6CFC7] text-xs sm:text-sm uppercase tracking-[0.35em] font-semibold mb-4">
              {settings.brandName} — {settings.tagline}
            </p>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-[#FFFFFF] uppercase tracking-[0.06em] leading-[1.05] mb-6">
              {settings.heroTitle}
            </h1>
            <p className="text-[#E8E2D9]/90 text-sm sm:text-base leading-relaxed mb-8 max-w-xl">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => navigateTo('shop-all')}
                className="bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#E8E2D9] px-8 py-4 text-xs uppercase tracking-[0.22em] font-extrabold flex items-center gap-3 transition"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigateTo('new-arrivals')}
                className="border border-[#FFFFFF] text-[#FFFFFF] hover:bg-[#FFFFFF]/10 px-8 py-4 text-xs uppercase tracking-[0.22em] font-bold transition"
              >
                Explore Drop 04
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Pillars Strip */}
      <section className="bg-[#F4F4F5] border-b border-[#E8E2D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="w-4 h-4 text-[#0A0A0A]" />
            <span className="text-xs uppercase tracking-[0.18em] font-bold">
              320 GSM Luxury Heavyweight Cotton
            </span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Truck className="w-4 h-4 text-[#0A0A0A]" />
            <span className="text-xs uppercase tracking-[0.18em] font-bold">
              Pan-India Express Dispatch & COD
            </span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#0A0A0A]" />
            <span className="text-xs uppercase tracking-[0.18em] font-bold">
              14.5oz Raw Selvedge Denim Craft
            </span>
          </div>
        </div>
      </section>

      {/* Editorial Category Split Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Oversized Tees Banner */}
          <div
            onClick={() => navigateTo('t-shirts')}
            className="group relative h-[420px] sm:h-[500px] bg-[#0A0A0A] overflow-hidden cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=85"
              alt="Oversized T-Shirts"
              className="w-full h-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-[#FFFFFF]">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#D6CFC7] mb-2">
                Collection 01
              </p>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.1em] mb-4">
                Oversized / Baggy T-Shirts
              </h2>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold border-b border-[#FFFFFF] pb-1">
                Shop T-Shirts <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Baggy Jeans Banner */}
          <div
            onClick={() => navigateTo('baggy-jeans')}
            className="group relative h-[420px] sm:h-[500px] bg-[#0A0A0A] overflow-hidden cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=85"
              alt="Baggy Jeans"
              className="w-full h-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-[#FFFFFF]">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#D6CFC7] mb-2">
                Collection 02
              </p>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.1em] mb-4">
                Baggy & Wide-Leg Denim
              </h2>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold border-b border-[#FFFFFF] pb-1">
                Shop Denim <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <ProductSectionRow
        eyebrow="Just Landed"
        title="New Arrivals"
        products={newArrivals}
        onViewAll={() => navigateTo('new-arrivals')}
        navigateTo={navigateTo}
        onBuyNow={onBuyNow}
        wishlist={wishlist}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Luxury Warm Sand Promotional Lookbook Banner */}
      <section className="bg-[#E8E2D9] py-16 sm:py-24 my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase tracking-[0.25em] px-3 py-1.5 font-bold">
              Limited Capsule Offer
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-[0.06em] text-[#0A0A0A] leading-tight">
              ENGINEERED VOLUME. UNCOMPROMISING DRAPE.
            </h2>
            <p className="text-[#27272A] text-sm sm:text-base leading-relaxed">
              Every ZOVA garment is pattern-drafted from scratch for an authentic dropped shoulder and wide-leg silhouette—never simply sized up. Order direct with Cash on Delivery or instant UPI.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => navigateTo('shop-all')}
                className="bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] px-8 py-4 text-xs uppercase tracking-[0.22em] font-bold transition"
              >
                Shop Full Catalog
              </button>
              <button
                onClick={() => navigateTo('about')}
                className="border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] px-8 py-4 text-xs uppercase tracking-[0.22em] font-bold transition"
              >
                Our Craft
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-[#0A0A0A] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85"
                alt="ZOVA Streetwear Editorial"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <ProductSectionRow
        eyebrow="Most Coveted"
        title="Best Sellers"
        products={bestSellers}
        onViewAll={() => navigateTo('best-sellers')}
        navigateTo={navigateTo}
        onBuyNow={onBuyNow}
        wishlist={wishlist}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Oversized T-Shirts Spotlight */}
      <ProductSectionRow
        eyebrow="Heavyweight Jersey"
        title="Oversized T-Shirts"
        products={tShirts}
        onViewAll={() => navigateTo('t-shirts')}
        navigateTo={navigateTo}
        onBuyNow={onBuyNow}
        wishlist={wishlist}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Baggy Jeans Spotlight */}
      <ProductSectionRow
        eyebrow="14oz Selvedge"
        title="Baggy Jeans"
        products={jeans}
        onViewAll={() => navigateTo('baggy-jeans')}
        navigateTo={navigateTo}
        onBuyNow={onBuyNow}
        wishlist={wishlist}
        onToggleWishlist={onToggleWishlist}
      />
    </div>
  );
}

function ProductSectionRow({
  eyebrow,
  title,
  products,
  onViewAll,
  navigateTo,
  onBuyNow,
  wishlist = [],
  onToggleWishlist
}) {
  if (!products || products.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#27272A]/60 font-semibold mb-1">
            {eyebrow}
          </p>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-[0.08em] text-[#0A0A0A]">
            {title}
          </h2>
        </div>
        <button
          onClick={onViewAll}
          className="self-start sm:self-auto text-xs uppercase tracking-[0.2em] font-bold border-b-2 border-[#0A0A0A] pb-1 hover:opacity-70 transition flex items-center gap-2"
        >
          <span>View All {title}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            navigateTo={navigateTo}
            onBuyNow={onBuyNow}
            wishlist={wishlist}
            onToggleWishlist={onToggleWishlist}
          />
        ))}
      </div>
    </section>
  );
}

// ============================================================================
// CATALOG / CATEGORY PAGE COMPONENT
// ============================================================================
function CatalogPage({
  categoryKey,
  products,
  navigateTo,
  onBuyNow,
  wishlist = [],
  onToggleWishlist
}) {
  const [sortBy, setSortBy] = useState('featured');
  const [searchTerm, setSearchTerm] = useState('');

  const categoryMeta = {
    'shop-all': {
      title: 'All Products',
      subtitle: 'Complete ZOVA luxury streetwear archive — oversized tees, raw baggy denim, and seasonal drops.'
    },
    't-shirts': {
      title: 'Oversized / Baggy T-Shirts',
      subtitle: '300–340 GSM heavyweight combed cotton tees with architectural drop shoulders.'
    },
    'baggy-jeans': {
      title: 'Baggy Jeans',
      subtitle: 'Wide-leg stacked denim crafted from 14.5oz rigid and washed cotton.'
    },
    'new-arrivals': {
      title: 'New Arrivals',
      subtitle: 'Latest silhouettes straight from the ZOVA design studio.'
    },
    'best-sellers': {
      title: 'Best Sellers',
      subtitle: 'Signature ZOVA pieces worn across the streets.'
    }
  };

  const meta = categoryMeta[categoryKey] || categoryMeta['shop-all'];

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (categoryKey === 't-shirts') {
      list = list.filter((p) => p.category === 'Oversized / Baggy T-Shirts');
    } else if (categoryKey === 'baggy-jeans') {
      list = list.filter((p) => p.category === 'Baggy Jeans');
    } else if (categoryKey === 'new-arrivals') {
      list = list.filter((p) => p.tags?.includes('New Arrivals'));
    } else if (categoryKey === 'best-sellers') {
      list = list.filter((p) => p.tags?.includes('Best Sellers'));
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-low') {
      list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    }

    return list;
  }, [products, categoryKey, sortBy, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Category Header */}
      <div className="border-b border-[#E8E2D9] pb-8 mb-8">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#27272A]/60 mb-2">
          ZOVA / {meta.title}
        </p>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-[0.08em] text-[#0A0A0A] mb-3">
          {meta.title}
        </h1>
        <p className="text-sm text-[#27272A]/80 max-w-2xl">{meta.subtitle}</p>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'shop-all', label: 'All' },
            { key: 't-shirts', label: 'Oversized Tees' },
            { key: 'baggy-jeans', label: 'Baggy Jeans' },
            { key: 'new-arrivals', label: 'New Arrivals' },
            { key: 'best-sellers', label: 'Best Sellers' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => navigateTo(tab.key)}
              className={`px-4 py-2 text-xs uppercase tracking-[0.16em] font-bold transition ${
                categoryKey === tab.key
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E8E2D9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#27272A]/50" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search silhouettes..."
              className="pl-9 pr-3 py-2 bg-[#F4F4F5] border border-[#E8E2D9] text-xs focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-[#F4F4F5] border border-[#E8E2D9] text-xs uppercase tracking-wider font-semibold focus:outline-none focus:border-[#0A0A0A]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-[#E8E2D9] bg-[#F4F4F5]">
          <p className="text-sm uppercase tracking-[0.2em] font-bold text-[#27272A]">
            No garments match your current filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              navigateTo={navigateTo}
              onBuyNow={onBuyNow}
              wishlist={wishlist}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRODUCT DETAILS & MANDATORY SIZE SELECTION PAGE
// ============================================================================
function ProductDetailPage({
  product,
  relatedProducts,
  navigateTo,
  onAddToCart,
  onBuyNow,
  wishlist = [],
  onToggleWishlist
}) {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);

  // Reset size when switching products
  useEffect(() => {
    setSelectedSize('');
    setQuantity(1);
    setSizeError(false);
  }, [product.id]);

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const unitPrice = hasDiscount ? product.discountPrice : product.price;
  const totalPrice = unitPrice * quantity;
  const inStock = product.stock > 0;
  const availableSizes = product.sizes || ['S', 'M', 'L', 'XL', 'XXL'];
  const isWishlisted = wishlist.includes(product.id);

  const validateAndRun = (actionFn) => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    actionFn(product, selectedSize, quantity);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#27272A]/60 mb-8">
        <button onClick={() => navigateTo('home')} className="hover:text-[#0A0A0A]">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => navigateTo('shop-all')} className="hover:text-[#0A0A0A]">
          Shop
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0A0A0A] font-semibold">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: High-Resolution Product Image */}
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] bg-[#F4F4F5] border border-[#E8E2D9] overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Specifications, Mandatory Size Selector & Buy Now */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#27272A]/60 font-semibold mb-2">
              {product.category}
            </p>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.06em] text-[#0A0A0A] mb-4">
              {product.name}
            </h1>

            {/* Price & Stock */}
            <div className="flex items-center gap-4 pb-6 border-b border-[#E8E2D9]">
              <span className="text-2xl sm:text-3xl font-black text-[#0A0A0A]">
                {formatINR(unitPrice)}
              </span>
              {hasDiscount && (
                <span className="text-base text-[#27272A]/50 line-through">
                  {formatINR(product.price)}
                </span>
              )}
              <span
                className={`ml-auto text-xs uppercase tracking-[0.16em] px-3 py-1 font-bold ${
                  inStock
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {inStock ? `In Stock (${product.stock} left)` : 'Sold Out'}
              </span>
            </div>

            {/* Editorial Description */}
            <p className="text-sm text-[#27272A] leading-relaxed py-6 border-b border-[#E8E2D9]">
              {product.description}
            </p>

            {/* Mandatory Size Selector */}
            <div className="py-6 border-b border-[#E8E2D9]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-[0.2em] font-extrabold text-[#0A0A0A]">
                  Select Oversized Fit Size *
                </span>
                <span className="text-[11px] uppercase tracking-wider text-[#27272A]/60">
                  Boxy / Relaxed Drop Fit
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                  const isAvailable = availableSizes.includes(sz);
                  const isSelected = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!isAvailable || !inStock}
                      onClick={() => {
                        setSelectedSize(sz);
                        setSizeError(false);
                      }}
                      className={`py-3.5 text-xs uppercase tracking-[0.15em] font-extrabold border transition ${
                        isSelected
                          ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                          : isAvailable && inStock
                          ? 'bg-[#FFFFFF] text-[#0A0A0A] border-[#E8E2D9] hover:border-[#0A0A0A]'
                          : 'bg-[#F4F4F5] text-[#27272A]/30 border-[#E8E2D9] cursor-not-allowed line-through'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p className="mt-2.5 text-xs text-red-600 font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  Please select your size (S, M, L, XL, or XXL) before proceeding.
                </p>
              )}
            </div>

            {/* Quantity & Live Total Calculation */}
            <div className="py-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E2D9]">
              <div>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#27272A]/60 font-bold mb-2">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#0A0A0A]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 hover:bg-[#F4F4F5] transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-5 text-sm font-extrabold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 10, q + 1))
                    }
                    className="p-3 hover:bg-[#F4F4F5] transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#27272A]/60 font-bold mb-1">
                  Total Amount
                </span>
                <span className="text-2xl font-black text-[#0A0A0A]">
                  {formatINR(totalPrice)}
                </span>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => validateAndRun(onAddToCart)}
                className="sm:col-span-5 py-4 px-5 border-2 border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#F4F4F5] disabled:opacity-40 text-xs uppercase tracking-[0.2em] font-extrabold transition"
              >
                Add to Bag
              </button>
              <button
                type="button"
                disabled={!inStock}
                onClick={() => validateAndRun(onBuyNow)}
                className="sm:col-span-5 py-4 px-5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] disabled:opacity-40 text-xs uppercase tracking-[0.2em] font-extrabold transition"
              >
                Buy Now
              </button>
              {onToggleWishlist && (
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                  className="sm:col-span-2 py-4 px-4 border-2 border-[#E8E2D9] hover:border-[#0A0A0A] flex items-center justify-center transition"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isWishlisted ? 'fill-red-600 text-red-600' : 'text-[#0A0A0A]'
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Garment Care & Dispatch Guarantee */}
          <div className="mt-8 bg-[#F4F4F5] p-5 border border-[#E8E2D9] space-y-2 text-xs text-[#27272A]">
            <p className="font-bold uppercase tracking-wider text-[#0A0A0A]">
              ZOVA Garment Guarantee
            </p>
            <p>• Pre-shrunk enzyme finish for zero post-wash distortion.</p>
            <p>• Cash on Delivery (COD) & Direct UPI Payments supported at checkout.</p>
            <p>• Dispatched within 24–48 hours with real-time WhatsApp tracking.</p>
          </div>
        </div>
      </div>

      {/* Complete The Silhouette */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 pt-14 border-t border-[#E8E2D9]">
          <h2 className="text-2xl font-black uppercase tracking-[0.1em] mb-8">
            Complete The Silhouette
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                navigateTo={navigateTo}
                onBuyNow={onBuyNow}
                wishlist={wishlist}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SLIDE-OUT SHOPPING BAG DRAWER
// ============================================================================
function CartDrawer({
  open,
  onClose,
  cart,
  subtotal,
  updateQty,
  removeItem,
  onProceedCheckout
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0A0A0A]/60 backdrop-blur-xs transition-opacity"
      />
      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF] h-full flex flex-col justify-between shadow-2xl">
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#E8E2D9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="text-sm font-black uppercase tracking-[0.22em]">
              Your ZOVA Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F4F4F5] transition"
            aria-label="Close Bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-grow overflow-y-auto p-6 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#27272A]/30 mb-4" />
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#27272A]/70 mb-2">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-[#27272A]/50 max-w-xs">
                Explore ZOVA oversized tees and raw selvedge baggy jeans to build your look.
              </p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#E8E2D9]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-24 object-cover bg-[#F4F4F5] border border-[#E8E2D9]"
                />
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
                        {item.name}
                      </h3>
                      <button
                        onClick={() => removeItem(idx)}
                        className="text-[#27272A]/40 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] uppercase tracking-widest text-[#27272A]/70 mt-1">
                      Size: <span className="font-bold text-[#0A0A0A]">{item.size}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E8E2D9]">
                      <button
                        onClick={() => updateQty(idx, -1)}
                        className="px-2.5 py-1 hover:bg-[#F4F4F5]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(idx, 1)}
                        className="px-2.5 py-1 hover:bg-[#F4F4F5]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-extrabold">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-[#F4F4F5] border-t border-[#E8E2D9] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#27272A]">
                Subtotal
              </span>
              <span className="text-xl font-black text-[#0A0A0A]">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#27272A]/70">
              No account required. Guest checkout with COD & Direct UPI available.
            </p>
            <button
              onClick={onProceedCheckout}
              className="w-full py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.22em] font-extrabold transition"
            >
              Proceed to Guest Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// GUEST CHECKOUT & PAYMENT SYSTEM (COD + DIRECT UPI + AUTO-FILL FOR LOGGED IN)
// ============================================================================
function CheckoutPage({ items, settings, customerProfile, onPlaceOrder, onBack }) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [selectedSavedAddrId, setSelectedSavedAddrId] = useState('');
  const [saveNewAddressToProfile, setSaveNewAddressToProfile] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'UPI'
  const [upiReference, setUpiReference] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Auto-fill from Customer Profile & Default Saved Address
  useEffect(() => {
    if (!customerProfile) return;
    const savedAddresses = customerProfile.addresses || [];
    const defaultAddr =
      savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;

    if (defaultAddr) {
      setSelectedSavedAddrId(defaultAddr.id);
      setFullName(defaultAddr.fullName || customerProfile.fullName || '');
      setMobile(defaultAddr.mobileNumber || customerProfile.mobileNumber || '');
      setAddress(defaultAddr.address || '');
      setCity(defaultAddr.city || '');
      setStateName(defaultAddr.state || '');
      setPinCode(defaultAddr.pinCode || '');
    } else {
      setFullName((prev) => prev || customerProfile.fullName || '');
      setMobile((prev) => prev || customerProfile.mobileNumber || '');
    }
  }, [customerProfile]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedSavedAddrId(addr.id);
    setFullName(addr.fullName);
    setMobile(addr.mobileNumber);
    setAddress(addr.address);
    setCity(addr.city);
    setStateName(addr.state);
    setPinCode(addr.pinCode);
  };

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    settings.upiId
  )}&pn=${encodeURIComponent(settings.brandName)}&am=${totalAmount}&cu=INR`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    upiDeepLink
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(settings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !mobile.trim() ||
      !address.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !pinCode.trim()
    ) {
      setFormError('Please complete all mandatory delivery fields.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    // If customer is logged in and entered a new address, optionally save it to their profile
    if (customerProfile && saveNewAddressToProfile && !selectedSavedAddrId) {
      try {
        const existingAddrs = customerProfile.addresses || [];
        const newAddrObj = {
          id: `addr-${Date.now()}`,
          label: 'Home',
          fullName: fullName.trim(),
          mobileNumber: mobile.trim(),
          address: address.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pinCode: pinCode.trim(),
          isDefault: existingAddrs.length === 0
        };
        await updateDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
          {
            addresses: [...existingAddrs, newAddrObj],
            mobileNumber: customerProfile.mobileNumber || mobile.trim()
          }
        );
      } catch (err) {
        console.error('Could not save address to profile:', err);
      }
    }

    // Crucial business rule: Never auto-mark UPI as Paid until Admin verifies
    const isUpi = paymentMethod === 'UPI';
    const orderPayload = {
      customerName: fullName.trim(),
      customerEmail: customerProfile?.email || '',
      mobileNumber: mobile.trim(),
      address: address.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pinCode: pinCode.trim(),
      items,
      totalAmount,
      paymentMethod: isUpi ? 'Online UPI' : 'Cash on Delivery (COD)',
      upiTransactionRef: isUpi ? upiReference.trim() || 'Awaiting Verification' : 'N/A',
      paymentStatus: isUpi ? 'Verification Pending' : 'COD Pending',
      orderStatus: isUpi ? 'Payment Pending' : 'New Order'
    };

    await onPlaceOrder(orderPayload);
    setSubmitting(false);
  };

  if (!items || items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-black uppercase tracking-widest mb-4">
          No Items Selected for Checkout
        </h2>
        <button
          onClick={onBack}
          className="px-8 py-4 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-bold"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#E8E2D9] pb-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#27272A]/60 mb-1">
            {customerProfile
              ? `Signed in as ${customerProfile.fullName} (${customerProfile.email})`
              : 'Express Guest Checkout — No Account Required'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.08em]">
            Complete Your Order
          </h1>
        </div>
        <button
          onClick={onBack}
          className="text-xs uppercase tracking-[0.18em] font-bold underline"
        >
          Continue Shopping
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Customer Delivery Details & Payment Selection */}
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Addresses Selector (if customer has saved addresses) */}
          {customerProfile && (customerProfile.addresses || []).length > 0 && (
            <div className="bg-[#F4F4F5] border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-[0.18em]">
                  Select Saved Delivery Address
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSavedAddrId('');
                    setAddress('');
                    setCity('');
                    setStateName('');
                    setPinCode('');
                  }}
                  className="text-[11px] uppercase tracking-wider font-bold underline"
                >
                  + Enter New Address
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customerProfile.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className={`p-3.5 text-left border transition ${
                      selectedSavedAddrId === addr.id
                        ? 'bg-[#FFFFFF] border-2 border-[#0A0A0A]'
                        : 'bg-[#FFFFFF]/70 border-[#E8E2D9] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase tracking-widest font-black px-2 py-0.5 bg-[#0A0A0A] text-[#FFFFFF]">
                        {addr.label || 'Saved'}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] uppercase font-bold text-[#27272A]/60">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold">{addr.fullName}</p>
                    <p className="text-[11px] text-[#27272A]/80 line-clamp-1">
                      {addr.address}, {addr.city} - {addr.pinCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Information */}
          <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-5">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b border-[#E8E2D9] pb-3">
              1. Delivery Information
            </h2>

            {formError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                  Mobile Number (WhatsApp Active) *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                Complete Delivery Address *
              </label>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat No., Building Name, Street, Landmark"
                className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="400050"
                  className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            {customerProfile && !selectedSavedAddrId && (
              <label className="flex items-center gap-2.5 text-xs text-[#27272A] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveNewAddressToProfile}
                  onChange={(e) => setSaveNewAddressToProfile(e.target.checked)}
                  className="accent-[#0A0A0A]"
                />
                <span>Save this delivery address to my ZOVA account for faster checkout</span>
              </label>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-5">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b border-[#E8E2D9] pb-3">
              2. Select Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: Cash on Delivery */}
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-5 border-2 text-left transition ${
                  paymentMethod === 'COD'
                    ? 'border-[#0A0A0A] bg-[#F4F4F5]'
                    : 'border-[#E8E2D9] hover:border-[#27272A]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Truck className="w-5 h-5 text-[#0A0A0A]" />
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'COD' ? 'border-[#0A0A0A]' : 'border-[#27272A]/40'
                    }`}
                  >
                    {paymentMethod === 'COD' && (
                      <span className="w-2 h-2 rounded-full bg-[#0A0A0A]" />
                    )}
                  </span>
                </div>
                <p className="text-xs font-black uppercase tracking-[0.16em]">
                  Cash on Delivery (COD)
                </p>
                <p className="text-[11px] text-[#27272A]/70 mt-1">
                  Pay in cash upon doorstep delivery.
                </p>
              </button>

              {/* Option 2: Online UPI Payment */}
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-5 border-2 text-left transition ${
                  paymentMethod === 'UPI'
                    ? 'border-[#0A0A0A] bg-[#F4F4F5]'
                    : 'border-[#E8E2D9] hover:border-[#27272A]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <QrCode className="w-5 h-5 text-[#0A0A0A]" />
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'UPI' ? 'border-[#0A0A0A]' : 'border-[#27272A]/40'
                    }`}
                  >
                    {paymentMethod === 'UPI' && (
                      <span className="w-2 h-2 rounded-full bg-[#0A0A0A]" />
                    )}
                  </span>
                </div>
                <p className="text-xs font-black uppercase tracking-[0.16em]">
                  Online UPI Payment
                </p>
                <p className="text-[11px] text-[#27272A]/70 mt-1">
                  GPay, PhonePe, Paytm, BHIM UPI.
                </p>
              </button>
            </div>

            {/* Direct UPI Payment Panel */}
            {paymentMethod === 'UPI' && (
              <div className="mt-4 p-6 bg-[#F4F4F5] border border-[#0A0A0A] space-y-5">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="bg-[#FFFFFF] p-3 border border-[#E8E2D9] shrink-0">
                    <img
                      src={qrCodeUrl}
                      alt="ZOVA UPI QR Code"
                      className="w-36 h-36 object-contain"
                    />
                  </div>
                  <div className="space-y-3 text-center sm:text-left">
                    <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#27272A]/70">
                      Payable Order Amount
                    </p>
                    <p className="text-3xl font-black text-[#0A0A0A]">
                      {formatINR(totalAmount)}
                    </p>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E8E2D9] text-xs font-mono font-bold">
                        {settings.upiId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-3 py-1.5 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedUpi ? 'Copied' : 'Copy UPI ID'}
                      </button>
                    </div>

                    <div className="pt-1">
                      <a
                        href={upiDeepLink}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.18em] font-extrabold transition"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay Now via UPI App</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] font-bold mb-1.5">
                    UPI Transaction ID / UTR Number (Optional — Helps Faster Verification)
                  </label>
                  <input
                    type="text"
                    value={upiReference}
                    onChange={(e) => setUpiReference(e.target.value)}
                    placeholder="e.g. 435189204112"
                    className="w-full px-4 py-2.5 bg-[#FFFFFF] border border-[#E8E2D9] text-xs font-mono focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>

                <div className="p-3 bg-[#E8E2D9]/70 text-[11px] text-[#0A0A0A] leading-relaxed">
                  <strong>Verification Policy:</strong> Your order will be recorded under{' '}
                  <span className="underline font-bold">Payment Pending</span> immediately upon submission and confirmed once our team verifies the UPI transfer.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#F4F4F5] border border-[#E8E2D9] p-6 sm:p-8 sticky top-24 space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b border-[#E8E2D9] pb-3">
              Order Summary ({items.reduce((a, b) => a + b.quantity, 0)} Items)
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-3.5 items-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 object-cover bg-[#FFFFFF] border border-[#E8E2D9]"
                  />
                  <div className="flex-grow">
                    <p className="text-xs font-bold uppercase tracking-wider">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#27272A]/70 mt-0.5">
                      Size: <strong>{item.size}</strong> • Qty: <strong>{item.quantity}</strong>
                    </p>
                  </div>
                  <span className="text-xs font-extrabold">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E8E2D9] pt-4 space-y-2.5 text-xs">
              <div className="flex justify-between text-[#27272A]">
                <span>Subtotal</span>
                <span className="font-bold">{formatINR(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-[#27272A]">
                <span>Express Streetwear Shipping</span>
                <span className="font-bold text-emerald-700">FREE</span>
              </div>
              <div className="flex justify-between text-base font-black text-[#0A0A0A] pt-3 border-t border-[#E8E2D9]">
                <span>Total Payable</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.22em] font-extrabold transition"
            >
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'UPI'
                ? 'I Have Completed Payment — Place Order'
                : 'Confirm Cash on Delivery Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// ORDER CONFIRMATION & WHATSAPP PRE-FILLED HANDOFF PAGE
// ============================================================================
function OrderConfirmationPage({ order, settings, customerProfile, navigateTo }) {
  const itemsSummaryText = order.items
    .map((i) => `${i.name} (Size: ${i.size}, Qty: ${i.quantity})`)
    .join('; ');

  const whatsappMessage = `Hello ${settings.brandName}! Here are my order details for confirmation & support:
• Customer Name: ${order.customerName}
• Order ID: ${order.orderId}
• Product(s): ${itemsSummaryText}
• Total Amount: ${formatINR(order.totalAmount)}
• Payment Method: ${order.paymentMethod}
• Payment Status: ${order.paymentStatus}
• Delivery Address: ${order.address}, ${order.city}, ${order.state} - ${order.pinCode}`;

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber.replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-[#FFFFFF] border border-[#0A0A0A] p-8 sm:p-12 space-y-8">
        <div className="text-center space-y-3 border-b border-[#E8E2D9] pb-8">
          <div className="w-14 h-14 bg-[#0A0A0A] text-[#FFFFFF] mx-auto flex items-center justify-center">
            <Check className="w-7 h-7" />
          </div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#27272A]/70 font-bold">
            Order Recorded
          </p>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.08em]">
            Thank You, {order.customerName}
          </h1>
          <p className="text-xs sm:text-sm text-[#27272A]/80 max-w-md mx-auto">
            Your order <strong className="text-[#0A0A0A]">{order.orderId}</strong> has been logged into the ZOVA fulfillment system.
          </p>
        </div>

        {/* Order Status & Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F4F4F5] p-5 border border-[#E8E2D9] text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-widest text-[#27272A]/60">
              Order ID
            </span>
            <span className="font-black text-sm">{order.orderId}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-widest text-[#27272A]/60">
              Total Amount
            </span>
            <span className="font-black text-sm">{formatINR(order.totalAmount)}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-widest text-[#27272A]/60">
              Order Status
            </span>
            <span className="inline-block mt-0.5 px-2 py-0.5 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase tracking-wider font-bold">
              {order.orderStatus}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-widest text-[#27272A]/60">
              Payment Status
            </span>
            <span className="inline-block mt-0.5 px-2 py-0.5 bg-[#E8E2D9] text-[#0A0A0A] text-[10px] uppercase tracking-wider font-bold">
              {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Itemized List */}
        <div className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em]">
            Selected Garments
          </h3>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-2.5 border-b border-[#E8E2D9] text-xs"
            >
              <div>
                <span className="font-bold uppercase">{item.name}</span>
                <span className="text-[#27272A]/70 ml-2">
                  (Size: {item.size} × {item.quantity})
                </span>
              </div>
              <span className="font-extrabold">
                {formatINR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* WhatsApp Verification & Support CTA */}
        <div className="bg-[#E8E2D9] p-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
            Instant WhatsApp Confirmation & Payment Verification
          </p>
          <p className="text-xs text-[#27272A] leading-relaxed">
            Click below to send your pre-filled order receipt directly to our ZOVA concierge on WhatsApp for priority dispatch and UPI payment verification.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-6 bg-[#0A0A0A] hover:bg-[#27272A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-extrabold flex items-center justify-center gap-3 transition"
          >
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            <span>Send Order & Payment Details on WhatsApp</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 pt-2">
          <button
            onClick={() =>
              navigateTo(
                customerProfile ? 'customer-account' : 'track-order',
                null,
                'orders'
              )
            }
            className="px-6 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-bold"
          >
            Track Live Order Status
          </button>
          <button
            onClick={() => navigateTo('home')}
            className="text-xs uppercase tracking-[0.2em] font-bold underline"
          >
            Return to ZOVA Homepage
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FLIPKART-STYLE VISUAL ORDER TRACKING TIMELINE COMPONENT
// ============================================================================
function OrderTrackingTimeline({ orderStatus, paymentMethod }) {
  if (orderStatus === 'Cancelled') {
    return (
      <div className="p-4 bg-red-50 border border-red-200 flex items-center gap-3 text-red-800 text-xs">
        <XCircle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-black uppercase tracking-wider">Order Cancelled</p>
          <p className="text-[11px] mt-0.5">
            This order has been cancelled. Contact ZOVA WhatsApp Support if you need assistance.
          </p>
        </div>
      </div>
    );
  }

  const steps = [
    {
      key: 'placed',
      label: 'Order Placed',
      sub: 'Received by ZOVA'
    },
    {
      key: 'verified',
      label: paymentMethod === 'Online UPI' ? 'Payment Verified' : 'Order Confirmed',
      sub: paymentMethod === 'Online UPI' ? 'UPI Check' : 'COD Approved'
    },
    {
      key: 'processing',
      label: 'Processing',
      sub: 'Quality & Packing'
    },
    {
      key: 'shipped',
      label: 'Shipped',
      sub: 'In Transit'
    },
    {
      key: 'delivered',
      label: 'Delivered',
      sub: 'At Doorstep'
    }
  ];

  // Map 7 order statuses to step index (0..4)
  const statusStepMap = {
    'New Order': 0,
    'Payment Pending': 0,
    'Payment Verified': 1,
    Processing: 2,
    Shipped: 3,
    Delivered: 4
  };

  const currentStepIndex = statusStepMap[orderStatus] ?? 0;

  return (
    <div className="py-4 px-2">
      <div className="grid grid-cols-5 gap-1 sm:gap-2 relative">
        {steps.map((step, idx) => {
          const isCompleted = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div key={step.key} className="flex flex-col items-center text-center relative">
              {/* Connector Bar */}
              {idx > 0 && (
                <div
                  className={`absolute top-3.5 -left-1/2 w-full h-0.5 -z-0 ${
                    idx <= currentStepIndex ? 'bg-[#0A0A0A]' : 'bg-[#E8E2D9]'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-7 h-7 flex items-center justify-center text-[11px] font-black border-2 transition ${
                  isCompleted
                    ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                    : 'bg-[#FFFFFF] text-[#27272A]/40 border-[#E8E2D9]'
                } ${isCurrent ? 'ring-4 ring-[#E8E2D9]' : ''}`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <p
                className={`mt-2 text-[10px] sm:text-[11px] uppercase tracking-wider font-extrabold ${
                  isCompleted ? 'text-[#0A0A0A]' : 'text-[#27272A]/45'
                }`}
              >
                {step.label}
              </p>
              <p className="hidden sm:block text-[9px] text-[#27272A]/60 mt-0.5">
                {step.sub}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// CUSTOMER REGISTRATION & LOGIN PAGE (#/login & #/register)
// ============================================================================
function CustomerAuthPage({ onSuccess, onBack }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      setErrorMsg('Please use the Admin Portal (/admin) to sign in with the owner email.');
      return;
    }

    setLoading(true);
    try {
      if (authMode === 'register') {
        if (!fullName.trim() || !mobileNumber.trim()) {
          setErrorMsg('Please enter your Full Name and Mobile Number.');
          setLoading(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const profileData = {
          uid: cred.user.uid,
          fullName: fullName.trim(),
          email: email.trim(),
          mobileNumber: mobileNumber.trim(),
          gender: '',
          addresses: [],
          wishlist: [],
          createdAt: Date.now()
        };
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'customers', cred.user.uid),
          profileData
        );
        onSuccess('orders');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onSuccess('orders');
      }
    } catch (err) {
      console.error('Customer auth error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setAuthMode('login');
        setErrorMsg('An account with this email already exists. Please Sign In.');
      } else if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setErrorMsg('Invalid email or password. Please check your details or create a new account.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password must be at least 6 characters.');
      } else {
        setErrorMsg(err.message || 'Authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg('Enter your email address above first to receive a password reset link.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(`Password reset link sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not send reset email.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#0A0A0A] bg-[#FFFFFF]">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 bg-[#0A0A0A] text-[#FFFFFF] p-8 sm:p-10 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#D6CFC7]">
              ZOVA Client Privilege
            </p>
            <h1 className="text-3xl font-black uppercase tracking-[0.08em] leading-tight">
              {authMode === 'login' ? 'Welcome Back to ZOVA' : 'Create Your ZOVA Account'}
            </h1>
            <p className="text-xs text-[#E8E2D9]/80 leading-relaxed">
              Track live deliveries, manage saved addresses, save oversized drops to your wishlist, and experience one-click checkout.
            </p>
          </div>

          <div className="space-y-3 pt-10 text-xs text-[#D6CFC7]">
            <p className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" /> Real-time order tracking timeline
            </p>
            <p className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" /> Saved delivery addresses
            </p>
            <p className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" /> Personal streetwear wishlist
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
          {/* Tabs */}
          <div className="grid grid-cols-2 border border-[#0A0A0A]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className={`py-3 text-xs uppercase tracking-[0.18em] font-extrabold transition ${
                authMode === 'login'
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#F4F4F5]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className={`py-3 text-xs uppercase tracking-[0.18em] font-extrabold transition ${
                authMode === 'register'
                  ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#F4F4F5]'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rohan Verma"
                    className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                    Mobile Number (For Order Updates) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] uppercase tracking-[0.18em] font-bold">
                  Password *
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] uppercase tracking-wider text-[#27272A]/70 hover:text-[#0A0A0A] underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.22em] font-extrabold transition"
            >
              {loading
                ? 'Please Wait...'
                : authMode === 'register'
                ? 'Create ZOVA Account'
                : 'Sign In to My Account'}
            </button>
          </form>

          <div className="pt-2 flex items-center justify-between text-xs border-t border-[#E8E2D9]">
            <button onClick={onBack} className="uppercase tracking-wider font-bold underline">
              ← Back to Store
            </button>
            <button
              onClick={() => navigateTo('track-order')}
              className="uppercase tracking-wider font-bold text-[#27272A]/75 hover:text-[#0A0A0A]"
            >
              Track Guest Order →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FLIPKART-STYLE CUSTOMER ACCOUNT DASHBOARD (#/account)
// ============================================================================
function CustomerAccountDashboard({
  customerProfile,
  orders,
  products,
  settings,
  activeTab,
  setActiveTab,
  navigateTo,
  onBuyNow,
  onToggleWishlist,
  onLogout,
  showToast
}) {
  // If not signed in, redirect view to auth prompt
  if (!customerProfile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <User className="w-12 h-12 mx-auto text-[#0A0A0A]" />
        <h2 className="text-2xl font-black uppercase tracking-[0.12em]">
          Sign In to View Your Account
        </h2>
        <p className="text-xs text-[#27272A]/75">
          Access your orders, live tracking timeline, saved addresses, and wishlist.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigateTo('customer-auth')}
            className="px-8 py-4 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-extrabold"
          >
            Sign In / Register
          </button>
          <button
            onClick={() => navigateTo('track-order')}
            className="px-6 py-4 border border-[#0A0A0A] text-xs uppercase tracking-[0.2em] font-bold"
          >
            Track Guest Order
          </button>
        </div>
      </div>
    );
  }

  // Match customer's orders by UID, email, or normalized last-10-digits mobile number
  const customerOrders = useMemo(() => {
    const normalizePhone = (ph) => String(ph || '').replace(/\D/g, '').slice(-10);
    const custPhone = normalizePhone(customerProfile.mobileNumber);
    const custEmail = (customerProfile.email || '').trim().toLowerCase();

    return orders.filter((ord) => {
      if (ord.customerUid && ord.customerUid === customerProfile.uid) return true;
      if (
        custEmail &&
        ord.customerEmail &&
        ord.customerEmail.trim().toLowerCase() === custEmail
      ) {
        return true;
      }
      if (custPhone && custPhone.length === 10 && normalizePhone(ord.mobileNumber) === custPhone) {
        return true;
      }
      return false;
    });
  }, [orders, customerProfile]);

  const wishlistedProducts = useMemo(() => {
    const ids = customerProfile.wishlist || [];
    return products.filter((p) => ids.includes(p.id));
  }, [products, customerProfile.wishlist]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Flipkart-Style Account Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Greeting Card */}
          <div className="bg-[#0A0A0A] text-[#FFFFFF] p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#E8E2D9] text-[#0A0A0A] flex items-center justify-center font-black text-lg uppercase shrink-0">
              {(customerProfile.fullName || 'Z')[0]}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#D6CFC7]">
                Hello,
              </p>
              <h2 className="text-base font-black uppercase tracking-wider truncate">
                {customerProfile.fullName}
              </h2>
              <p className="text-[11px] text-[#D6CFC7]/70 truncate">
                {customerProfile.mobileNumber || customerProfile.email}
              </p>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="bg-[#FFFFFF] border border-[#E8E2D9] divide-y divide-[#E8E2D9]">
            {[
              {
                id: 'orders',
                label: `My Orders (${customerOrders.length})`,
                icon: PackageCheck
              },
              {
                id: 'profile',
                label: 'Profile Information',
                icon: User
              },
              {
                id: 'addresses',
                label: `Manage Addresses (${(customerProfile.addresses || []).length})`,
                icon: MapPinned
              },
              {
                id: 'wishlist',
                label: `My Wishlist (${wishlistedProducts.length})`,
                icon: Heart
              }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-5 py-4 text-xs uppercase tracking-[0.16em] font-bold transition ${
                    isActive
                      ? 'bg-[#F4F4F5] text-[#0A0A0A] border-l-4 border-[#0A0A0A]'
                      : 'text-[#27272A]/80 hover:bg-[#F4F4F5]/60'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              );
            })}

            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-5 py-4 text-xs uppercase tracking-[0.16em] font-bold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Right Content Workspace */}
        <div className="lg:col-span-9">
          {activeTab === 'orders' && (
            <CustomerOrdersSection
              customerOrders={customerOrders}
              allOrders={orders}
              settings={settings}
              navigateTo={navigateTo}
              showToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <CustomerProfileSection
              customerProfile={customerProfile}
              showToast={showToast}
            />
          )}

          {activeTab === 'addresses' && (
            <CustomerAddressesSection
              customerProfile={customerProfile}
              showToast={showToast}
            />
          )}

          {activeTab === 'wishlist' && (
            <CustomerWishlistSection
              wishlistedProducts={wishlistedProducts}
              navigateTo={navigateTo}
              onBuyNow={onBuyNow}
              onToggleWishlist={onToggleWishlist}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// --- CUSTOMER ACCOUNT SUB-SECTION 1: MY ORDERS & LIVE TRACKING ---
function CustomerOrdersSection({
  customerOrders,
  allOrders,
  settings,
  navigateTo,
  showToast
}) {
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [manualFoundOrder, setManualFoundOrder] = useState(null);
  const [lookupError, setLookupError] = useState('');

  const handleManualLookup = (e) => {
    e.preventDefault();
    setLookupError('');
    const cleanId = lookupOrderId.trim().toUpperCase();
    const cleanPhone = lookupPhone.replace(/\D/g, '').slice(-10);

    const found = allOrders.find(
      (o) =>
        o.orderId?.toUpperCase() === cleanId &&
        String(o.mobileNumber || '').replace(/\D/g, '').slice(-10) === cleanPhone
    );

    if (found) {
      setManualFoundOrder(found);
    } else {
      setManualFoundOrder(null);
      setLookupError('No order found matching that Order ID and 10-digit Mobile Number.');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'orders', orderId), {
        orderStatus: 'Cancelled',
        paymentStatus: 'Cancelled'
      });
      showToast(`Order ${orderId} has been cancelled.`);
    } catch (err) {
      console.error('Cancel order error:', err);
      showToast('Unable to cancel order right now.', 'error');
    }
  };

  const renderOrderCard = (ord) => {
    const canCancel = ['New Order', 'Payment Pending'].includes(ord.orderStatus);
    const itemsSummary = (ord.items || [])
      .map((i) => `${i.name} (${i.size} x${i.quantity})`)
      .join(', ');
    const whatsappSupportLink = `https://wa.me/${settings.whatsappNumber.replace(
      /\D/g,
      ''
    )}?text=${encodeURIComponent(
      `Hello ${settings.brandName} Support, I need an update on my Order ID: ${ord.orderId} (${itemsSummary}).`
    )}`;

    return (
      <div
        key={ord.orderId}
        className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 space-y-5"
      >
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E2D9] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-base font-black tracking-wider">{ord.orderId}</span>
              <span className="px-2.5 py-0.5 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase tracking-wider font-bold">
                {ord.orderStatus}
              </span>
              <span className="px-2.5 py-0.5 bg-[#E8E2D9] text-[#0A0A0A] text-[10px] uppercase tracking-wider font-bold">
                {ord.paymentMethod} • {ord.paymentStatus}
              </span>
            </div>
            <p className="text-[11px] text-[#27272A]/60 mt-1">
              Ordered on {ord.createdAtFormatted || 'Recently'}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[10px] uppercase tracking-widest text-[#27272A]/60 block">
              Total Paid / Payable
            </span>
            <span className="text-lg font-black">{formatINR(ord.totalAmount)}</span>
          </div>
        </div>

        {/* Flipkart-Style Visual Progress Timeline */}
        <div className="bg-[#F4F4F5] border border-[#E8E2D9] p-4">
          <p className="text-[10px] uppercase tracking-[0.2em] font-black text-[#27272A]/70 mb-2">
            Live Shipment & Status Tracking
          </p>
          <OrderTrackingTimeline
            orderStatus={ord.orderStatus}
            paymentMethod={ord.paymentMethod}
          />
        </div>

        {/* Product Items */}
        <div className="space-y-3">
          {(ord.items || []).map((item, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-20 object-cover bg-[#F4F4F5] border border-[#E8E2D9]"
              />
              <div className="flex-grow">
                <p className="text-xs font-black uppercase tracking-wider">{item.name}</p>
                <p className="text-[11px] text-[#27272A]/70 mt-0.5">
                  Size: <strong>{item.size}</strong> • Qty: <strong>{item.quantity}</strong>
                </p>
              </div>
              <span className="text-xs font-extrabold">
                {formatINR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Delivery Address & Actions */}
        <div className="pt-4 border-t border-[#E8E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="text-[#27272A]/80">
            <span className="font-bold text-[#0A0A0A] uppercase tracking-wider">
              Delivering To:{' '}
            </span>
            {ord.customerName} ({ord.mobileNumber}) — {ord.address}, {ord.city}, {ord.state} -{' '}
            {ord.pinCode}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={whatsappSupportLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp Help</span>
            </a>

            {canCancel && (
              <button
                type="button"
                onClick={() => handleCancelOrder(ord.orderId)}
                className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 text-[11px] uppercase tracking-wider font-bold"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6">
        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-[0.1em]">
          My Orders & Live Tracking
        </h1>
        <p className="text-xs text-[#27272A]/70 mt-1">
          Track every order in real time from placement to doorstep delivery.
        </p>

        {/* Link Guest Order by Order ID & Mobile */}
        <form
          onSubmit={handleManualLookup}
          className="mt-5 pt-5 border-t border-[#E8E2D9] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-4">
            <label className="block text-[10px] uppercase tracking-wider font-bold mb-1">
              Track Any Order ID (e.g. ZOVA-123456)
            </label>
            <input
              type="text"
              value={lookupOrderId}
              onChange={(e) => setLookupOrderId(e.target.value)}
              placeholder="ZOVA-XXXXXX"
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs uppercase font-mono"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-[10px] uppercase tracking-wider font-bold mb-1">
              Registered Mobile Number
            </label>
            <input
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-wider font-bold"
            >
              Track Order
            </button>
          </div>
        </form>

        {lookupError && (
          <p className="mt-3 text-xs text-red-600 font-semibold">{lookupError}</p>
        )}
      </div>

      {manualFoundOrder && (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest font-black text-[#0A0A0A]">
            Searched Order Result:
          </p>
          {renderOrderCard(manualFoundOrder)}
        </div>
      )}

      {customerOrders.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-12 text-center space-y-4">
          <PackageCheck className="w-12 h-12 mx-auto text-[#27272A]/30" />
          <h3 className="text-sm font-black uppercase tracking-[0.18em]">
            No Orders Placed Under This Account Yet
          </h3>
          <p className="text-xs text-[#27272A]/70 max-w-md mx-auto">
            Placed an order as a guest earlier? Use the Order ID + Mobile lookup bar above to inspect its live status.
          </p>
          <button
            onClick={() => navigateTo('shop-all')}
            className="px-8 py-3.5 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-bold"
          >
            Explore ZOVA Streetwear
          </button>
        </div>
      ) : (
        <div className="space-y-5">{customerOrders.map(renderOrderCard)}</div>
      )}
    </div>
  );
}

// --- CUSTOMER ACCOUNT SUB-SECTION 2: PROFILE INFORMATION ---
function CustomerProfileSection({ customerProfile, showToast }) {
  const [fullName, setFullName] = useState(customerProfile.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(customerProfile.mobileNumber || '');
  const [gender, setGender] = useState(customerProfile.gender || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(customerProfile.fullName || '');
    setMobileNumber(customerProfile.mobileNumber || '');
    setGender(customerProfile.gender || '');
  }, [customerProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
        {
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          gender
        }
      );
      showToast('Personal profile information updated');
    } catch (err) {
      console.error('Profile update error:', err);
      showToast('Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-6">
      <div className="border-b border-[#E8E2D9] pb-4">
        <h1 className="text-xl font-black uppercase tracking-[0.12em]">
          Personal Profile Information
        </h1>
        <p className="text-xs text-[#27272A]/70 mt-1">
          Keep your contact details updated for order tracking and WhatsApp notifications.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-5 max-w-xl">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
            Registered Email Address (Read-Only)
          </label>
          <input
            type="email"
            disabled
            value={customerProfile.email || ''}
            className="w-full px-4 py-3 bg-[#F4F4F5]/60 border border-[#E8E2D9] text-sm text-[#27272A]/60 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
            Mobile Number (Links Guest Orders Automatically)
          </label>
          <input
            type="tel"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="9876543210"
            className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-2">
            Gender Preference
          </label>
          <div className="flex gap-3">
            {['Male', 'Female', 'Unisex / Prefer Not to Say'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`px-4 py-2.5 text-xs font-bold border transition ${
                  gender === g
                    ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                    : 'bg-[#F4F4F5] text-[#0A0A0A] border-[#E8E2D9]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.2em] font-extrabold transition"
        >
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
}

// --- CUSTOMER ACCOUNT SUB-SECTION 3: MANAGE ADDRESSES ---
function CustomerAddressesSection({ customerProfile, showToast }) {
  const addresses = customerProfile.addresses || [];
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState(customerProfile.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(customerProfile.mobileNumber || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const newEntry = {
        id: `addr-${Date.now()}`,
        label,
        fullName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pinCode: pinCode.trim(),
        isDefault: addresses.length === 0
      };
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
        { addresses: [...addresses, newEntry] }
      );
      setShowAddForm(false);
      setAddress('');
      setCity('');
      setStateName('');
      setPinCode('');
      showToast('Delivery address saved');
    } catch (err) {
      console.error('Add address error:', err);
      showToast('Could not save address', 'error');
    }
  };

  const handleSetDefault = async (addrId) => {
    try {
      const updated = addresses.map((a) => ({
        ...a,
        isDefault: a.id === addrId
      }));
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
        { addresses: updated }
      );
      showToast('Default delivery address updated');
    } catch (err) {
      console.error('Default address error:', err);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const updated = addresses.filter((a) => a.id !== addrId);
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'customers', customerProfile.uid),
        { addresses: updated }
      );
      showToast('Address removed');
    } catch (err) {
      console.error('Delete address error:', err);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E2D9] pb-4">
        <div>
          <h1 className="text-xl font-black uppercase tracking-[0.12em]">
            Manage Saved Addresses
          </h1>
          <p className="text-xs text-[#27272A]/70 mt-1">
            Your default address automatically pre-fills during ZOVA checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-5 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.16em] font-bold flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddAddress}
          className="bg-[#F4F4F5] border border-[#0A0A0A] p-6 space-y-4"
        >
          <div className="flex gap-2">
            {['Home', 'Work', 'Studio'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setLabel(tag)}
                className={`px-3.5 py-1.5 text-xs uppercase font-bold border ${
                  label === tag
                    ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                    : 'bg-[#FFFFFF] border-[#E8E2D9]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Recipient Full Name"
              className="px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
            />
            <input
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Mobile Number"
              className="px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
            />
          </div>

          <textarea
            rows={2}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House/Flat No., Building, Street, Area"
            className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
            />
            <input
              type="text"
              required
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State"
              className="px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
            />
            <input
              type="text"
              required
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="PIN Code"
              className="px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-xs"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-5 py-2.5 border border-[#0A0A0A] text-xs uppercase font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase font-extrabold"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <p className="text-xs text-[#27272A]/60 py-8 text-center">
          No saved addresses yet. Click &ldquo;Add New Address&rdquo; to store your delivery location.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="border border-[#E8E2D9] p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase tracking-widest font-bold">
                    {addr.label}
                  </span>
                  {addr.isDefault ? (
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-700">
                      Default Address
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[10px] uppercase tracking-wider font-bold underline"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
                <p className="text-sm font-black">
                  {addr.fullName} • {addr.mobileNumber}
                </p>
                <p className="text-xs text-[#27272A]/80 mt-1 leading-relaxed">
                  {addr.address}, {addr.city}, {addr.state} - {addr.pinCode}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E8E2D9] flex justify-end">
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="text-xs text-red-600 hover:underline font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- CUSTOMER ACCOUNT SUB-SECTION 4: MY WISHLIST ---
function CustomerWishlistSection({
  wishlistedProducts,
  navigateTo,
  onBuyNow,
  onToggleWishlist
}) {
  return (
    <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-6">
      <div className="border-b border-[#E8E2D9] pb-4">
        <h1 className="text-xl font-black uppercase tracking-[0.12em]">
          My Saved Wishlist ({wishlistedProducts.length})
        </h1>
        <p className="text-xs text-[#27272A]/70 mt-1">
          Your curated ZOVA oversized pieces saved for instant purchase.
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="py-12 text-center space-y-4">
          <Heart className="w-10 h-10 mx-auto text-[#27272A]/30" />
          <p className="text-xs uppercase tracking-widest font-bold text-[#27272A]/70">
            Your wishlist is empty
          </p>
          <button
            onClick={() => navigateTo('shop-all')}
            className="px-6 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-wider font-bold"
          >
            Browse Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlistedProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              navigateTo={navigateTo}
              onBuyNow={onBuyNow}
              wishlist={wishlistedProducts.map((p) => p.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PUBLIC GUEST & CUSTOMER ORDER TRACKING PAGE (#/track-order)
// ============================================================================
function GuestOrderTrackPage({ orders, settings, customerProfile, navigateTo }) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [mobileInput, setMobileInput] = useState('');
  const [matchedOrder, setMatchedOrder] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = (e) => {
    e.preventDefault();
    setSearched(true);
    const cleanId = orderIdInput.trim().toUpperCase();
    const cleanPhone = mobileInput.replace(/\D/g, '').slice(-10);

    const found = orders.find(
      (o) =>
        o.orderId?.toUpperCase() === cleanId &&
        String(o.mobileNumber || '').replace(/\D/g, '').slice(-10) === cleanPhone
    );
    setMatchedOrder(found || null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
      <div className="border-b border-[#E8E2D9] pb-6">
        <p className="text-xs uppercase tracking-[0.28em] text-[#27272A]/60 mb-2">
          Real-Time Dispatch Status
        </p>
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.08em]">
          Track Your ZOVA Order
        </h1>
        <p className="text-xs text-[#27272A]/80 mt-2">
          Enter your Order ID (e.g., <strong>ZOVA-482910</strong>) and the 10-digit mobile number used during checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-[#F4F4F5] border border-[#E8E2D9] p-6 sm:p-8 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
              Order ID *
            </label>
            <input
              type="text"
              required
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="ZOVA-XXXXXX"
              className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-sm uppercase font-mono focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] font-bold mb-1.5">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-4 py-3 bg-[#FFFFFF] border border-[#E8E2D9] text-sm focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.22em] font-extrabold flex items-center justify-center gap-2 transition"
        >
          <SearchCheck className="w-4 h-4" />
          <span>Check Live Order Status</span>
        </button>
      </form>

      {searched && !matchedOrder && (
        <div className="p-6 bg-red-50 border border-red-200 text-red-800 text-xs space-y-1">
          <p className="font-black uppercase tracking-wider">Order Not Found</p>
          <p>
            Please verify that both the Order ID and 10-digit mobile number match your order receipt.
          </p>
        </div>
      )}

      {matchedOrder && (
        <div className="bg-[#FFFFFF] border-2 border-[#0A0A0A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E2D9] pb-4">
            <div>
              <span className="text-lg font-black">{matchedOrder.orderId}</span>
              <p className="text-xs text-[#27272A]/70">
                Customer: <strong>{matchedOrder.customerName}</strong> • Placed:{' '}
                {matchedOrder.createdAtFormatted}
              </p>
            </div>
            <span className="px-3 py-1 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-wider font-extrabold">
              {matchedOrder.orderStatus}
            </span>
          </div>

          <OrderTrackingTimeline
            orderStatus={matchedOrder.orderStatus}
            paymentMethod={matchedOrder.paymentMethod}
          />

          <div className="space-y-2 border-t border-[#E8E2D9] pt-4 text-xs">
            {(matchedOrder.items || []).map((item, i) => (
              <div key={i} className="flex justify-between">
                <span>
                  {item.name} — Size <strong>{item.size}</strong> × {item.quantity}
                </span>
                <span className="font-bold">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-[#E8E2D9] font-black text-sm">
              <span>Total ({matchedOrder.paymentMethod})</span>
              <span>{formatINR(matchedOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(
                /\D/g,
                ''
              )}?text=${encodeURIComponent(
                `Hello ${settings.brandName}, checking status for Order ID: ${matchedOrder.orderId}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-wider font-bold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Contact Support on WhatsApp</span>
            </a>

            {!customerProfile && (
              <button
                onClick={() => navigateTo('customer-auth')}
                className="text-xs uppercase tracking-wider font-bold underline"
              >
                Create Account to Save Orders →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// INFORMATIONAL & POLICY PAGES (About, Contact, Privacy, Terms, Shipping, Returns)
// ============================================================================
function InfoAndPolicyPage({ pageKey, settings, navigateTo, showToast }) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  if (pageKey === 'about') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="border-b border-[#E8E2D9] pb-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#27272A]/60 mb-2">
            Brand Manifesto
          </p>
          <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-[0.08em]">
            About {settings.brandName}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <img
            src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=85"
            alt="About ZOVA"
            className="w-full aspect-[4/5] object-cover border border-[#E8E2D9]"
          />
          <div className="space-y-6">
            <h2 className="text-2xl font-black uppercase tracking-[0.08em]">
              Architectural Proportions. Streetwear Soul.
            </h2>
            <p className="text-sm text-[#27272A] leading-relaxed">
              {settings.aboutText}
            </p>
            <p className="text-sm text-[#27272A] leading-relaxed">
              From 320 GSM drop-shoulder tees to 14.5oz raw selvedge baggy jeans, every piece is engineered in limited studio runs to elevate everyday street uniforms.
            </p>
            <button
              onClick={() => navigateTo('shop-all')}
              className="px-8 py-4 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-bold"
            >
              Explore The Collection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pageKey === 'contact') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="border-b border-[#E8E2D9] pb-8 mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[#27272A]/60 mb-2">
            Client Concierge
          </p>
          <h1 className="text-4xl font-black uppercase tracking-[0.08em]">
            Contact {settings.brandName}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6 bg-[#F4F4F5] p-8 border border-[#E8E2D9]">
            <h2 className="text-lg font-black uppercase tracking-[0.14em]">
              Direct Support Channels
            </h2>
            <p className="text-xs text-[#27272A] leading-relaxed">
              Need sizing guidance on our oversized silhouettes, UPI payment verification, or order tracking? Reach our team directly.
            </p>
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#0A0A0A]" />
                <span>WhatsApp / Phone: {formatPhoneDisplay(settings.whatsappNumber)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#0A0A0A]" />
                <span>Email: {settings.supportEmail}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#0A0A0A]" />
                <span>Studio & Dispatch Hub: Mumbai & New Delhi, India</span>
              </div>
            </div>
            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] font-bold"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Chat on WhatsApp Now
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContactName('');
              setContactEmail('');
              setContactMessage('');
              showToast('Message received by ZOVA Client Concierge.');
            }}
            className="space-y-4 border border-[#E8E2D9] p-8"
          >
            <h2 className="text-lg font-black uppercase tracking-[0.14em]">
              Send an Inquiry
            </h2>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Your Full Name"
              className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Your Email Address"
              className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
            <textarea
              rows={4}
              required
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Order ID, sizing question, or press inquiry..."
              className="w-full px-4 py-3 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
            <button
              type="submit"
              className="w-full py-4 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.2em] font-extrabold"
            >
              Submit Inquiry
            </button>
          </form>
        </div>
      </div>
    );
  }

  const policyContent = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'ZOVA respects your personal privacy. We do not require customer account creation or store unnecessary personal profiles.',
        'Information collected during guest checkout—such as your full name, mobile number, and delivery address—is used strictly for order fulfillment, courier dispatch, and payment verification.',
        'We never sell, rent, or publicly expose customer records to third-party marketers.'
      ]
    },
    terms: {
      title: 'Terms & Conditions',
      paragraphs: [
        'Welcome to ZOVA. By placing an order through our storefront, you agree to provide accurate delivery details and valid payment confirmation.',
        'All garment designs, photography, and ZOVA trademarks remain the exclusive intellectual property of ZOVA Streetwear.',
        'For Online UPI orders, dispatch commences once payment receipt is verified by our finance desk.'
      ]
    },
    shipping: {
      title: 'Shipping Policy',
      paragraphs: [
        'All ZOVA orders are dispatched within 24 to 48 business hours from our fulfillment studio.',
        'Standard transit across metro cities takes 2–4 business days, and 4–6 business days for rest of India.',
        'Tracking details are shared directly via WhatsApp and SMS once your parcel leaves our warehouse.'
      ]
    },
    returns: {
      title: 'Return & Refund Policy',
      paragraphs: [
        'We offer hassle-free 7-day size exchanges and returns on unworn, unwashed garments with original ZOVA tags intact.',
        'To initiate a size exchange or return, contact our WhatsApp Concierge with your Order ID within 7 days of delivery.',
        'Approved refunds for prepaid UPI orders are processed back to the original UPI ID within 3–5 business days.'
      ]
    }
  };

  const activePolicy = policyContent[pageKey] || policyContent.privacy;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
      <p className="text-xs uppercase tracking-[0.25em] text-[#27272A]/60">
        ZOVA Legal & Client Care
      </p>
      <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.08em] border-b border-[#E8E2D9] pb-6">
        {activePolicy.title}
      </h1>
      <div className="space-y-4 text-sm text-[#27272A] leading-relaxed">
        {activePolicy.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// FOOTER COMPONENT
// ============================================================================
function Footer({ settings, navigateTo, onOpenAdmin }) {
  return (
    <footer className="bg-[#0A0A0A] text-[#FFFFFF] border-t border-[#27272A] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <h3 className="text-2xl font-black tracking-[0.28em] uppercase">
            {settings.brandName}
          </h3>
          <p className="text-xs text-[#D6CFC7]/80 leading-relaxed">
            Luxury oversized streetwear crafted with heavyweight fabrics, architectural silhouettes, and raw selvedge denims.
          </p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D6CFC7]">
            COD & Direct UPI Accepted
          </p>
        </div>

        {/* Collections */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase tracking-[0.22em] text-[#D6CFC7]">
            Collections
          </h4>
          <ul className="space-y-2 text-xs text-[#FFFFFF]/80">
            <li>
              <button onClick={() => navigateTo('shop-all')} className="hover:underline">
                Shop All Products
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('t-shirts')} className="hover:underline">
                Oversized / Baggy T-Shirts
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('baggy-jeans')} className="hover:underline">
                Baggy Jeans
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('new-arrivals')} className="hover:underline">
                New Arrivals
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('best-sellers')} className="hover:underline">
                Best Sellers
              </button>
            </li>
          </ul>
        </div>

        {/* Brand & Legal */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase tracking-[0.22em] text-[#D6CFC7]">
            Client Care & Policies
          </h4>
          <ul className="space-y-2 text-xs text-[#FFFFFF]/80">
            <li>
              <button onClick={() => navigateTo('about')} className="hover:underline">
                About Zova
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('contact')} className="hover:underline">
                Contact Us
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('shipping')} className="hover:underline">
                Shipping Policy
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('returns')} className="hover:underline">
                Return & Refund Policy
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('privacy')} className="hover:underline">
                Privacy Policy
              </button>
            </li>
            <li>
              <button onClick={() => navigateTo('terms')} className="hover:underline">
                Terms & Conditions
              </button>
            </li>
          </ul>
        </div>

        {/* Concierge & Admin Access */}
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-[0.22em] text-[#D6CFC7]">
            Concierge
          </h4>
          <p className="text-xs text-[#FFFFFF]/80">
            WhatsApp: {formatPhoneDisplay(settings.whatsappNumber)}
          </p>
          <p className="text-xs text-[#FFFFFF]/80">{settings.supportEmail}</p>
          <div className="pt-2">
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#FFFFFF] bg-[#18181B] hover:bg-[#27272A] border border-[#3F3F46] px-3.5 py-2.5 font-bold transition"
            >
              <Lock className="w-3.5 h-3.5 text-[#E8E2D9]" />
              <span>Admin Portal (#/admin)</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[#27272A] py-6 px-4 text-center text-[11px] uppercase tracking-[0.2em] text-[#D6CFC7]/60">
        © {new Date().getFullYear()} {settings.brandName} STREETWEAR. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
}

// ============================================================================
// SECURE ADMIN LOGIN PAGE (/admin — NO HARDCODED CREDENTIALS)
// ============================================================================
function AdminLoginPage({ onSuccess, onBackToStore }) {
  const [email, setEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('signin'); // 'signin' | 'activate'
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const adminPortalUrl = useMemo(() => {
    try {
      const base = window.location.href.split('#')[0];
      return `${base}#/admin`;
    } catch {
      return '#/admin';
    }
  }, []);

  const copyAdminUrl = () => {
    navigator.clipboard?.writeText(adminPortalUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAdminAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      setErrorMsg('Access denied. Only the authorized ZOVA owner email can access /admin.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'activate') {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onSuccess();
    } catch (err) {
      console.error('Admin auth error:', err);
      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setErrorMsg(
          'Sign-in failed. If this is your first time logging in, switch to "First-Time Activate" above to set your password in Firebase Authentication.'
        );
      } else if (err.code === 'auth/email-already-in-use') {
        setMode('signin');
        setErrorMsg('Admin account is already activated. Please use "Admin Sign In".');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password must be at least 6 characters.');
      } else {
        setErrorMsg(err.message || 'Authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg('');
    setInfoMsg('');
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      setErrorMsg('Enter the authorized owner email to send a password reset link.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(`Password reset email dispatched to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to send reset email.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121214] border border-[#27272A] p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#FFFFFF] text-[#0A0A0A] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-[0.25em] pt-2">
            ZOVA ADMIN PORTAL
          </h1>
          <p className="text-xs text-[#D6CFC7]/70 uppercase tracking-[0.16em]">
            Standalone Store Control Center (#/admin)
          </p>
        </div>

        {/* Dedicated Admin URL Bar */}
        <div className="bg-[#0A0A0A] border border-[#27272A] p-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-[#D6CFC7] truncate">
            {adminPortalUrl}
          </span>
          <button
            type="button"
            onClick={copyAdminUrl}
            className="px-2.5 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 shrink-0"
          >
            <Copy className="w-3 h-3" />
            <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="grid grid-cols-2 border border-[#27272A]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`py-2.5 text-[11px] uppercase tracking-wider font-bold transition ${
              mode === 'signin'
                ? 'bg-[#FFFFFF] text-[#0A0A0A]'
                : 'bg-transparent text-[#D6CFC7] hover:bg-[#27272A]/50'
            }`}
          >
            Admin Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('activate');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`py-2.5 text-[11px] uppercase tracking-wider font-bold transition ${
              mode === 'activate'
                ? 'bg-[#FFFFFF] text-[#0A0A0A]'
                : 'bg-transparent text-[#D6CFC7] hover:bg-[#27272A]/50'
            }`}
          >
            First-Time Activate
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-950/70 border border-red-800 text-red-200 text-xs leading-relaxed">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs leading-relaxed">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleAdminAuth} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#D6CFC7] font-bold mb-1.5">
              Authorized Owner Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={AUTHORIZED_ADMIN_EMAIL}
              className="w-full px-4 py-3 bg-[#0A0A0A] border border-[#27272A] text-sm text-[#FFFFFF] focus:outline-none focus:border-[#D6CFC7]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#D6CFC7] font-bold">
                Password
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-[10px] uppercase tracking-wider text-[#D6CFC7]/70 hover:text-[#FFFFFF] underline"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your secure password"
              className="w-full px-4 py-3 bg-[#0A0A0A] border border-[#27272A] text-sm text-[#FFFFFF] focus:outline-none focus:border-[#D6CFC7]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#E8E2D9] text-xs uppercase tracking-[0.22em] font-extrabold transition"
          >
            {loading
              ? 'Authenticating...'
              : mode === 'activate'
              ? 'Activate Admin Account'
              : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div className="pt-2 border-t border-[#27272A] text-center">
          <button
            type="button"
            onClick={onBackToStore}
            className="text-[11px] uppercase tracking-widest text-[#D6CFC7]/60 hover:text-[#FFFFFF]"
          >
            ← Return to Live ZOVA Storefront
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPLETE STANDALONE ADMIN PORTAL DASHBOARD (#/admin)
// ============================================================================
function AdminDashboard({
  products,
  orders,
  settings,
  showToast,
  onExitToStore,
  onLogout
}) {
  const [activeTab, setActiveTab] = useState('overview'); // overview, products, orders, payments, settings
  const [copiedStoreLink, setCopiedStoreLink] = useState(false);
  const [copiedAdminLink, setCopiedAdminLink] = useState(false);

  const portalLinks = useMemo(() => {
    try {
      const base = window.location.href.split('#')[0];
      return {
        storefront: base,
        admin: `${base}#/admin`
      };
    } catch {
      return {
        storefront: '/',
        admin: '#/admin'
      };
    }
  }, []);

  const copyPortalLink = (type) => {
    const targetUrl = type === 'admin' ? portalLinks.admin : portalLinks.storefront;
    navigator.clipboard?.writeText(targetUrl);
    if (type === 'admin') {
      setCopiedAdminLink(true);
      setTimeout(() => setCopiedAdminLink(false), 2200);
    } else {
      setCopiedStoreLink(true);
      setTimeout(() => setCopiedStoreLink(false), 2200);
    }
    showToast(`${type === 'admin' ? 'Admin Portal (#/admin)' : 'Live Storefront'} link copied!`);
  };

  // KPI & Stock Sold Analytics Calculation
  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalOrders = orders.length;
    const totalProducts = products.length;

    // Total Stock Sold across all non-cancelled orders
    const totalStockSold = activeOrders.reduce((sum, ord) => {
      const orderQty = (ord.items || []).reduce(
        (itemSum, it) => itemSum + (Number(it.quantity) || 0),
        0
      );
      return sum + orderQty;
    }, 0);

    // Remaining Stock Units across catalog
    const remainingStock = products.reduce(
      (sum, prod) => sum + (Number(prod.stock) || 0),
      0
    );

    const totalSales = activeOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );

    const pendingOrders = orders.filter((o) =>
      ['New Order', 'Payment Pending', 'Processing'].includes(o.orderStatus)
    ).length;

    const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

    const paymentPending = orders.filter(
      (o) => o.paymentStatus === 'Verification Pending' || o.paymentStatus === 'COD Pending'
    ).length;

    return {
      totalOrders,
      totalProducts,
      totalStockSold,
      remainingStock,
      totalSales,
      pendingOrders,
      completedOrders,
      paymentPending
    };
  }, [orders, products]);

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-[#0A0A0A] flex flex-col lg:flex-row">
      {/* Standalone Admin Sidebar */}
      <aside className="w-full lg:w-72 bg-[#0A0A0A] text-[#FFFFFF] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-[#27272A] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xl font-black tracking-[0.25em] uppercase">
                {settings.brandName}
              </span>
              <span className="px-2 py-0.5 bg-[#E8E2D9] text-[#0A0A0A] text-[9px] uppercase tracking-widest font-black">
                #/admin
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D6CFC7]/70 block">
              Standalone Admin Control Center
            </span>
            <span className="inline-block mt-1 px-2.5 py-1 bg-[#18181B] border border-[#27272A] text-[#E8E2D9] text-[10px] font-mono truncate max-w-full">
              {auth.currentUser?.email || AUTHORIZED_ADMIN_EMAIL}
            </span>
          </div>

          {/* Direct Storefront <-> Admin Portal Connection Box */}
          <div className="mx-4 mt-4 p-3.5 bg-[#121214] border border-[#27272A] space-y-2.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D6CFC7] font-bold">
              Connected Portal Links
            </p>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={onExitToStore}
                className="text-left text-[#FFFFFF] hover:text-[#E8E2D9] font-semibold flex items-center gap-1.5 truncate"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#D6CFC7]" />
                <span className="truncate">Live Storefront</span>
              </button>
              <button
                type="button"
                onClick={() => copyPortalLink('store')}
                className="px-2 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[9px] uppercase font-bold shrink-0"
              >
                {copiedStoreLink ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#D6CFC7] font-mono truncate">
                {portalLinks.admin}
              </span>
              <button
                type="button"
                onClick={() => copyPortalLink('admin')}
                className="px-2 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[9px] uppercase font-bold shrink-0"
              >
                {copiedAdminLink ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <nav className="p-4 space-y-1.5">
            {[
              { id: 'overview', label: 'Overview & Stock Sold', icon: LayoutDashboard },
              { id: 'products', label: 'Sell T-Shirts & Products', icon: Package },
              { id: 'orders', label: 'Order Management', icon: Truck },
              { id: 'payments', label: 'Payment Verification', icon: CreditCard },
              { id: 'settings', label: 'Website & UPI Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.14em] font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-[#FFFFFF] text-[#0A0A0A]'
                      : 'text-[#D6CFC7] hover:bg-[#27272A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#27272A] space-y-2">
          <button
            onClick={onExitToStore}
            className="w-full py-2.5 px-4 bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#E8E2D9] text-xs uppercase tracking-wider font-extrabold transition"
          >
            Open Live Storefront
          </button>
          <button
            onClick={onLogout}
            className="w-full py-2.5 px-4 bg-red-950/60 text-red-200 hover:bg-red-900/60 text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-grow p-6 sm:p-10 overflow-y-auto space-y-6">
        {/* Top Portal Connection Banner */}
        <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] uppercase tracking-wider font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Connected to Live ZOVA Store
            </span>
            <span className="text-[#27272A]/70">
              Admin URL: <strong className="font-mono text-[#0A0A0A]">{portalLinks.admin}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyPortalLink('admin')}
              className="px-3.5 py-2 bg-[#F4F4F5] hover:bg-[#E8E2D9] border border-[#E8E2D9] text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Admin Link</span>
            </button>
            <button
              type="button"
              onClick={onExitToStore}
              className="px-3.5 py-2 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Go to Website</span>
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <AdminOverviewTab
            stats={stats}
            orders={orders}
            products={products}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === 'products' && (
          <AdminProductsTab products={products} orders={orders} showToast={showToast} />
        )}
        {activeTab === 'orders' && (
          <AdminOrdersTab orders={orders} showToast={showToast} />
        )}
        {activeTab === 'payments' && (
          <AdminPaymentsTab orders={orders} showToast={showToast} />
        )}
        {activeTab === 'settings' && (
          <AdminSettingsTab settings={settings} showToast={showToast} />
        )}
      </div>
    </div>
  );
}

// --- TAB 1: OVERVIEW KPIs (INCLUDING STOCK SOLD, REMAINING STOCK, PENDING & COMPLETED ORDERS) ---
function AdminOverviewTab({ stats, orders, products, setActiveTab }) {
  const kpiCards = [
    { label: 'Total Stock Sold (Units)', value: `${stats.totalStockSold} pcs`, icon: Package },
    { label: 'Remaining Stock in Store', value: `${stats.remainingStock} pcs`, icon: SlidersHorizontal },
    { label: 'Total Sales Revenue', value: formatINR(stats.totalSales), icon: TrendingUp },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Completed / Delivered', value: stats.completedOrders, icon: CheckCircle2 },
    { label: 'Payment Pending', value: stats.paymentPending, icon: AlertCircle }
  ];

  // Calculate per-product sold count
  const soldByProduct = useMemo(() => {
    const map = {};
    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .forEach((ord) => {
        (ord.items || []).forEach((it) => {
          const key = it.productId || it.name;
          map[key] = (map[key] || 0) + (Number(it.quantity) || 0);
        });
      });
    return map;
  }, [orders]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.1em]">
            Store & Stock Analytics Overview
          </h1>
          <p className="text-xs text-[#27272A]/70 mt-1">
            Live tracking of units sold, remaining inventory, pending orders, and completed deliveries.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('products')}
          className="px-5 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] font-extrabold flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Sell New T-Shirt / Item</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={i}
              className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#27272A]/60 font-bold">
                  {kpi.label}
                </p>
                <p className="text-2xl sm:text-3xl font-black mt-2">{kpi.value}</p>
              </div>
              <div className="w-11 h-11 bg-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Stock Sold vs Remaining Inventory */}
      <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-black uppercase tracking-[0.18em]">
            Stock Sold vs Remaining Inventory
          </h2>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs uppercase tracking-wider font-bold underline"
          >
            Manage Prices & Stock
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F5] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Garment</th>
                <th className="p-3">Selling Price</th>
                <th className="p-3">Stock Sold</th>
                <th className="p-3">Remaining Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {products.map((prod) => {
                const soldUnits = soldByProduct[prod.id] || soldByProduct[prod.name] || 0;
                const activePrice =
                  prod.discountPrice && prod.discountPrice < prod.price
                    ? prod.discountPrice
                    : prod.price;
                return (
                  <tr key={prod.id}>
                    <td className="p-3 font-bold uppercase">{prod.name}</td>
                    <td className="p-3 font-bold">{formatINR(activePrice)}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] font-bold">
                        {soldUnits} sold
                      </span>
                    </td>
                    <td className="p-3 font-bold text-emerald-800">
                      {prod.stock} units left
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders Snapshot */}
      <div className="bg-[#FFFFFF] border border-[#E8E2D9] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-black uppercase tracking-[0.18em]">
            Recent Customer Orders (Pending & Completed)
          </h2>
          <button
            onClick={() => setActiveTab('orders')}
            className="text-xs uppercase tracking-wider font-bold underline"
          >
            Manage All Orders
          </button>
        </div>

        {orders.length === 0 ? (
          <p className="text-xs text-[#27272A]/60 py-6">
            No customer orders recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F5] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2D9]">
                {orders.slice(0, 6).map((ord) => (
                  <tr key={ord.orderId}>
                    <td className="p-3 font-bold">{ord.orderId}</td>
                    <td className="p-3">{ord.customerName}</td>
                    <td className="p-3 font-bold">{formatINR(ord.totalAmount)}</td>
                    <td className="p-3">{ord.paymentMethod}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] uppercase font-bold">
                        {ord.orderStatus}
                      </span>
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
}

// --- TAB 2: T-SHIRT & PRODUCT SELLER STUDIO (UPLOAD IMAGE, SET PRICE, LOWER/DROP PRICE, SELL) ---
function AdminProductsTab({ products, orders, showToast }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(true);
  const [quickPriceDrafts, setQuickPriceDrafts] = useState({});
  const [quickOriginalDrafts, setQuickOriginalDrafts] = useState({});

  const emptyForm = {
    name: '',
    category: 'Oversized / Baggy T-Shirts',
    tags: ['New Arrivals', 'Best Sellers'],
    price: '',
    discountPrice: '',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 30,
    image: '',
    description: ''
  };
  const [formData, setFormData] = useState(emptyForm);

  // Sync quick-edit price inputs with current products
  useEffect(() => {
    const sellingMap = {};
    const origMap = {};
    products.forEach((p) => {
      sellingMap[p.id] =
        p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
      origMap[p.id] = p.price;
    });
    setQuickPriceDrafts(sellingMap);
    setQuickOriginalDrafts(origMap);
  }, [products]);

  const soldByProduct = useMemo(() => {
    const map = {};
    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .forEach((ord) => {
        (ord.items || []).forEach((it) => {
          const key = it.productId || it.name;
          map[key] = (map[key] || 0) + (Number(it.quantity) || 0);
        });
      });
    return map;
  }, [orders]);

  const openCreateForm = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name || '',
      category: prod.category || 'Oversized / Baggy T-Shirts',
      tags: prod.tags || [],
      price: prod.price || '',
      discountPrice: prod.discountPrice || '',
      sizes: prod.sizes || ['S', 'M', 'L', 'XL', 'XXL'],
      stock: prod.stock ?? 20,
      image: prod.image || '',
      description: prod.description || ''
    });
    setShowForm(true);
  };

  // Support local file upload converted to base64 data URI (compressed for Firestore)
  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setFormData((prev) => ({ ...prev, image: compressedDataUrl }));
        showToast('T-Shirt image uploaded & preview updated');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleSize = (sz) => {
    setFormData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz]
    }));
  };

  const toggleTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      const regularPrice = Number(formData.price);
      const discPrice = formData.discountPrice ? Number(formData.discountPrice) : null;

      const payload = {
        name: formData.name.trim().toUpperCase(),
        category: formData.category,
        tags: formData.tags,
        price: regularPrice,
        discountPrice: discPrice && discPrice < regularPrice ? discPrice : null,
        sizes: formData.sizes.length > 0 ? formData.sizes : ['S', 'M', 'L', 'XL', 'XXL'],
        stock: Number(formData.stock),
        image:
          formData.image.trim() ||
          'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85',
        description:
          formData.description.trim() ||
          'ZOVA signature heavyweight streetwear piece crafted for oversized comfort and durability.'
      };

      if (editingProduct) {
        await updateDoc(doc(productsRef, editingProduct.id), payload);
        showToast(`${payload.name} updated on live ZOVA website!`);
      } else {
        const newId = `zova-${Date.now()}`;
        await setDoc(doc(productsRef, newId), { id: newId, ...payload });
        showToast(`${payload.name} is now live for sale on ZOVA!`);
        setFormData(emptyForm);
      }
    } catch (err) {
      console.error('Save product error:', err);
      showToast('Failed to save product', 'error');
    }
  };

  // Quick Price Drop / Price Reduction Handler directly from the product list
  const handleApplyPriceDrop = async (prod) => {
    const newSelling = Number(quickPriceDrafts[prod.id]);
    const currentCompareAt = Number(quickOriginalDrafts[prod.id] || prod.price);

    if (!newSelling || newSelling <= 0) {
      showToast('Enter a valid selling price greater than ₹0', 'error');
      return;
    }

    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      let updatedPrice = currentCompareAt;
      let updatedDiscount = null;

      if (newSelling < currentCompareAt) {
        // Price lowered: keep higher original price as strike-through and set new lower selling price
        updatedPrice = currentCompareAt;
        updatedDiscount = newSelling;
      } else {
        // Price set as standard selling price without discount strike-through
        updatedPrice = newSelling;
        updatedDiscount = null;
      }

      await updateDoc(doc(productsRef, prod.id), {
        price: updatedPrice,
        discountPrice: updatedDiscount
      });
      showToast(`Price for ${prod.name} updated to ${formatINR(newSelling)} live!`);
    } catch (err) {
      console.error('Price update error:', err);
      showToast('Could not update price', 'error');
    }
  };

  const handleDeleteProduct = async (prodId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', prodId));
      showToast('Product removed from live storefront');
    } catch (err) {
      console.error('Delete product error:', err);
      showToast('Unable to delete product', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-[0.1em]">
            T-Shirt & Streetwear Listing Studio
          </h1>
          <p className="text-xs text-[#27272A]/70">
            Upload your T-Shirt image, set details & price, or lower prices anytime—changes go live on ZOVA immediately.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="px-4 py-3 bg-[#FFFFFF] border border-[#0A0A0A] text-xs uppercase tracking-wider font-bold"
          >
            {showForm ? 'Hide Listing Form' : 'Show Listing Form'}
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="px-5 py-3 bg-[#0A0A0A] text-[#FFFFFF] text-xs uppercase tracking-[0.18em] font-extrabold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New T-Shirt / Item</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Product & T-Shirt Seller Form with Live Image Preview */}
      {showForm && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-[#FFFFFF] border-2 border-[#0A0A0A] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#27272A]/60 font-bold block">
                Live Storefront Publisher
              </span>
              <h2 className="text-base font-black uppercase tracking-[0.16em]">
                {editingProduct
                  ? `Editing: ${editingProduct.name}`
                  : 'Sell a New T-Shirt / Streetwear Product'}
              </h2>
            </div>
            <button type="button" onClick={() => setShowForm(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 8 Cols: Details, Price, Sizes, Stock */}
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    T-Shirt / Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ZOVA HEAVYWEIGHT DROP TEE"
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-semibold"
                  >
                    <option value="Oversized / Baggy T-Shirts">Oversized / Baggy T-Shirts</option>
                    <option value="Baggy Jeans">Baggy Jeans</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    Original / MRP Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="2499"
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    Lower / Sale Price (₹ Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.discountPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, discountPrice: e.target.value })
                    }
                    placeholder="1499"
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    Available Stock (Units) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-bold"
                  />
                </div>
              </div>

              {/* Sizes & Collection Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1.5">
                    Available Sizes
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`px-3 py-1.5 text-xs font-bold border ${
                          formData.sizes.includes(sz)
                            ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                            : 'bg-[#F4F4F5] text-[#0A0A0A] border-[#E8E2D9]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1.5">
                    Storefront Sections
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['New Arrivals', 'Best Sellers'].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 text-xs font-bold border ${
                          formData.tags.includes(tag)
                            ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                            : 'bg-[#F4F4F5] text-[#0A0A0A] border-[#E8E2D9]'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Image URL or File Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    T-Shirt Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                    Upload T-Shirt Photo From Device
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F4F4F5] border border-dashed border-[#0A0A0A] text-xs font-bold cursor-pointer hover:bg-[#E8E2D9]">
                    <Upload className="w-4 h-4" />
                    <span>Upload T-Shirt Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
                  T-Shirt Description, GSM & Fit Details *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="320 GSM heavyweight cotton, boxy drop-shoulder cut, pre-shrunk finish..."
                  className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
                />
              </div>
            </div>

            {/* Right 4 Cols: Live Card Preview */}
            <div className="lg:col-span-4 bg-[#F4F4F5] border border-[#E8E2D9] p-4 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#27272A]/60 mb-2">
                  Live Storefront Preview
                </p>
                <div className="aspect-[3/4] bg-[#FFFFFF] border border-[#E8E2D9] overflow-hidden mb-3">
                  <img
                    src={
                      formData.image ||
                      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80'
                    }
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs font-black uppercase truncate">
                  {formData.name || 'ZOVA OVERSIZED TEE'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-black">
                    {formatINR(
                      formData.discountPrice &&
                        Number(formData.discountPrice) < Number(formData.price)
                        ? formData.discountPrice
                        : formData.price || 1899
                    )}
                  </span>
                  {formData.discountPrice &&
                    Number(formData.discountPrice) < Number(formData.price) && (
                      <span className="text-xs line-through text-[#27272A]/50">
                        {formatINR(formData.price)}
                      </span>
                    )}
                </div>
              </div>
              <p className="text-[10px] text-[#27272A]/70 mt-3">
                Stock: <strong>{formData.stock || 0}</strong> • Sizes:{' '}
                <strong>{(formData.sizes || []).join(', ')}</strong>
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#E8E2D9]">
            {editingProduct && (
              <button
                type="button"
                onClick={openCreateForm}
                className="px-5 py-3 border border-[#0A0A0A] text-xs uppercase tracking-wider font-bold"
              >
                Switch to Add New
              </button>
            )}
            <button
              type="submit"
              className="px-8 py-3.5 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.2em] font-extrabold"
            >
              {editingProduct ? 'Update & Publish Changes' : 'Publish & Sell on ZOVA'}
            </button>
          </div>
        </form>
      )}

      {/* Product Inventory & Quick Price Drop Table */}
      <div className="bg-[#FFFFFF] border border-[#E8E2D9] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0A0A0A] text-[#FFFFFF] uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Sold / Stock</th>
              <th className="p-4">Compare-At MRP (₹)</th>
              <th className="p-4">Selling Price (₹) & Quick Drop</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E2D9]">
            {products.map((prod) => {
              const soldUnits = soldByProduct[prod.id] || soldByProduct[prod.name] || 0;
              return (
                <tr key={prod.id} className="hover:bg-[#F4F4F5]">
                  <td className="p-4 flex items-center gap-3 min-w-[210px]">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-12 h-14 object-cover bg-[#F4F4F5] border border-[#E8E2D9] shrink-0"
                    />
                    <div>
                      <p className="font-bold uppercase">{prod.name}</p>
                      <p className="text-[10px] text-[#27272A]/60">{prod.category}</p>
                    </div>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="block font-bold text-[#0A0A0A]">{soldUnits} sold</span>
                    <span className="text-[11px] text-emerald-800 font-semibold">
                      {prod.stock} left
                    </span>
                  </td>
                  <td className="p-4">
                    <input
                      type="number"
                      value={quickOriginalDrafts[prod.id] ?? prod.price}
                      onChange={(e) =>
                        setQuickOriginalDrafts((prev) => ({
                          ...prev,
                          [prod.id]: e.target.value
                        }))
                      }
                      className="w-24 px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E8E2D9] text-xs font-semibold"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={quickPriceDrafts[prod.id] ?? prod.price}
                        onChange={(e) =>
                          setQuickPriceDrafts((prev) => ({
                            ...prev,
                            [prod.id]: e.target.value
                          }))
                        }
                        className="w-24 px-2.5 py-1.5 bg-[#FFFFFF] border border-[#0A0A0A] text-xs font-extrabold"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPriceDrop(prod)}
                        className="px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#27272A] text-[#FFFFFF] text-[10px] uppercase tracking-wider font-extrabold whitespace-nowrap"
                      >
                        Set Price
                      </button>
                    </div>
                  </td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditForm(prod)}
                      className="p-2 border border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] transition"
                      title="Edit Full Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-2 border border-red-300 text-red-600 hover:bg-red-600 hover:text-[#FFFFFF] transition"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- TAB 5: WEBSITE SETTINGS (UPI ID, WHATSAPP, HERO BANNER, PROMOS, BRAND INFO) ---
function AdminSettingsTab({ settings, showToast }) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'storeConfig'),
        form
      );
      showToast('Live website settings updated!');
    } catch (err) {
      console.error('Save settings error:', err);
      showToast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase tracking-[0.1em]">
          Website & Payment Configuration
        </h1>
        <p className="text-xs text-[#27272A]/70">
          All changes immediately reflect on your live ZOVA storefront, checkout UPI, and WhatsApp links.
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="bg-[#FFFFFF] border border-[#E8E2D9] p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
              Merchant UPI ID (For Online Payments)
            </label>
            <input
              type="text"
              required
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
              WhatsApp Support Number (With Country Code)
            </label>
            <input
              type="text"
              required
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="919876543210"
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs font-mono font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
            Top Promotional Offer Banner Text
          </label>
          <input
            type="text"
            value={form.promoBanner}
            onChange={(e) => setForm({ ...form, promoBanner: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
              Homepage Hero Title
            </label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
              Brand Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
            Homepage Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
            Homepage Hero Banner Image URL
          </label>
          <input
            type="text"
            value={form.heroImage}
            onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-bold mb-1">
            About ZOVA Brand Narrative
          </label>
          <textarea
            rows={3}
            value={form.aboutText}
            onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-[#E8E2D9] text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-4 bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#27272A] text-xs uppercase tracking-[0.2em] font-extrabold transition"
        >
          {saving ? 'Saving Configuration...' : 'Save & Publish Live Settings'}
        </button>
      </form>
    </div>
  );
}