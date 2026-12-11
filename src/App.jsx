import React, { useState, useEffect, useMemo } from 'react';
import { supabase, isSupabaseConfigured, productFromRow, productToRow, orderFromRow } from './lib/supabase';
import {
  ShoppingBag, Search, Menu, X, ChevronRight, ChevronLeft, Star, ShieldCheck,
  Truck, Sparkles, CheckCircle2, AlertTriangle, Package, ArrowRight, Plus, Minus,
  Trash2, Edit3, Eye, EyeOff, Lock, Unlock, LayoutDashboard, Tag, ClipboardList,
  Boxes, Database, Globe, MapPin, Check, SlidersHorizontal, ArrowUpDown,
  RefreshCw, ExternalLink, Copy, Info, Heart, Award, Clock, UserCheck, Store, Instagram
} from 'lucide-react';

// ============================================================================
// 1. INITIAL SEED DATA & BRAND CONFIGURATION (PKR, AUTHENTIC PRODUCT SPECS)
// ============================================================================

const BRAND_CONFIG = {
  name: 'Glowora Beauty',
  tagline: 'Beauty that feels like you.',
  domain: 'glowora-beauty.vercel.app',
  github: 'https://github.com/mudassirjee1000-sys/glowora-beauty',
  currency: 'Rs.',
  deliveryFee: 250,
  freeDeliveryThreshold: 3500,
  location: 'University Road, Peshawar, Pakistan',
  instagramHandle: 'glowora.pk09',
  instagramUrl: 'https://instagram.com/glowora.pk09',
  supportEmail: 'care@gloworabeauty.pk',
  cities: [
    'Peshawar', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
    'Multan', 'Sialkot', 'Gujranwala', 'Quetta',
    'Hyderabad', 'Bahawalpur', 'Sargodha', 'Abbottabad', 'Mardan'
  ]
};

const CATEGORIES = [
  {
    id: 'Skincare',
    name: 'Skincare',
    urdu: 'اسکن کیئر',
    subtitle: 'Barrier-first serums, cleansers & SPF',
    accent: '#F8EDF0',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'Makeup',
    name: 'Makeup',
    urdu: 'میک اپ',
    subtitle: 'Breathable tints, velvety lipsticks & blush',
    accent: '#EAD8D0',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'Haircare',
    name: 'Haircare',
    urdu: 'ہیئر کیئر',
    subtitle: 'Nourishing oils, scalp serums & masks',
    accent: '#F8EDF0',
    image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'Beauty Tools',
    name: 'Beauty Tools',
    urdu: 'بیوٹی ٹولز',
    subtitle: 'Rose quartz rollers, brushes & sponges',
    accent: '#EAD8D0',
    image: 'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'Personal Care',
    name: 'Personal Care',
    urdu: 'پرسنل کیئر',
    subtitle: 'Botanical body lotions, mists & hand creams',
    accent: '#F8EDF0',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'Beauty Accessories',
    name: 'Beauty Accessories',
    urdu: 'بیوٹی اسیسریز',
    subtitle: 'Mulberry silk scrunchies, pouches & headbands',
    accent: '#EAD8D0',
    image: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80'
  }
];

const INITIAL_PRODUCTS = [
  {
    id: 'prd-101',
    name: '10% Niacinamide + Zinc Clarifying Serum',
    actualBrand: 'The Ordinary (Authorized Batch)',
    category: 'Skincare',
    price: 2850,
    originalPrice: 3400,
    stock: 24,
    size: '30 ml / 1 fl. oz',
    featured: true,
    bestselling: true,
    isNew: false,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'A lightweight, water-based daily serum formulated with 10% Niacinamide (Vitamin B3) and 1% Zinc PCA to help balance visible sebum activity and refine the appearance of enlarged pores in humid Pakistani climates.',
    ingredients: 'Aqua (Water), Niacinamide, Pentylene Glycol, Zinc PCA, Dimethyl Isosorbide, Tamarindus Indica Seed Gum, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin.',
    usage: 'Apply 2–3 drops to the entire face morning and evening before heavier creams. Patch test before first use. Avoid direct contact with eyes.'
  },
  {
    id: 'prd-102',
    name: 'Velvet Cloud Soft-Matte Lip & Cheek Tint — Dusty Rose',
    actualBrand: 'Glowora Atelier',
    category: 'Makeup',
    price: 1650,
    originalPrice: 2100,
    stock: 38,
    size: '8.5 g',
    featured: true,
    bestselling: true,
    isNew: true,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'A whipped, weightless mousse tint designed to flatter South Asian warm and neutral undertones. Melts seamlessly onto lips and cheeks for a soft-focus rose flush without drying.',
    ingredients: 'Dimethicone, Cyclopentasiloxane, Dimethicone Crosspolymer, Polyglyceryl-2 Triisostearate, Tocopheryl Acetate (Vitamin E), Simmondsia Chinensis (Jojoba) Seed Oil, CI 77491, CI 15850.',
    usage: 'Dab a small amount onto the center of lips or apples of cheeks using the doe-foot applicator and blend outward with clean fingertips.'
  },
  {
    id: 'prd-103',
    name: 'Ultra-Light Invisible Fluid Sunscreen SPF 50+ PA++++',
    actualBrand: 'La Roche-Posay (Imported)',
    category: 'Skincare',
    price: 4450,
    originalPrice: 5200,
    stock: 4,
    size: '50 ml',
    featured: true,
    bestselling: true,
    isNew: false,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Non-greasy, zero-white-cast broad-spectrum fluid sunscreen engineered for high UV index summers. Sweat-resistant and suitable under daily makeup.',
    ingredients: 'Aqua / Water, Alcohol Denat., Diisopropyl Sebacate, Silica, Isopropyl Myristate, Ethylhexyl Salicylate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Glycerin, Tocopherol.',
    usage: 'Shake well before use. Apply generously as the final step of your morning skincare routine 15 minutes before sun exposure. Reapply every 2 hours.'
  },
  {
    id: 'prd-104',
    name: 'Cold-Pressed Rosemary & Argan Scalp Strengthening Oil',
    actualBrand: 'Conatural Pakistan',
    category: 'Haircare',
    price: 1980,
    originalPrice: 2450,
    stock: 19,
    size: '100 ml',
    featured: false,
    bestselling: true,
    isNew: false,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'A botanical blend of cold-pressed Moroccan Argan, Sweet Almond, and steam-distilled Rosemary leaf oil to condition dry scalps and add natural luster to dull hair strands.',
    ingredients: 'Prunus Amygdalus Dulcis (Sweet Almond) Oil, Argania Spinosa (Argan) Kernel Oil, Rosmarinus Officinalis (Rosemary) Leaf Oil, Ricinus Communis (Castor) Seed Oil, Tocopherol.',
    usage: 'Part hair into sections, apply 1–2 droppers directly to the scalp, and massage gently for 5 minutes. Leave on for at least 1 hour before shampooing.'
  },
  {
    id: 'prd-105',
    name: 'Authentic Rose Quartz Facial Roller & Gua Sha Duo',
    actualBrand: 'Glowora Tools',
    category: 'Beauty Tools',
    price: 2250,
    originalPrice: 2900,
    stock: 12,
    size: '2-Piece Boxed Set',
    featured: true,
    bestselling: false,
    isNew: true,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Hand-polished natural pink quartz dual-ended facial roller and sculpted Gua Sha stone with noiseless silicone joints. Helps cool skin and enhance serum absorption.',
    ingredients: '100% Natural Brazilian Rose Quartz Stone, Zinc Alloy Frame, Silicone Noise-Reduction Inserts.',
    usage: 'Apply facial oil or serum first. Glide gently upward and outward from the center of the face for 3–5 minutes. Clean with a damp soft cloth after each use.'
  },
  {
    id: 'prd-106',
    name: 'Ceramide & Hyaluronic Barrier Repair Moisturizing Cream',
    actualBrand: 'CeraVe (Sourced Authentic)',
    category: 'Skincare',
    price: 3650,
    originalPrice: 4100,
    stock: 3,
    size: '50 ml / 1.7 oz',
    featured: false,
    bestselling: true,
    isNew: false,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Fragrance-free daily facial moisturizing lotion formulated with three essential ceramides and hyaluronic acid to support the skin moisture barrier without clogging pores.',
    ingredients: 'Aqua/Water, Glycerin, Caprylic/Capric Triglyceride, Niacinamide, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Dimethicone, Sodium Hyaluronate.',
    usage: 'Apply liberally to face and neck in the morning and evening, or as needed on dry areas.'
  },
  {
    id: 'prd-107',
    name: 'Silk Peptide Hydrating Body Milk — White Jasmine & Vanilla',
    actualBrand: 'Glowora Body',
    category: 'Personal Care',
    price: 1850,
    originalPrice: 2200,
    stock: 27,
    size: '250 ml',
    featured: false,
    bestselling: false,
    isNew: true,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Fast-absorbing body emulsion enriched with shea butter and oat extract that leaves skin velvety soft with a subtle, non-overpowering warm jasmine scent.',
    ingredients: 'Aqua, Butyrospermum Parkii (Shea) Butter, Glycerin, Avena Sativa (Oat) Kernel Extract, Glyceryl Stearate, Panthenol (Pro-Vitamin B5), Parfum, Phenoxyethanol.',
    usage: 'Massage onto clean, slightly damp skin after showering until fully absorbed.'
  },
  {
    id: 'prd-108',
    name: '22-Momme Pure Mulberry Silk Scrunchie Trio — Blush Edition',
    actualBrand: 'Glowora Atelier',
    category: 'Beauty Accessories',
    price: 1290,
    originalPrice: 1600,
    stock: 0,
    size: 'Set of 3 (Standard)',
    featured: false,
    bestselling: false,
    isNew: true,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Crafted from smooth 22-momme mulberry silk in Dusty Rose, Champagne, and Cream to minimize hair friction, creasing, and breakage overnight.',
    ingredients: '100% 22-Momme Mulberry Silk Exterior, Durable Soft Elastic Core.',
    usage: 'Hand wash gently in cool water with mild pH-neutral detergent and lay flat to air dry.'
  },
  {
    id: 'prd-109',
    name: 'Luminous Dew Glass-Skin Liquid Highlighter — Champagne Pearl',
    actualBrand: 'Glowora Atelier',
    category: 'Makeup',
    price: 2150,
    originalPrice: 2600,
    stock: 15,
    size: '15 ml',
    featured: true,
    bestselling: false,
    isNew: true,
    active: true,
    images: [
      'https://images.unsplash.com/photo-1599733589046-10c005739ef9?auto=format&fit=crop&w=900&q=80'
    ],
    description: 'Micro-milled pearl fluid illuminator that delivers a lit-from-within sheen without chunky glitter particles. Mix with foundation or tap onto high points.',
    ingredients: 'Aqua, Squalane, Mica, Glycerin, Synthetic Fluorphlogopite, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, CI 77891, CI 77491.',
    usage: 'Tap 1 drop onto cheekbones, brow bone, and bridge of the nose using fingertips or a damp sponge.'
  }
];

const INITIAL_HERO_OFFER = {
  badge: '100% PURE • FREE CASH ON DELIVERY ELIGIBLE',
  headline: 'Curated Skincare & Makeup That Feels Effortlessly You.',
  subheadline: '100% pure, authentic beauty essentials dispatched from University Road, Peshawar with verified ingredient transparency and Cash on Delivery across Pakistan.',
  ctaText: 'Shop Collection',
  promoBannerText: '100% PURE & AUTHENTIC • FREE CASH ON DELIVERY ABOVE RS. 3,500 • USE CODE GLOW10 FOR 10% OFF'
};

const INITIAL_PROMO_CODES = [
  {
    id: 'promo-1',
    code: 'GLOW10',
    description: '10% Off First Glowora Order',
    discountPercent: 10,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31',
    active: true
  },
  {
    id: 'promo-2',
    code: 'EIDGLOW15',
    description: '15% Festive Beauty Edit',
    discountPercent: 15,
    startDate: '2026-03-01',
    expiryDate: '2026-12-31',
    active: true
  }
];

const INITIAL_ORDERS = []; // Never ship fabricated customer orders or personal data.

const TESTIMONIALS = []; // Add only genuine, permissioned customer reviews.

// ============================================================================
// 2. HELPER UTILITIES
// ============================================================================

const getLocalDateISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const LIVE_ORDERING_ENABLED = isSupabaseConfigured;

const formatPKR = (amount) => {
  return `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;
};

const calcDiscountPercent = (price, originalPrice) => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};

const validatePakistaniPhone = (phone) => {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+92|0)3[0-9]{9}$/.test(cleaned);
};

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent State with Safe Initialization
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('glowora_products_v1');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('glowora_orders_v1');
      const parsed = saved ? JSON.parse(saved) : INITIAL_ORDERS;
      return Array.isArray(parsed) ? parsed.filter(order => !['GLW-8491', 'GLW-8492', 'GLW-8493'].includes(order?.id)) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [heroOffer, setHeroOffer] = useState(() => {
    try {
      const saved = localStorage.getItem('glowora_hero_v1');
      return saved ? JSON.parse(saved) : INITIAL_HERO_OFFER;
    } catch {
      return INITIAL_HERO_OFFER;
    }
  });

  const [promoCodes, setPromoCodes] = useState(() => {
    try {
      const saved = localStorage.getItem('glowora_promos_v1');
      return saved ? JSON.parse(saved) : INITIAL_PROMO_CODES;
    } catch {
      return INITIAL_PROMO_CODES;
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('glowora_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('glowora_products_v1', JSON.stringify(products));
      localStorage.setItem('glowora_orders_v1', JSON.stringify(orders));
      localStorage.setItem('glowora_hero_v1', JSON.stringify(heroOffer));
      localStorage.setItem('glowora_promos_v1', JSON.stringify(promoCodes));
      localStorage.setItem('glowora_cart_v1', JSON.stringify(cart));
    } catch (e) {
      console.warn('Storage sync skipped:', e);
    }
  }, [products, orders, heroOffer, promoCodes, cart]);

  // Navigation & UI States
  const [activeView, setActiveView] = useState('home'); // 'home' | 'shop' | 'product' | 'checkout' | 'order-success' | 'track' | 'admin'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured'); // 'featured' | 'newest' | 'price-asc' | 'price-desc'
  const [maxPriceFilter, setMaxPriceFilter] = useState(10000);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState('EN'); // 'EN' | 'UR' readiness
  const [toastMessage, setToastMessage] = useState(null);

  // Order Confirmation State
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);

  // Admin Auth State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [backendReady, setBackendReady] = useState(false);
  const [remoteCatalogLoaded, setRemoteCatalogLoaded] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const loadStorefrontData = async () => {
      const [{ data: productRows, error: productError }, { data: offerRows }] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: true }),
        supabase.from('offers').select('*').eq('active', true)
      ]);
      if (!active) return;
      if (!productError && productRows?.length) setProducts(productRows.map(productFromRow));
      if (offerRows?.length) setPromoCodes(offerRows.map(row => ({
        id: row.id, code: row.code, description: row.description,
        discountPercent: row.discount_percent, startDate: row.start_date,
        expiryDate: row.expiry_date, active: row.active
      })));
      setRemoteCatalogLoaded(!productError);
      const { error: rpcError } = await supabase.rpc('track_glowora_order', { p_order_id: '__glowora_health_check__' });
      if (active) setBackendReady(!productError && !rpcError && Boolean(productRows?.length));
    };
    loadStorefrontData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const verifySession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (active) setIsAdminAuthenticated(profile?.role === 'admin');
    };
    verifySession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && active) setIsAdminAuthenticated(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!supabase || !isAdminAuthenticated) return;
    let active = true;
    const loadOrders = async () => {
      const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
      if (active && !error) setOrders((data || []).map(orderFromRow));
      if (active && error) showToast('Could not load orders: ' + error.message, 'error');
    };
    loadOrders();
    return () => { active = false; };
  }, [isAdminAuthenticated]);

  useEffect(() => {
    if (!supabase || !isAdminAuthenticated || !remoteCatalogLoaded) return;
    const saveProducts = async () => {
      const { data: existing, error: readError } = await supabase.from('products').select('id');
      if (readError) return showToast('Could not sync product list: ' + readError.message, 'error');
      const keepIds = products.map(product => String(product.id));
      const removedIds = (existing || []).map(row => row.id).filter(id => !keepIds.includes(id));
      if (removedIds.length) {
        const { error: deleteError } = await supabase.from('products').delete().in('id', removedIds);
        if (deleteError) return showToast('Deleted products were not removed from the database: ' + deleteError.message, 'error');
      }
      const { error } = await supabase.from('products').upsert(products.map(productToRow));
      if (error) showToast('Product changes were not saved: ' + error.message, 'error');
    };
    saveProducts();
  }, [products, isAdminAuthenticated, remoteCatalogLoaded]);

  useEffect(() => {
    if (!supabase || !isAdminAuthenticated || !remoteCatalogLoaded) return;
    const rows = promoCodes.map(promo => ({
      id: promo.id, code: promo.code, description: promo.description || '',
      discount_percent: Number(promo.discountPercent), start_date: promo.startDate,
      expiry_date: promo.expiryDate, active: Boolean(promo.active)
    }));
    const saveOffers = async () => {
      const { data: existing, error: readError } = await supabase.from('offers').select('id');
      if (readError) return showToast('Could not sync promotions: ' + readError.message, 'error');
      const keepIds = promoCodes.map(promo => String(promo.id));
      const removedIds = (existing || []).map(row => row.id).filter(id => !keepIds.includes(id));
      if (removedIds.length) {
        const { error: deleteError } = await supabase.from('offers').delete().in('id', removedIds);
        if (deleteError) return showToast('Deleted promotions were not removed: ' + deleteError.message, 'error');
      }
      if (rows.length) {
        const { error } = await supabase.from('offers').upsert(rows);
        if (error) showToast('Promotion changes were not saved: ' + error.message, 'error');
      }
    };
    saveOffers();
  }, [promoCodes, isAdminAuthenticated, remoteCatalogLoaded]);

  // Cart Derived Values
  const activeProducts = useMemo(() => products.filter(p => p.active), [products]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const deliveryFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= BRAND_CONFIG.freeDeliveryThreshold ? 0 : BRAND_CONFIG.deliveryFee;
  }, [cartSubtotal]);

  // Cart Actions
  const addToCart = (product, qty = 1) => {
    if (product.stock <= 0) {
      showToast('This item is currently out of stock.', 'error');
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + qty, product.stock);
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          actualBrand: product.actualBrand,
          price: product.price,
          image: product.images[0],
          size: product.size,
          maxStock: product.stock,
          quantity: Math.min(qty, product.stock)
        }
      ];
    });
    showToast(`Added "${product.name}" to your bag`);
  };

  const updateCartQty = (productId, delta) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.id !== productId) return item;
          const productInStore = products.find(p => p.id === productId);
          const maxAllowed = productInStore ? productInStore.stock : item.maxStock;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(nextQty, maxAllowed) };
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const openProductDetail = (product) => {
    setSelectedProduct(product);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToShop = (category = 'All') => {
    setSelectedCategory(category);
    setActiveView('shop');
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered & Sorted Products for Shop Page
  const filteredShopProducts = useMemo(() => {
    return activeProducts
      .filter(p => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (p.price > maxPriceFilter) return false;
        if (inStockOnly && p.stock <= 0) return false;
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchBrand = p.actualBrand.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          if (!matchName && !matchBrand && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [activeProducts, selectedCategory, maxPriceFilter, inStockOnly, searchQuery, sortBy]);

  const handlePlaceOrder = async (orderPayload) => {
    if (!supabase || !backendReady) {
      showToast('Online ordering is not ready yet. Please try again later.', 'error');
      return;
    }
    const { data, error } = await supabase.rpc('place_glowora_cod_order', {
      p_customer_name: orderPayload.customerName,
      p_phone: orderPayload.phone,
      p_city: orderPayload.city,
      p_address: orderPayload.address,
      p_instructions: orderPayload.instructions,
      p_items: orderPayload.items.map(item => ({ id: item.id, quantity: item.quantity })),
      p_promo_code: orderPayload.promoCode || null
    });
    if (error) return showToast(error.message || 'Your order could not be placed.', 'error');
    const newOrder = {
      id: data.id, customerName: data.customer_name, phone: data.phone,
      city: data.city, address: data.address, instructions: data.instructions || '',
      subtotal: Number(data.subtotal_pkr), discountAmount: Number(data.discount_pkr),
      promoCode: data.promo_code || '', deliveryFee: Number(data.delivery_fee_pkr),
      total: Number(data.total_pkr), paymentMethod: data.payment_method,
      status: data.status, createdAt: new Date(data.created_at).toLocaleString(),
      items: (data.items || []).map(item => ({
        id: item.product_id, name: item.product_name,
        price: Number(item.unit_price_pkr), quantity: Number(item.quantity)
      }))
    };
    setProducts(prev => prev.map(product => {
      const ordered = newOrder.items.find(item => item.id === product.id);
      return ordered ? { ...product, stock: Math.max(0, product.stock - ordered.quantity) } : product;
    }));
    setOrders(prev => [newOrder, ...prev]);
    setLastPlacedOrder(newOrder);
    setCart([]);
    setActiveView('order-success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFAF7] text-[#30252A] selection:bg-[#B86D83] selection:text-white overflow-x-hidden">
      {/* Google Fonts & Custom Editorial Utilities */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .font-serif-editorial { font-family: 'Cormorant Garamond', Georgia, serif; }
        body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-up { animation: fadeSlideUp 0.35s ease-out forwards; }
      `}</style>

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-up">
          <div
            className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-sm font-medium ${
              toastMessage.type === 'error'
                ? 'bg-[#30252A] text-white border-rose-400/30'
                : 'bg-[#30252A] text-[#FFFAF7] border-[#B86D83]/40'
            }`}
          >
            {toastMessage.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#F8EDF0] shrink-0" />
            )}
            <span>{toastMessage.msg}</span>
          </div>
        </div>
      )}

      {/* Top Promotional Announcement Bar */}
      {activeView !== 'admin' && (
        <div className="bg-[#30252A] text-[#FFFAF7] text-xs py-2.5 px-4 text-center tracking-wider font-medium">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B86D83]" />
              {heroOffer.promoBannerText}
            </span>
            <span className="hidden md:inline text-[#EAD8D0]/40">|</span>
            <span className="hidden md:inline text-[#EAD8D0]">Dispatched from University Road, Peshawar</span>
          </div>
        </div>
      )}

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#FFFAF7]/95 backdrop-blur-md border-b border-[#EAD8D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-3">
            {activeView !== 'admin' && (
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl text-[#30252A] hover:bg-[#F8EDF0] transition"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
            <button
              onClick={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#B86D83] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition">
                <span className="font-serif-editorial text-xl sm:text-2xl font-bold italic">G</span>
              </div>
              <div>
                <span className="font-serif-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#30252A] block leading-none">
                  Glowora
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#B86D83] font-semibold block mt-0.5">
                  Beauty Pakistan
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Storefront Navigation */}
          {activeView !== 'admin' ? (
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#30252A]">
              <button
                onClick={() => setActiveView('home')}
                className={`hover:text-[#B86D83] transition ${
                  activeView === 'home' ? 'text-[#B86D83] font-semibold' : ''
                }`}
              >
                {lang === 'EN' ? 'Home' : 'ہوم'}
              </button>
              <button
                onClick={() => navigateToShop('All')}
                className={`hover:text-[#B86D83] transition ${
                  activeView === 'shop' && selectedCategory === 'All' ? 'text-[#B86D83] font-semibold' : ''
                }`}
              >
                {lang === 'EN' ? 'Shop All' : 'تمام مصنوعات'}
              </button>
              <div className="relative group py-2">
                <button className="flex items-center gap-1 hover:text-[#B86D83] transition">
                  <span>{lang === 'EN' ? 'Categories' : 'اقسام'}</span>
                  <ChevronRight className="w-3.5 h-3.5 rotate-90" />
                </button>
                <div className="absolute left-0 top-full w-64 bg-white rounded-2xl shadow-xl border border-[#EAD8D0] p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => navigateToShop(cat.id)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-[#F8EDF0] transition flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#30252A]">{cat.name}</p>
                        <p className="text-[11px] text-[#30252A]/60">{cat.urdu}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#B86D83]" />
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setActiveView('track')}
                className={`hover:text-[#B86D83] transition ${
                  activeView === 'track' ? 'text-[#B86D83] font-semibold' : ''
                }`}
              >
                {lang === 'EN' ? 'Track COD Order' : 'آرڈر ٹریک کریں'}
              </button>
            </nav>
          ) : (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8EDF0] border border-[#B86D83]/30 text-xs font-semibold text-[#B86D83]">
              <Lock className="w-3.5 h-3.5" />
              <span>PRIVATE ADMIN CONSOLE (/admin)</span>
            </div>
          )}

          {/* Right Header Controls: Search, Language Toggle, Admin Switch, Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            {activeView !== 'admin' && (
              <div className="hidden md:flex items-center bg-white border border-[#EAD8D0] rounded-full px-3.5 py-1.5 w-52 xl:w-64 focus-within:border-[#B86D83] transition">
                <Search className="w-4 h-4 text-[#30252A]/50 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    if (activeView !== 'shop' && e.target.value.trim().length > 0) {
                      setActiveView('shop');
                    }
                  }}
                  placeholder="Search serums, tints, SPF..."
                  className="bg-transparent text-xs text-[#30252A] placeholder-[#30252A]/45 focus:outline-none w-full"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-[#30252A]/40 hover:text-[#30252A]">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* EN / UR Architecture Readiness Toggle */}
            <button
              onClick={() => {
                const next = lang === 'EN' ? 'UR' : 'EN';
                setLang(next);
                showToast(
                  next === 'UR'
                    ? 'Urdu bilingual labels enabled (اردو موڈ)'
                    : 'Switched to English Storefront'
                );
              }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#EAD8D0] bg-white hover:bg-[#F8EDF0] text-xs font-semibold text-[#30252A] transition"
              title="Bilingual Architecture Toggle (English / Urdu)"
            >
              <Globe className="w-3.5 h-3.5 text-[#B86D83]" />
              <span>{lang}</span>
            </button>

            {/* Admin Portal Toggle */}
            <button
              onClick={() => {
                if (activeView === 'admin') {
                  setActiveView('home');
                } else {
                  setActiveView('admin');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition border ${
                activeView === 'admin'
                  ? 'bg-[#30252A] text-white border-[#30252A]'
                  : 'bg-[#F8EDF0] text-[#B86D83] border-[#B86D83]/30 hover:bg-[#B86D83] hover:text-white'
              }`}
            >
              {activeView === 'admin' ? (
                <>
                  <Store className="w-3.5 h-3.5" />
                  <span>Storefront</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </>
              )}
            </button>

            {/* Shopping Bag Button */}
            {activeView !== 'admin' && (
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-xl bg-white border border-[#EAD8D0] hover:border-[#B86D83] text-[#30252A] transition shadow-xs"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#B86D83] text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                    {cartItemCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#30252A]/50 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FFFAF7] h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#EAD8D0]">
                <div>
                  <span className="font-serif-editorial text-2xl font-bold text-[#30252A]">Glowora Beauty</span>
                  <p className="text-xs text-[#B86D83]">{BRAND_CONFIG.tagline}</p>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-[#F8EDF0] text-[#30252A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Search */}
              <div className="mt-5 flex items-center bg-white border border-[#EAD8D0] rounded-xl px-3 py-2.5">
                <Search className="w-4 h-4 text-[#30252A]/50 mr-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      setActiveView('shop');
                      setIsMobileMenuOpen(false);
                    }
                  }}
                  placeholder="Search cosmetics & skincare..."
                  className="bg-transparent text-sm w-full focus:outline-none"
                />
              </div>

              <div className="mt-6 space-y-1.5">
                <button
                  onClick={() => {
                    setActiveView('home');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl font-semibold text-[#30252A] hover:bg-[#F8EDF0]"
                >
                  Home
                </button>
                <button
                  onClick={() => navigateToShop('All')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl font-semibold text-[#30252A] hover:bg-[#F8EDF0]"
                >
                  Shop All Products
                </button>
                <button
                  onClick={() => {
                    setActiveView('track');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl font-semibold text-[#30252A] hover:bg-[#F8EDF0]"
                >
                  Track COD Order
                </button>
              </div>

              <div className="mt-6 pt-5 border-t border-[#EAD8D0]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B86D83] mb-3">
                  Shop by Category
                </p>
                <div className="space-y-1">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => navigateToShop(cat.id)}
                      className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm text-[#30252A] hover:bg-[#F8EDF0]"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-[#30252A]/50">{cat.urdu}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#EAD8D0] space-y-3">
              <div className="flex items-center justify-between text-xs text-[#30252A]/70">
                <span>Language Preference</span>
                <button
                  onClick={() => setLang(lang === 'EN' ? 'UR' : 'EN')}
                  className="px-3 py-1 rounded-lg bg-[#F8EDF0] text-[#B86D83] font-bold"
                >
                  {lang === 'EN' ? 'English (EN)' : 'اردو (UR)'}
                </button>
              </div>
              <p className="text-[11px] text-[#30252A]/60">
                Cash on Delivery across Pakistan • Flat Rs. 250 shipping (Free over Rs. 3,500)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN CONTENT ROUTER (STOREFRONT PAGES & ADMIN DASHBOARD)             */}
      {/* ==================================================================== */}
      <main className="flex-1">
        {activeView === 'home' && (
          <HomePage
            heroOffer={heroOffer}
            products={activeProducts}
            lang={lang}
            onNavigateShop={navigateToShop}
            onSelectProduct={openProductDetail}
            onAddToCart={addToCart}
          />
        )}

        {activeView === 'shop' && (
          <ShopListingPage
            products={filteredShopProducts}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sortBy={sortBy}
            setSortBy={setSortBy}
            maxPriceFilter={maxPriceFilter}
            setMaxPriceFilter={setMaxPriceFilter}
            inStockOnly={inStockOnly}
            setInStockOnly={setInStockOnly}
            onSelectProduct={openProductDetail}
            onAddToCart={addToCart}
          />
        )}

        {activeView === 'product' && selectedProduct && (
          <ProductDetailPage
            product={products.find(p => p.id === selectedProduct.id) || selectedProduct}
            relatedProducts={activeProducts
              .filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id)
              .slice(0, 4)}
            onBack={() => setActiveView('shop')}
            onAddToCart={addToCart}
            onSelectProduct={openProductDetail}
          />
        )}

        {activeView === 'checkout' && (
          <CheckoutPage
            cart={cart}
            subtotal={cartSubtotal}
            deliveryFee={deliveryFee}
            promoCodes={promoCodes}
            onPlaceOrder={handlePlaceOrder}
            orderingEnabled={backendReady}
            onBackToShop={() => setActiveView('shop')}
          />
        )}

        {activeView === 'order-success' && lastPlacedOrder && (
          <OrderSuccessPage
            order={lastPlacedOrder}
            onContinueShopping={() => navigateToShop('All')}
            onTrackOrder={() => setActiveView('track')}
          />
        )}

        {activeView === 'track' && (
          <OrderTrackingPage
            orders={orders}
            initialOrderId={lastPlacedOrder?.id || ''}
            onNavigateShop={() => navigateToShop('All')}
          />
        )}

        {activeView === 'admin' && (
          <AdminPortal
            isAuthenticated={isAdminAuthenticated}
            onAuthenticate={async (email, password) => {
              if (!supabase) return { error: { message: 'Supabase is not configured.' } };
              const { data, error } = await supabase.auth.signInWithPassword({ email, password });
              if (error) return { error };
              const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
              if (profileError || profile?.role !== 'admin') {
                await supabase.auth.signOut();
                return { error: { message: 'This account is not authorized as a Glowora administrator.' } };
              }
              setIsAdminAuthenticated(true);
              return { error: null };
            }}
            onLogout={async () => {
              if (supabase) await supabase.auth.signOut();
              setIsAdminAuthenticated(false);
              setActiveView('home');
            }}
            products={products}
            setProducts={setProducts}
            orders={orders}
            setOrders={setOrders}
            heroOffer={heroOffer}
            setHeroOffer={setHeroOffer}
            promoCodes={promoCodes}
            setPromoCodes={setPromoCodes}
            showToast={showToast}
          />
        )}
      </main>

      {/* Slide-Over Shopping Cart Drawer */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          subtotal={cartSubtotal}
          deliveryFee={deliveryFee}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onCheckout={() => {
            setIsCartOpen(false);
            setActiveView('checkout');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onContinueShopping={() => {
            setIsCartOpen(false);
            navigateToShop('All');
          }}
        />
      )}

      {/* Editorial Footer (Hidden inside Admin Console for focus) */}
      {activeView !== 'admin' && (
        <Footer
          lang={lang}
          setLang={setLang}
          onNavigateShop={navigateToShop}
          onNavigateView={view => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// 4. PRODUCT CARD COMPONENT (REUSABLE EDITORIAL CARD)
// ============================================================================

function ProductCard({ product, onSelect, onAddToCart }) {
  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="group bg-white rounded-2xl border border-[#EAD8D0]/80 overflow-hidden shadow-xs hover:shadow-lg hover:border-[#B86D83]/50 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Product Image Frame */}
        <div
          onClick={() => onSelect(product)}
          className="relative aspect-[4/4.3] bg-[#F8EDF0]/60 overflow-hidden cursor-pointer"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-[#B86D83] text-white text-[11px] font-bold tracking-wide shadow-xs">
                -{discount}% OFF
              </span>
            )}
            {product.isNew && (
              <span className="px-2.5 py-1 rounded-full bg-[#30252A] text-[#FFFAF7] text-[10px] font-semibold uppercase tracking-wider">
                New
              </span>
            )}
          </div>

          {/* Stock Status Pill */}
          <div className="absolute bottom-3 left-3">
            {isOutOfStock ? (
              <span className="px-2.5 py-1 rounded-full bg-[#30252A]/90 text-white text-[11px] font-semibold">
                Sold Out
              </span>
            ) : isLowStock ? (
              <span className="px-2.5 py-1 rounded-full bg-amber-50/95 text-amber-900 border border-amber-200 text-[11px] font-semibold">
                Only {product.stock} left
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#30252A] text-[11px] font-medium backdrop-blur-xs">
                In Stock
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#B86D83] font-semibold uppercase tracking-wider mb-1">
            <span className="truncate">{product.actualBrand}</span>
            <span className="text-[#30252A]/50 shrink-0">{product.size}</span>
          </div>
          <h3
            onClick={() => onSelect(product)}
            className="font-serif-editorial text-lg sm:text-xl font-bold text-[#30252A] leading-snug line-clamp-2 cursor-pointer group-hover:text-[#B86D83] transition"
          >
            {product.name}
          </h3>
        </div>
      </div>

      {/* Price & Add to Cart Footer */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1">
        <div className="flex items-baseline gap-2 mb-3.5">
          <span className="text-base sm:text-lg font-bold text-[#30252A]">
            {formatPKR(product.price)}
          </span>
          {product.originalPrice > product.price && (
            <span className="text-xs text-[#30252A]/45 line-through">
              {formatPKR(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          disabled={isOutOfStock}
          onClick={() => onAddToCart(product, 1)}
          className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition ${
            isOutOfStock
              ? 'bg-[#EAD8D0]/50 text-[#30252A]/40 cursor-not-allowed'
              : 'bg-[#F8EDF0] text-[#30252A] hover:bg-[#B86D83] hover:text-white active:scale-[0.99]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{isOutOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 5. CUSTOMER STOREFRONT: HOMEPAGE
// ============================================================================

function HomePage({ heroOffer, products, lang, onNavigateShop, onSelectProduct, onAddToCart }) {
  const featuredProducts = useMemo(() => products.filter(p => p.featured).slice(0, 4), [products]);
  const bestsellingProducts = useMemo(() => products.filter(p => p.bestselling).slice(0, 4), [products]);
  const newArrivals = useMemo(() => products.filter(p => p.isNew).slice(0, 4), [products]);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* A. Editorial Hero Banner */}
      <section className="relative bg-gradient-to-br from-[#F8EDF0] via-[#FFFAF7] to-[#EAD8D0]/50 border-b border-[#EAD8D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#EAD8D0] text-[11px] font-bold tracking-[0.16em] text-[#B86D83] uppercase shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{heroOffer.badge}</span>
              </div>

              <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#30252A] leading-[1.08]">
                {heroOffer.headline}
              </h1>

              <p className="text-sm sm:text-base text-[#30252A]/75 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {heroOffer.subheadline}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  onClick={() => onNavigateShop('All')}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#B86D83] hover:bg-[#a35b70] text-white font-semibold text-sm shadow-lg shadow-[#B86D83]/25 flex items-center justify-center gap-2 transition"
                >
                  <span>{heroOffer.ctaText || 'Shop Now'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigateShop('Skincare')}
                  className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white hover:bg-[#F8EDF0] text-[#30252A] border border-[#EAD8D0] font-semibold text-sm transition"
                >
                  Explore Skincare
                </button>
              </div>

              {/* Quick Trust Strip */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-[#30252A]/75 font-medium">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAD8D0]">
                  <Sparkles className="w-3.5 h-3.5 text-[#B86D83]" /> 100% Pure Formulations
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAD8D0]">
                  <Truck className="w-3.5 h-3.5 text-[#B86D83]" /> Free Cash on Delivery (Orders Rs. 3,500+)
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAD8D0]">
                  <MapPin className="w-3.5 h-3.5 text-[#B86D83]" /> University Road, Peshawar
                </span>
              </div>
            </div>

            {/* Hero Editorial Visual Collage */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="aspect-[4/4.2] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white bg-[#EAD8D0]">
                  <img
                    src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1100&q=85"
                    alt="Glowora Beauty Luxury Cosmetics Collection"
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Floating Editorial Badge */}
                <div className="hidden sm:flex items-center gap-3.5 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-[#EAD8D0] absolute -bottom-5 -left-5 max-w-xs">
                  <div className="w-11 h-11 rounded-xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#30252A]">100% Pure & Authentic Promise</p>
                    <p className="text-[11px] text-[#30252A]/65 leading-snug mt-0.5">
                      Unadulterated products, batch-checked at University Road, Peshawar with full ingredient labels.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Promo Ad Strip: 100% Pure & Free Cash on Delivery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#EAD8D0] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B86D83]">
                Nationwide Pakistan Offer
              </span>
              <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#30252A]">
                Free Cash on Delivery
              </h3>
              <p className="text-xs text-[#30252A]/70 mt-0.5">
                Enjoy Free Cash on Delivery on orders above Rs. 3,500 (or flat Rs. 250 nationwide). Pay only when your parcel arrives.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#EAD8D0] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B86D83]">
                Verified Quality Guarantee
              </span>
              <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#30252A]">
                100% Pure & Authentic
              </h3>
              <p className="text-xs text-[#30252A]/70 mt-0.5">
                Original, unadulterated skincare and makeup curated with complete INCI ingredient transparency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* B. 6 Product Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">
              {lang === 'EN' ? 'Curated Departments' : 'منتخب شعبہ جات'}
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
              Shop by Category
            </h2>
          </div>
          <button
            onClick={() => onNavigateShop('All')}
            className="text-sm font-semibold text-[#B86D83] hover:underline inline-flex items-center gap-1"
          >
            <span>View Full Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => onNavigateShop(cat.id)}
              className="group text-left bg-white rounded-2xl p-3 border border-[#EAD8D0] hover:border-[#B86D83] hover:shadow-md transition-all"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-[#F8EDF0] mb-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <h3 className="font-serif-editorial text-lg font-bold text-[#30252A] group-hover:text-[#B86D83] transition">
                {lang === 'EN' ? cat.name : cat.urdu}
              </h3>
              <p className="text-[11px] text-[#30252A]/60 line-clamp-1 mt-0.5">{cat.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* C. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Editor’s Selection</p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
              Featured Essentials
            </h2>
          </div>
          <button
            onClick={() => onNavigateShop('All')}
            className="text-sm font-semibold text-[#B86D83] hover:underline inline-flex items-center gap-1"
          >
            <span>Explore All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* D. Special Promotional Banner & Delivery Information */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#30252A] text-[#FFFAF7] p-8 sm:p-12 lg:p-14 relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#B86D83] text-white text-xs font-bold uppercase tracking-wider">
                  100% Pure • Free COD Eligible
                </span>
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#EAD8D0] text-xs font-semibold">
                  University Road, Peshawar
                </span>
              </div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                10% Off + Free Cash on Delivery Above Rs. 3,500 with Code{' '}
                <span className="text-[#F8EDF0] underline decoration-[#B86D83]">GLOW10</span>
              </h2>
              <p className="text-sm sm:text-base text-[#EAD8D0]/85 max-w-2xl">
                Shop 100% pure skincare and makeup essentials dispatched straight from our University Road, Peshawar hub—pay in cash at your doorstep anywhere in Pakistan.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
              <button
                onClick={() => onNavigateShop('All')}
                className="px-7 py-4 rounded-2xl bg-[#B86D83] hover:bg-[#a35b70] text-white font-semibold text-sm text-center transition shadow-lg"
              >
                Shop 100% Pure Edit
              </button>
              <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/15 text-xs text-center text-[#EAD8D0]">
                Free Cash on Delivery Above {formatPKR(BRAND_CONFIG.freeDeliveryThreshold)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. Bestselling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Community Favorites</p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
              Bestsellers in Pakistan
            </h2>
          </div>
          <button
            onClick={() => onNavigateShop('All')}
            className="text-sm font-semibold text-[#B86D83] hover:underline inline-flex items-center gap-1"
          >
            <span>Shop Bestsellers</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestsellingProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* F. Why Shop With Us & Nationwide Delivery Details */}
      <section className="bg-[#F8EDF0]/70 border-y border-[#EAD8D0] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">The Glowora Standard</p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
              Why Beauty Lovers Trust Glowora
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#EAD8D0] shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#30252A]">100% Pure & Authentic</h3>
              <p className="text-xs sm:text-sm text-[#30252A]/70 mt-2 leading-relaxed">
                Every product is 100% pure, unadulterated, and clearly displays its true manufacturer brand, exact size, and verified batch sourcing.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#EAD8D0] shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center mb-4">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#30252A]">Free Cash on Delivery</h3>
              <p className="text-xs sm:text-sm text-[#30252A]/70 mt-2 leading-relaxed">
                Enjoy Free Cash on Delivery on orders over Rs. 3,500 (flat Rs. 250 below) across Peshawar, Lahore, Karachi, Islamabad & 100+ cities.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#EAD8D0] shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#30252A]">Honest Labels</h3>
              <p className="text-xs sm:text-sm text-[#30252A]/70 mt-2 leading-relaxed">
                We publish full supplied ingredient lists and realistic usage instructions—never exaggerated medical claims.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#EAD8D0] shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#30252A]">Peshawar Dispatch Hub</h3>
              <p className="text-xs sm:text-sm text-[#30252A]/70 mt-2 leading-relaxed">
                Carefully packed and dispatched from University Road, Peshawar in protective, tamper-evident Glowora packaging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* G. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Freshly Curated</p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
                New Arrivals
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      )}

      {/* H. Customer Testimonials */}
      {TESTIMONIALS.length > 0 && <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Verified Reviews</p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
            Loved Across Pakistan
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(t => (
            <div
              key={t.id}
              className="bg-white p-6 sm:p-7 rounded-2xl border border-[#EAD8D0] shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#B86D83] mb-4">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#B86D83]" />
                  ))}
                </div>
                <p className="text-sm text-[#30252A]/80 leading-relaxed italic">“{t.quote}”</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EAD8D0]/60 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#30252A]">{t.name}</p>
                  <p className="text-xs text-[#30252A]/55">{t.city}, Pakistan</p>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F8EDF0] text-[#B86D83]">
                  {t.verifiedProduct}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>}
    </div>
  );
}

// ============================================================================
// 6. PRODUCT LISTING PAGE (FILTERS, SORTING, SEARCH)
// ============================================================================

function ShopListingPage({
  products,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  maxPriceFilter,
  setMaxPriceFilter,
  inStockOnly,
  setInStockOnly,
  onSelectProduct,
  onAddToCart
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="pb-6 border-b border-[#EAD8D0] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Glowora Catalog</p>
          <h1 className="font-serif-editorial text-3xl sm:text-5xl font-bold text-[#30252A] mt-1">
            {selectedCategory === 'All' ? 'All Beauty & Skincare' : selectedCategory}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[#30252A]/65">
          Showing <span className="font-bold text-[#30252A]">{products.length}</span> authentic products in PKR
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-5 no-scrollbar">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
            selectedCategory === 'All'
              ? 'bg-[#30252A] text-white'
              : 'bg-white text-[#30252A] border border-[#EAD8D0] hover:border-[#B86D83]'
          }`}
        >
          All Products
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
              selectedCategory === cat.id
                ? 'bg-[#B86D83] text-white'
                : 'bg-white text-[#30252A] border border-[#EAD8D0] hover:border-[#B86D83]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter & Sort Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAD8D0] mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="flex items-center bg-[#FFFAF7] border border-[#EAD8D0] rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-[#30252A]/50 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by product or brand..."
            className="bg-transparent text-xs sm:text-sm w-full focus:outline-none"
          />
        </div>

        {/* Max Price Slider */}
        <div className="px-2">
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="text-[#30252A]/70">Max Price:</span>
            <span className="font-bold text-[#B86D83]">{formatPKR(maxPriceFilter)}</span>
          </div>
          <input
            type="range"
            min="1000"
            max="10000"
            step="250"
            value={maxPriceFilter}
            onChange={e => setMaxPriceFilter(Number(e.target.value))}
            className="w-full accent-[#B86D83] cursor-pointer"
          />
        </div>

        {/* In Stock Checkbox */}
        <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#30252A] cursor-pointer px-2">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={e => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded accent-[#B86D83]"
          />
          <span>In Stock Only</span>
        </label>

        {/* Sorting */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-[#B86D83] shrink-0" />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="w-full bg-[#FFFAF7] border border-[#EAD8D0] rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-[#30252A] focus:outline-none focus:border-[#B86D83]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="price-asc">Price: Low to High (PKR)</option>
            <option value="price-desc">Price: High to Low (PKR)</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#EAD8D0]">
          <p className="font-serif-editorial text-2xl font-bold text-[#30252A]">No matching products found</p>
          <p className="text-sm text-[#30252A]/65 mt-1">
            Try resetting your category, price range, or search filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setMaxPriceFilter(10000);
              setInStockOnly(false);
            }}
            className="mt-5 px-6 py-2.5 rounded-xl bg-[#B86D83] text-white text-sm font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. PRODUCT DETAIL PAGE (MULTI-IMAGE, HONEST SPECS, INGREDIENTS, RELATED)
// ============================================================================

function ProductDetailPage({ product, relatedProducts, onBack, onAddToCart, onSelectProduct }) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImgIdx(0);
    setQuantity(1);
  }, [product.id]);

  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-up">
      {/* Breadcrumb */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#30252A]/70 hover:text-[#B86D83] mb-6 transition"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Catalog</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bg-white p-5 sm:p-8 lg:p-10 rounded-3xl border border-[#EAD8D0] shadow-xs">
        {/* Left: Product Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-[#F8EDF0]/60 border border-[#EAD8D0]">
            <img
              src={product.images[activeImgIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                    activeImgIdx === idx ? 'border-[#B86D83]' : 'border-[#EAD8D0] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Specifications & Purchase Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F8EDF0] text-[#B86D83] text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
              <span className="text-xs font-semibold text-[#30252A]/65">
                Brand: <strong className="text-[#30252A]">{product.actualBrand}</strong>
              </span>
            </div>

            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] leading-tight">
              {product.name}
            </h1>

            {/* Price & Discount */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-2xl sm:text-3xl font-bold text-[#30252A]">
                {formatPKR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#30252A]/45 line-through">
                    {formatPKR(product.originalPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#B86D83] text-white text-xs font-bold">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {/* Size & Stock Availability */}
            <div className="flex flex-wrap items-center gap-4 py-3 px-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0] text-xs sm:text-sm">
              <div>
                <span className="text-[#30252A]/60">Net Size / Qty: </span>
                <strong className="text-[#30252A]">{product.size}</strong>
              </div>
              <span className="text-[#EAD8D0]">|</span>
              <div>
                <span className="text-[#30252A]/60">Availability: </span>
                {isOutOfStock ? (
                  <strong className="text-rose-600">Out of Stock</strong>
                ) : (
                  <strong className="text-emerald-700">In Stock ({product.stock} units available)</strong>
                )}
              </div>
            </div>

            {/* Honest Description */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#30252A]/60 mb-1.5">
                Product Overview
              </h3>
              <p className="text-sm text-[#30252A]/85 leading-relaxed">{product.description}</p>
            </div>

            {/* Supplied Ingredients & Usage */}
            <div className="space-y-3 pt-2">
              {product.ingredients && (
                <div className="p-4 rounded-2xl bg-[#F8EDF0]/50 border border-[#EAD8D0]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#B86D83] mb-1">
                    Supplied Ingredients (INCI)
                  </h4>
                  <p className="text-xs text-[#30252A]/80 leading-relaxed">{product.ingredients}</p>
                </div>
              )}

              {product.usage && (
                <div className="p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#30252A] mb-1">
                    How to Use
                  </h4>
                  <p className="text-xs text-[#30252A]/80 leading-relaxed">{product.usage}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quantity Selector & Add to Cart CTA */}
          <div className="pt-4 border-t border-[#EAD8D0] space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Stepper */}
              <div className="flex items-center justify-between sm:justify-center border border-[#EAD8D0] rounded-2xl px-3 py-2 bg-[#FFFAF7]">
                <button
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-2 rounded-xl hover:bg-[#F8EDF0] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 font-bold text-sm">{quantity}</span>
                <button
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="p-2 rounded-xl hover:bg-[#F8EDF0] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product, quantity)}
                className={`flex-1 py-4 px-6 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                  isOutOfStock
                    ? 'bg-[#EAD8D0] text-[#30252A]/50 cursor-not-allowed'
                    : 'bg-[#B86D83] hover:bg-[#a35b70] text-white shadow-[#B86D83]/25'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Currently Sold Out' : `Add to Bag — ${formatPKR(product.price * quantity)}`}</span>
              </button>
            </div>

            <p className="text-xs text-[#30252A]/65 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#B86D83] shrink-0" />
              <span>Cash on Delivery (COD) available nationwide. Free shipping above Rs. 3,500.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#30252A] mb-6">
            Complete Your {product.category} Routine
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(rel => (
              <ProductCard
                key={rel.id}
                product={rel}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. SLIDE-OVER SHOPPING CART DRAWER
// ============================================================================

function CartDrawer({
  cart,
  subtotal,
  deliveryFee,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onContinueShopping
}) {
  const total = subtotal + deliveryFee;
  const remainingForFreeShipping = Math.max(0, BRAND_CONFIG.freeDeliveryThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#30252A]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#FFFAF7] h-full shadow-2xl flex flex-col justify-between z-10">
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-[#EAD8D0] bg-white flex items-center justify-between">
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Your Beauty Bag</h2>
            <p className="text-xs text-[#30252A]/60">Cash on Delivery across Pakistan</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#F8EDF0] text-[#30252A] hover:bg-[#B86D83] hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#F8EDF0] border-b border-[#EAD8D0] text-xs text-[#30252A]">
            {remainingForFreeShipping === 0 ? (
              <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                You’ve unlocked FREE Nationwide Delivery!
              </p>
            ) : (
              <p>
                Add <strong className="text-[#B86D83]">{formatPKR(remainingForFreeShipping)}</strong> more for{' '}
                <strong>FREE Delivery</strong>
              </p>
            )}
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-serif-editorial text-2xl font-bold text-[#30252A]">Your bag is empty</p>
              <p className="text-xs text-[#30252A]/60 max-w-xs mt-1">
                Explore authentic skincare, makeup, and beauty essentials curated for Pakistan.
              </p>
              <button
                onClick={onContinueShopping}
                className="mt-6 px-6 py-3 rounded-xl bg-[#B86D83] text-white text-sm font-semibold"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div
                key={item.id}
                className="flex gap-3.5 bg-white p-3.5 rounded-2xl border border-[#EAD8D0] shadow-2xs"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-[#F8EDF0] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif-editorial text-base font-bold text-[#30252A] leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="text-[#30252A]/40 hover:text-rose-600 p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-bold text-[#B86D83] mt-1">{formatPKR(item.price)}</p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#EAD8D0] rounded-lg bg-[#FFFAF7]">
                      <button
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="px-2.5 py-1 text-xs hover:bg-[#F8EDF0]"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="px-2.5 py-1 text-xs hover:bg-[#F8EDF0]"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-bold text-[#30252A]">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Summary Footer */}
        {cart.length > 0 && (
          <div className="p-5 sm:p-6 bg-white border-t border-[#EAD8D0] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#30252A]/75">
                <span>Subtotal</span>
                <span className="font-semibold text-[#30252A]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#30252A]/75">
                <span>Delivery Charges</span>
                <span className="font-semibold text-[#30252A]">
                  {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#30252A] pt-2 border-t border-[#EAD8D0]">
                <span>Total (COD)</span>
                <span className="text-[#B86D83]">{formatPKR(total)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={onCheckout}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#B86D83] hover:bg-[#a35b70] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#B86D83]/20 transition"
              >
                <span>Proceed to COD Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onContinueShopping}
                className="w-full py-2.5 text-xs font-semibold text-[#30252A]/70 hover:text-[#30252A]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 9. CHECKOUT PAGE (STRICTLY CASH ON DELIVERY ONLY — PAKISTAN)
// ============================================================================

function CheckoutPage({ cart, subtotal, deliveryFee, promoCodes, onPlaceOrder, orderingEnabled, onBackToShop }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Math.round((subtotal * appliedPromo.discountPercent) / 100);
  }, [subtotal, appliedPromo]);

  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyPromo = () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const today = getLocalDateISO();
    const found = promoCodes.find(p =>
      p.code.toUpperCase() === code &&
      p.active &&
      (!p.startDate || p.startDate <= today) &&
      (!p.expiryDate || p.expiryDate >= today)
    );
    if (!found) {
      setPromoError('Invalid or expired promo code.');
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(found);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (customerName.trim().length < 3) errors.customerName = 'Please enter your full name.';
    if (!validatePakistaniPhone(phone)) {
      errors.phone = 'Enter a valid Pakistani mobile number (e.g. 0300-1234567).';
    }
    if (!city) errors.city = 'Please select your delivery city.';
    if (address.trim().length < 10) {
      errors.address = 'Please enter a complete house/street/sector delivery address.';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    await onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      city,
      address: address.trim(),
      instructions: instructions.trim(),
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      subtotal,
      discountAmount,
      promoCode: appliedPromo ? appliedPromo.code : '',
      deliveryFee,
      total: finalTotal
    });
    setIsSubmitting(false);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif-editorial text-3xl font-bold text-[#30252A]">Your shopping bag is empty</h2>
        <p className="text-sm text-[#30252A]/65 mt-2">Add beauty essentials before proceeding to checkout.</p>
        <button
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 rounded-xl bg-[#B86D83] text-white text-sm font-semibold"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Secure Pakistan Checkout</p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
          Cash on Delivery Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Shipping Details */}
        <div className="lg:col-span-7 space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#EAD8D0] shadow-2xs">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Delivery Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm focus:outline-none focus:border-[#B86D83]"
              />
              {formErrors.customerName && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.customerName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-1.5">
                Pakistani Mobile Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm focus:outline-none focus:border-[#B86D83]"
              />
              {formErrors.phone && <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-1.5">
              City *
            </label>
            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm focus:outline-none focus:border-[#B86D83]"
            >
              {BRAND_CONFIG.cities.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-1.5">
              Complete Delivery Address *
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="House / Flat #, Street, Block / Sector, Nearest Landmark..."
              className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm focus:outline-none focus:border-[#B86D83]"
            />
            {formErrors.address && <p className="text-xs text-rose-600 mt-1">{formErrors.address}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-1.5">
              Delivery Instructions (Optional)
            </label>
            <input
              type="text"
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="e.g. Call before arriving, deliver after 4 PM..."
              className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm focus:outline-none focus:border-[#B86D83]"
            />
          </div>

          {/* Payment Method: Strictly Cash on Delivery ONLY */}
          <div className="pt-4 border-t border-[#EAD8D0]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#30252A]/70 mb-3">
              Payment Method
            </h3>
            <div className="p-4 rounded-2xl bg-[#F8EDF0] border-2 border-[#B86D83] flex items-start gap-3.5">
              <div className="w-5 h-5 rounded-full bg-[#B86D83] text-white flex items-center justify-center mt-0.5 shrink-0">
                <Check className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#30252A]">Cash on Delivery (COD) Only</p>
                <p className="text-xs text-[#30252A]/75 mt-1 leading-relaxed">
                  Pay the exact total in Pakistani Rupees (PKR) in cash to the courier rider when your Glowora parcel arrives at your doorstep. No advance payment required.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#EAD8D0] shadow-2xs space-y-5">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Order Summary</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-[#F8EDF0] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#30252A] truncate">{item.name}</p>
                      <p className="text-xs text-[#30252A]/60">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#30252A] shrink-0">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Input */}
            <div className="pt-4 border-t border-[#EAD8D0]">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#30252A]/65 mb-2">
                Discount Code (Try GLOW10)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={e => setPromoInput(e.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-xs uppercase font-semibold focus:outline-none focus:border-[#B86D83]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2.5 rounded-xl bg-[#30252A] text-white text-xs font-semibold hover:bg-[#B86D83] transition"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-xs text-rose-600 mt-1.5">{promoError}</p>}
              {appliedPromo && (
                <p className="text-xs text-emerald-700 font-semibold mt-1.5">
                  Applied {appliedPromo.code} ({appliedPromo.discountPercent}% off)
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-[#EAD8D0] space-y-2 text-sm">
              <div className="flex justify-between text-[#30252A]/75">
                <span>Subtotal</span>
                <span className="font-semibold text-[#30252A]">{formatPKR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo Discount ({appliedPromo?.code})</span>
                  <span>-{formatPKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#30252A]/75">
                <span>Nationwide Delivery</span>
                <span className="font-semibold text-[#30252A]">
                  {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#30252A] pt-3 border-t border-[#EAD8D0]">
                <span>Payable on Delivery</span>
                <span className="text-[#B86D83]">{formatPKR(finalTotal)}</span>
              </div>
            </div>

            {!orderingEnabled && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900" role="status">
              Online ordering is not yet connected to the Glowora database. Cash on Delivery will remain the only payment method.
            </div>}
            <button
              type="submit"
              disabled={!orderingEnabled || isSubmitting}
              className="w-full py-4 px-6 rounded-2xl bg-[#B86D83] text-white font-semibold text-sm shadow-lg shadow-[#B86D83]/25 transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {!orderingEnabled ? 'Online Ordering Temporarily Unavailable' : isSubmitting ? 'Placing Your COD Order…' : `Confirm COD Order • ${formatPKR(finalTotal)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// 10. ORDER CONFIRMATION / SUCCESS PAGE
// ============================================================================

function OrderSuccessPage({ order, onContinueShopping, onTrackOrder }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16 animate-fade-up">
      <div className="bg-white rounded-3xl border border-[#EAD8D0] p-6 sm:p-10 shadow-sm text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <span className="px-3.5 py-1 rounded-full bg-[#F8EDF0] text-[#B86D83] text-xs font-bold uppercase tracking-wider">
          Order Confirmed
        </span>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-3">
          Thank You, {order.customerName}!
        </h1>
        <p className="text-sm text-[#30252A]/70 mt-2 max-w-md mx-auto">
          Your Cash on Delivery order has been saved. Our team will verify your delivery address prior to dispatch.
        </p>

        {/* Order ID Box */}
        <div className="mt-6 p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0] inline-block">
          <p className="text-[11px] uppercase tracking-widest text-[#30252A]/55 font-bold">Your Unique Order ID</p>
          <p className="font-serif-editorial text-3xl font-bold text-[#B86D83] mt-0.5">{order.id}</p>
        </div>

        {/* Receipt Summary */}
        <div className="mt-8 text-left bg-[#FFFAF7] rounded-2xl border border-[#EAD8D0] p-5 space-y-3 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-[#30252A]/60">Payment Method:</span>
            <span className="font-bold text-[#30252A]">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#30252A]/60">Delivery City:</span>
            <span className="font-semibold text-[#30252A]">{order.city}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#30252A]/60 shrink-0">Delivery Address:</span>
            <span className="font-medium text-[#30252A] text-right">{order.address}</span>
          </div>
          <div className="pt-3 border-t border-[#EAD8D0] flex justify-between text-base font-bold">
            <span>Cash Payable to Rider:</span>
            <span className="text-[#B86D83]">{formatPKR(order.total)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onTrackOrder}
            className="px-6 py-3.5 rounded-2xl bg-[#30252A] text-white text-sm font-semibold hover:bg-[#B86D83] transition"
          >
            Track Order Status
          </button>
          <button
            onClick={onContinueShopping}
            className="px-6 py-3.5 rounded-2xl bg-[#F8EDF0] text-[#30252A] text-sm font-semibold hover:bg-[#EAD8D0] transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 11. CUSTOMER ORDER TRACKING PAGE
// ============================================================================

function OrderTrackingPage({ orders, initialOrderId, onNavigateShop }) {
  const [queryId, setQueryId] = useState(initialOrderId || '');
  const [remoteOrder, setRemoteOrder] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  useEffect(() => {
    if (!supabase || !queryId.trim()) { setRemoteOrder(null); return; }
    let active = true;
    const timer = setTimeout(async () => {
      setTrackLoading(true);
      const { data, error } = await supabase.rpc('track_glowora_order', { p_order_id: queryId.trim() });
      if (!active) return;
      setRemoteOrder(!error && data ? data : null);
      setTrackLoading(false);
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [queryId]);
  const localOrder = useMemo(
    () => orders.find(o => o.id.toLowerCase() === queryId.trim().toLowerCase()),
    [orders, queryId]
  );
  const foundOrder = remoteOrder ? { id: remoteOrder.id, status: remoteOrder.status, city: remoteOrder.city, total: localOrder?.total } : localOrder;

  const steps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const currentStepIdx = foundOrder ? steps.indexOf(foundOrder.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
      <div className="text-center mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B86D83]">Live Parcel Lookup</p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#30252A] mt-1">
          Track Your Glowora Order
        </h1>
        <p className="text-xs sm:text-sm text-[#30252A]/65 mt-1">
          Enter the Order ID provided in your order confirmation to check its status.
        </p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-[#EAD8D0] shadow-2xs">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={queryId}
            onChange={e => setQueryId(e.target.value)}
            placeholder="Enter your Order ID"
            className="flex-1 px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm font-bold uppercase focus:outline-none focus:border-[#B86D83]"
          />
        </div>

        {foundOrder ? (
          <div className="mt-8 space-y-6 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAD8D0]">
              <div>
                <span className="text-xs text-[#30252A]/60">Order ID</span>
                <h3 className="font-serif-editorial text-2xl font-bold text-[#30252A]">{foundOrder.id}</h3>
              </div>
              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                  foundOrder.status === 'Cancelled'
                    ? 'bg-rose-100 text-rose-800'
                    : foundOrder.status === 'Delivered'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-[#F8EDF0] text-[#B86D83]'
                }`}
              >
                {foundOrder.status}
              </span>
            </div>

            {foundOrder.status !== 'Cancelled' && (
              <div className="grid grid-cols-5 gap-2 text-center">
                {steps.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div key={step} className="space-y-2">
                      <div
                        className={`h-2 rounded-full transition ${
                          completed ? 'bg-[#B86D83]' : 'bg-[#EAD8D0]'
                        }`}
                      />
                      <p
                        className={`text-[11px] font-semibold ${
                          completed ? 'text-[#30252A]' : 'text-[#30252A]/40'
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="bg-[#FFFAF7] p-4 rounded-2xl border border-[#EAD8D0] text-xs sm:text-sm space-y-2">
              <p>
                <strong>Delivery city:</strong> {foundOrder.city}
              </p>
              <p>
                {Number.isFinite(foundOrder.total) && <><strong>COD Amount:</strong>{' '}
                <span className="font-bold text-[#B86D83]">{formatPKR(foundOrder.total)}</span></>}
              </p>
            </div>
          </div>
        ) : queryId.trim() && trackLoading ? (
          <p className="text-center py-8 text-sm text-[#30252A]/60">Checking your order status…</p>
        ) : queryId.trim() ? (
          <div className="text-center py-10">
            <p className="text-sm text-[#30252A]/65">No order found matching “{queryId}”.</p>
            <button
              onClick={onNavigateShop}
              className="mt-4 text-xs font-bold text-[#B86D83] hover:underline"
            >
              Browse Storefront
            </button>
          </div>
        ) : (
          <p className="text-center py-8 text-sm text-[#30252A]/60">Your order status will appear here after you enter your Order ID.</p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 12. SECURE PRIVATE ADMIN DASHBOARD (/admin)
// ============================================================================

function AdminPortal({
  isAuthenticated,
  onAuthenticate,
  onLogout,
  products,
  setProducts,
  orders,
  setOrders,
  heroOffer,
  setHeroOffer,
  promoCodes,
  setPromoCodes,
  showToast
}) {
  const [adminTab, setAdminTab] = useState('overview');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  if (!isAuthenticated) {
    const submitLogin = async (event) => {
      event.preventDefault();
      setLoginError('');
      setLoginLoading(true);
      const result = await onAuthenticate(loginEmail.trim(), loginPassword);
      setLoginLoading(false);
      if (result?.error) setLoginError(result.error.message || 'Sign-in failed.');
    };
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <form onSubmit={submitLogin} className="w-full max-w-md bg-white rounded-3xl border border-[#EAD8D0] p-8 shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F8EDF0] text-[#B86D83] flex items-center justify-center"><Lock className="w-6 h-6" /></div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#B86D83]">Secure administrator sign-in</p>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#30252A]">Glowora Admin Console</h1>
          <p className="text-sm text-[#30252A]/70">Sign in using the administrator account created in Supabase Authentication.</p>
          <label className="block text-xs font-semibold text-[#30252A]">Email</label>
          <input type="email" required autoComplete="username" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm" />
          <label className="block text-xs font-semibold text-[#30252A]">Password</label>
          <input type="password" required autoComplete="current-password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-sm" />
          {loginError && <p role="alert" className="text-xs text-rose-700">{loginError}</p>}
          <button type="submit" disabled={loginLoading || !isSupabaseConfigured} className="w-full py-3 rounded-xl bg-[#30252A] text-white text-sm font-semibold disabled:opacity-50">{loginLoading ? 'Signing in…' : 'Sign In'}</button>
          {!isSupabaseConfigured && <p className="text-xs text-amber-800">Supabase environment variables are missing.</p>}
        </form>
      </div>
    );
  }

  // Admin KPI Calculations
  const kpis = useMemo(() => {
    const validOrders = orders.filter(o => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
    const pendingCount = orders.filter(o => o.status === 'Pending').length;
    const confirmedCount = orders.filter(o => o.status === 'Confirmed').length;
    const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
    const lowStockCount = products.filter(p => p.stock <= 5).length;

    return {
      totalSales,
      totalOrders: orders.length,
      pendingCount,
      confirmedCount,
      deliveredCount,
      totalProducts: products.length,
      lowStockCount
    };
  }, [orders, products]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'offers', label: 'Offers & Banners', icon: Tag },
    { id: 'orders', label: 'Orders (COD)', icon: ClipboardList },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'deploy', label: 'Supabase & Vercel', icon: Database }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAD8D0]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#B86D83]">
            Glowora Operations Center
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#30252A]">Store Admin Dashboard</h1>
        </div>
        <button
          onClick={onLogout}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white border border-[#EAD8D0] text-xs font-semibold text-[#30252A] hover:bg-rose-50 hover:text-rose-700 transition"
        >
          Lock & Exit Admin
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-5 no-scrollbar">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = adminTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setAdminTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                active
                  ? 'bg-[#30252A] text-white shadow-xs'
                  : 'bg-white text-[#30252A] border border-[#EAD8D0] hover:border-[#B86D83]'
              }`}
            >
              <Icon className="w-4 h-4 text-[#B86D83]" />
              <span>{item.label}</span>
              {item.id === 'inventory' && kpis.lowStockCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                  {kpis.lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* A. DASHBOARD OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="space-y-8 animate-fade-up">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#EAD8D0]">
              <p className="text-xs font-semibold text-[#30252A]/60">Total Revenue (PKR)</p>
              <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#30252A] mt-1">
                {formatPKR(kpis.totalSales)}
              </p>
              <p className="text-[11px] text-emerald-700 mt-1">Excludes cancelled orders</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#EAD8D0]">
              <p className="text-xs font-semibold text-[#30252A]/60">Total Orders</p>
              <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#30252A] mt-1">
                {kpis.totalOrders}
              </p>
              <p className="text-[11px] text-[#30252A]/60 mt-1">
                {kpis.pendingCount} Pending • {kpis.confirmedCount} Confirmed • {kpis.deliveredCount} Delivered
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#EAD8D0]">
              <p className="text-xs font-semibold text-[#30252A]/60">Catalog Products</p>
              <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#30252A] mt-1">
                {kpis.totalProducts}
              </p>
              <p className="text-[11px] text-[#30252A]/60 mt-1">Across 6 beauty categories</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#EAD8D0]">
              <p className="text-xs font-semibold text-[#30252A]/60">Low-Stock Alerts</p>
              <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-rose-600 mt-1">
                {kpis.lowStockCount}
              </p>
              <button
                onClick={() => setAdminTab('inventory')}
                className="text-[11px] font-bold text-[#B86D83] hover:underline mt-1"
              >
                Review Inventory →
              </button>
            </div>
          </div>

          {/* Recent Orders Preview */}
          <div className="bg-white rounded-2xl border border-[#EAD8D0] overflow-hidden">
            <div className="p-5 border-b border-[#EAD8D0] flex items-center justify-between">
              <h2 className="font-serif-editorial text-xl font-bold text-[#30252A]">Recent COD Orders</h2>
              <button
                onClick={() => setAdminTab('orders')}
                className="text-xs font-bold text-[#B86D83] hover:underline"
              >
                Manage All Orders
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#FFFAF7] text-[#30252A]/65 border-b border-[#EAD8D0]">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Total (COD)</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAD8D0]/60">
                  {orders.slice(0, 5).map(o => (
                    <tr key={o.id} className="hover:bg-[#FFFAF7]">
                      <td className="py-3 px-4 font-bold text-[#B86D83]">{o.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#30252A]">{o.customerName}</p>
                        <p className="text-[11px] text-[#30252A]/60">{o.phone}</p>
                      </td>
                      <td className="py-3 px-4">{o.city}</td>
                      <td className="py-3 px-4 font-bold">{formatPKR(o.total)}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#F8EDF0] text-[#30252A] text-xs font-semibold">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* B. PRODUCT MANAGEMENT */}
      {adminTab === 'products' && (
        <AdminProductManager products={products} setProducts={setProducts} showToast={showToast} />
      )}

      {/* C. OFFER & BANNER MANAGEMENT */}
      {adminTab === 'offers' && (
        <AdminOfferManager
          heroOffer={heroOffer}
          setHeroOffer={setHeroOffer}
          promoCodes={promoCodes}
          setPromoCodes={setPromoCodes}
          showToast={showToast}
        />
      )}

      {/* D. ORDER MANAGEMENT */}
      {adminTab === 'orders' && (
        <AdminOrderManager orders={orders} setOrders={setOrders} showToast={showToast} />
      )}

      {/* E. INVENTORY MANAGEMENT */}
      {adminTab === 'inventory' && (
        <AdminInventoryManager products={products} setProducts={setProducts} showToast={showToast} />
      )}

      {/* F. VERCEL + GITHUB + SUPABASE DEPLOYMENT BLUEPRINT */}
      {adminTab === 'deploy' && <DeploymentBlueprintTab showToast={showToast} />}
    </div>
  );
}

// ============================================================================
// 12B. ADMIN PRODUCT MANAGEMENT SUB-MODULE
// ============================================================================

function AdminProductManager({ products, setProducts, showToast }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const blankForm = {
    name: '',
    actualBrand: '',
    category: 'Skincare',
    price: 2000,
    originalPrice: 2500,
    stock: 15,
    size: '30 ml',
    featured: false,
    bestselling: false,
    isNew: true,
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    description: '',
    ingredients: '',
    usage: ''
  };

  const [formState, setFormState] = useState(blankForm);

  const startCreate = () => {
    setEditingProduct(null);
    setFormState(blankForm);
    setIsAddingNew(true);
  };

  const startEdit = (prod) => {
    setIsAddingNew(false);
    setEditingProduct(prod);
    setFormState({
      name: prod.name,
      actualBrand: prod.actualBrand,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.price,
      stock: prod.stock,
      size: prod.size,
      featured: prod.featured,
      bestselling: prod.bestselling,
      isNew: prod.isNew,
      active: prod.active,
      imageUrl: prod.images[0] || '',
      description: prod.description,
      ingredients: prod.ingredients || '',
      usage: prod.usage || ''
    });
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.actualBrand.trim()) {
      showToast('Product name and actual brand name are required.', 'error');
      return;
    }

    if (editingProduct) {
      setProducts(prev =>
        prev.map(p =>
          p.id === editingProduct.id
            ? {
                ...p,
                ...formState,
                price: Number(formState.price),
                originalPrice: Number(formState.originalPrice),
                stock: Number(formState.stock),
                images: [formState.imageUrl, ...(p.images.slice(1) || [])]
              }
            : p
        )
      );
      showToast(`Updated "${formState.name}"`);
      setEditingProduct(null);
    } else {
      const created = {
        id: `prd-${Date.now()}`,
        ...formState,
        price: Number(formState.price),
        originalPrice: Number(formState.originalPrice),
        stock: Number(formState.stock),
        images: [formState.imageUrl]
      };
      setProducts(prev => [created, ...prev]);
      showToast(`Added "${created.name}" to catalog`);
      setIsAddingNew(false);
    }
  };

  const handleDelete = (id, name) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast(`Deleted "${name}"`);
  };

  const toggleFlag = (id, field) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, [field]: !p[field] } : p)));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Product Catalog Management</h2>
          <p className="text-xs text-[#30252A]/65">
            Add, edit, price (PKR), toggle visibility, and update authentic product details.
          </p>
        </div>
        <button
          onClick={startCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B86D83] text-white text-xs sm:text-sm font-semibold hover:bg-[#a35b70] transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Add / Edit Form Drawer */}
      {(isAddingNew || editingProduct) && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-white p-6 rounded-3xl border-2 border-[#B86D83]/40 shadow-md space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#EAD8D0]">
            <h3 className="font-serif-editorial text-xl font-bold text-[#30252A]">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Catalog Product'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsAddingNew(false);
              }}
              className="p-1.5 rounded-lg bg-[#F8EDF0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={e => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Actual Brand Name *</label>
              <input
                type="text"
                required
                value={formState.actualBrand}
                onChange={e => setFormState({ ...formState, actualBrand: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={formState.category}
                onChange={e => setFormState({ ...formState, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Selling Price (PKR) *</label>
              <input
                type="number"
                min="50"
                required
                value={formState.price}
                onChange={e => setFormState({ ...formState, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Original Price (PKR)</label>
              <input
                type="number"
                min="0"
                value={formState.originalPrice}
                onChange={e => setFormState({ ...formState, originalPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Available Stock</label>
              <input
                type="number"
                min="0"
                required
                value={formState.stock}
                onChange={e => setFormState({ ...formState, stock: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Size / Net Quantity</label>
              <input
                type="text"
                value={formState.size}
                onChange={e => setFormState({ ...formState, size: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Product Image URL</label>
              <input
                type="url"
                value={formState.imageUrl}
                onChange={e => setFormState({ ...formState, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold mb-1">Accurate Description</label>
              <textarea
                rows={2}
                value={formState.description}
                onChange={e => setFormState({ ...formState, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Supplied Ingredients</label>
              <textarea
                rows={2}
                value={formState.ingredients}
                onChange={e => setFormState({ ...formState, ingredients: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Usage Instructions</label>
              <textarea
                rows={2}
                value={formState.usage}
                onChange={e => setFormState({ ...formState, usage: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.featured}
                onChange={e => setFormState({ ...formState, featured: e.target.checked })}
                className="accent-[#B86D83]"
              />
              <span>Mark as Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.bestselling}
                onChange={e => setFormState({ ...formState, bestselling: e.target.checked })}
                className="accent-[#B86D83]"
              />
              <span>Mark as Bestselling</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.active}
                onChange={e => setFormState({ ...formState, active: e.target.checked })}
                className="accent-[#B86D83]"
              />
              <span>Active (Visible on Storefront)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#30252A] text-white text-xs sm:text-sm font-semibold hover:bg-[#B86D83] transition"
            >
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#EAD8D0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FFFAF7] border-b border-[#EAD8D0] text-[#30252A]/65">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price (PKR)</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Flags</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAD8D0]/60">
              {products.map(prod => (
                <tr key={prod.id} className={!prod.active ? 'opacity-55 bg-gray-50' : ''}>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.images[0]}
                        alt=""
                        className="w-11 h-11 rounded-xl object-cover bg-[#F8EDF0] shrink-0"
                      />
                      <div>
                        <p className="font-bold text-[#30252A]">{prod.name}</p>
                        <p className="text-[11px] text-[#30252A]/60">{prod.actualBrand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">{prod.category}</td>
                  <td className="py-3.5 px-4 font-bold">{formatPKR(prod.price)}</td>
                  <td className="py-3.5 px-4 font-semibold">{prod.stock}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => toggleFlag(prod.id, 'featured')}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          prod.featured ? 'bg-[#B86D83] text-white' : 'bg-[#F8EDF0] text-[#30252A]/60'
                        }`}
                      >
                        Featured
                      </button>
                      <button
                        onClick={() => toggleFlag(prod.id, 'bestselling')}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          prod.bestselling ? 'bg-[#30252A] text-white' : 'bg-[#F8EDF0] text-[#30252A]/60'
                        }`}
                      >
                        Bestseller
                      </button>
                      <button
                        onClick={() => toggleFlag(prod.id, 'active')}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          prod.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {prod.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => startEdit(prod)}
                        className="p-2 rounded-lg bg-[#F8EDF0] text-[#30252A] hover:bg-[#B86D83] hover:text-white transition"
                        title="Edit Product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id, prod.name)}
                        className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12C. ADMIN OFFER & PROMOTIONAL BANNER MANAGEMENT
// ============================================================================

function AdminOfferManager({ heroOffer, setHeroOffer, promoCodes, setPromoCodes, showToast }) {
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDiscount, setNewDiscount] = useState(15);
  const [startDate, setStartDate] = useState(getLocalDateISO());
  const [expiryDate, setExpiryDate] = useState(getLocalDateISO());

  const handleAddPromo = (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    if (!Number.isInteger(Number(newDiscount)) || Number(newDiscount) < 1 || Number(newDiscount) > 80) {
      showToast('Discount must be between 1% and 80%.', 'error');
      return;
    }
    if (!startDate || !expiryDate || expiryDate < startDate) {
      showToast('Choose a valid promo date range.', 'error');
      return;
    }
    const created = {
      id: `promo-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      description: newDesc.trim() || `${newDiscount}% Storewide Offer`,
      discountPercent: Number(newDiscount),
      startDate,
      expiryDate,
      active: true
    };
    setPromoCodes(prev => [created, ...prev]);
    setNewCode('');
    setNewDesc('');
    showToast(`Promo code ${created.code} created!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-up">
      {/* Left: Homepage Hero & Top Banner Editor */}
      <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-[#EAD8D0] space-y-4">
        <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">
          Homepage Hero & Top Promotional Banner
        </h2>
        <p className="text-xs text-[#30252A]/65">
          Updates reflect live on the customer storefront immediately.
        </p>

        <div className="space-y-3 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold mb-1">Top Announcement Bar Text</label>
            <input
              type="text"
              value={heroOffer.promoBannerText}
              onChange={e => setHeroOffer({ ...heroOffer, promoBannerText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Hero Eyebrow Badge</label>
            <input
              type="text"
              value={heroOffer.badge}
              onChange={e => setHeroOffer({ ...heroOffer, badge: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Homepage Main Headline</label>
            <textarea
              rows={2}
              value={heroOffer.headline}
              onChange={e => setHeroOffer({ ...heroOffer, headline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Hero Subheadline</label>
            <textarea
              rows={2}
              value={heroOffer.subheadline}
              onChange={e => setHeroOffer({ ...heroOffer, subheadline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0]"
            />
          </div>

          <button
            type="button"
            onClick={() => showToast('Homepage promotional copy saved!')}
            className="px-5 py-2.5 rounded-xl bg-[#30252A] text-white text-xs font-semibold hover:bg-[#B86D83] transition"
          >
            Save Storefront Banners
          </button>
        </div>
      </div>

      {/* Right: Discount Codes Manager */}
      <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-[#EAD8D0] space-y-5">
        <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Checkout Discount Codes</h2>

        <form onSubmit={handleAddPromo} className="p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0] space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Code (e.g. WINTER20)</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                placeholder="GLOW20"
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#EAD8D0] uppercase font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Discount %</label>
              <input
                type="number"
                min="1"
                max="80"
                required
                value={newDiscount}
                onChange={e => setNewDiscount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#EAD8D0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#EAD8D0]"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={e => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#EAD8D0]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#B86D83] text-white font-semibold hover:bg-[#a35b70] transition"
          >
            Create Promo Code
          </button>
        </form>

        <div className="space-y-2.5">
          {promoCodes.map(promo => (
            <div
              key={promo.id}
              className="p-3.5 rounded-2xl border border-[#EAD8D0] flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#B86D83]">{promo.code}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8EDF0] text-xs font-bold">
                    {promo.discountPercent}% OFF
                  </span>
                </div>
                <p className="text-[11px] text-[#30252A]/60 mt-0.5">
                  Valid: {promo.startDate} to {promo.expiryDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPromoCodes(prev =>
                      prev.map(p => (p.id === promo.id ? { ...p, active: !p.active } : p))
                    )
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    promo.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {promo.active ? 'Active' : 'Paused'}
                </button>
                <button
                  onClick={() => setPromoCodes(prev => prev.filter(p => p.id !== promo.id))}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12D. ADMIN ORDER MANAGEMENT (COD ORDERS & STATUS WORKFLOW)
// ============================================================================

function AdminOrderManager({ orders, setOrders, showToast }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.includes(q) ||
          o.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, searchTerm]);

  const updateOrderStatus = async (orderId, nextStatus) => {
    if (!supabase) return showToast('Supabase is not configured.', 'error');
    const { error } = await supabase.from('orders').update({ status: nextStatus }).eq('id', orderId);
    if (error) return showToast('Order status was not saved: ' + error.message, 'error');
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: nextStatus } : o)));
    showToast(`Order ${orderId} updated to ${nextStatus}`);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">
            Cash on Delivery Orders ({filteredOrders.length})
          </h2>
          <p className="text-xs text-[#30252A]/65">
            Verify Pakistani customer details, inspect ordered items, and update fulfillment status.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search ID, name, phone, city..."
            className="px-3.5 py-2 rounded-xl bg-white border border-[#EAD8D0] text-xs sm:text-sm"
          />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#EAD8D0] text-xs sm:text-sm font-semibold"
          >
            <option value="All">All Statuses</option>
            {statuses.map(st => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.map(order => {
          const isExpanded = expandedOrderId === order.id;
          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#EAD8D0] p-5 shadow-2xs space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif-editorial text-xl font-bold text-[#B86D83]">{order.id}</span>
                    <span className="text-xs text-[#30252A]/55">{order.createdAt}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8EDF0] text-[#30252A] text-[11px] font-semibold">
                      {order.paymentMethod}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#30252A]">
                    {order.customerName} • <span className="font-medium">{order.phone}</span> •{' '}
                    <span className="text-[#B86D83]">{order.city}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right mr-2">
                    <span className="text-[11px] text-[#30252A]/60 block">Total COD</span>
                    <span className="text-base font-bold text-[#30252A]">{formatPKR(order.total)}</span>
                  </div>

                  <select
                    value={order.status}
                    onChange={e => updateOrderStatus(order.id, e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-[#FFFAF7] border border-[#EAD8D0] text-xs font-bold text-[#30252A]"
                  >
                    {statuses.map(st => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#F8EDF0] text-[#30252A] text-xs font-semibold hover:bg-[#EAD8D0] transition"
                  >
                    {isExpanded ? 'Hide Details' : 'Inspect Order'}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="pt-4 border-t border-[#EAD8D0] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm animate-fade-up">
                  <div className="bg-[#FFFAF7] p-4 rounded-xl border border-[#EAD8D0] space-y-1.5">
                    <p className="font-bold text-[#30252A]">Shipping Address</p>
                    <p className="text-[#30252A]/80">{order.address}</p>
                    {order.instructions && (
                      <p className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg mt-2">
                        <strong>Note:</strong> {order.instructions}
                      </p>
                    )}
                  </div>

                  <div className="bg-[#FFFAF7] p-4 rounded-xl border border-[#EAD8D0] space-y-2">
                    <p className="font-bold text-[#30252A]">Ordered Products</p>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <span>
                          {item.name} × <strong>{item.quantity}</strong>
                        </span>
                        <span className="font-bold">{formatPKR(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 12E. ADMIN INVENTORY MANAGEMENT
// ============================================================================

function AdminInventoryManager({ products, setProducts, showToast }) {
  const adjustStock = (id, delta) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
    showToast('Inventory stock count updated');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">Inventory & Stock Control</h2>
        <p className="text-xs text-[#30252A]/65">
          Monitor live unit levels, low-stock thresholds (≤ 5 units), and restock items immediately.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAD8D0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FFFAF7] border-b border-[#EAD8D0] text-[#30252A]/65">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Stock Status</th>
                <th className="py-3.5 px-4">Available Units</th>
                <th className="py-3.5 px-4 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAD8D0]/60">
              {products.map(prod => {
                const isOut = prod.stock === 0;
                const isLow = prod.stock > 0 && prod.stock <= 5;
                return (
                  <tr key={prod.id}>
                    <td className="py-3.5 px-4 font-bold text-[#30252A]">{prod.name}</td>
                    <td className="py-3.5 px-4">{prod.category}</td>
                    <td className="py-3.5 px-4">
                      {isOut ? (
                        <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          Low Stock Alert
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                          Healthy Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-base">{prod.stock}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => adjustStock(prod.id, -1)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFAF7] border border-[#EAD8D0] font-bold hover:bg-[#F8EDF0]"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => adjustStock(prod.id, 5)}
                          className="px-3 py-1 rounded-lg bg-[#30252A] text-white text-xs font-semibold hover:bg-[#B86D83]"
                        >
                          +5 Restock
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12F. SUPABASE + GITHUB + VERCEL DEPLOYMENT BLUEPRINT TAB
// ============================================================================

function DeploymentBlueprintTab({ showToast }) {
  const supabaseSchemaSQL = `-- GLOWORA BEAUTY — SUPABASE POSTGRESQL SCHEMA + ROW LEVEL SECURITY (RLS)
-- Deployable with Next.js App Router on Vercel (glowora-beauty.vercel.app)

-- 1. Enable UUID extension
create extension if not exists "uuid-ossp";

-- 2. Admin Profiles (linked to Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz default now()
);

-- 3. Products Table (PKR pricing, authentic brand & INCI ingredients)
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  actual_brand text not null,
  category text not null check (category in ('Skincare','Makeup','Haircare','Beauty Tools','Personal Care','Beauty Accessories')),
  price_pkr integer not null check (price_pkr >= 0),
  original_price_pkr integer,
  stock integer not null default 0 check (stock >= 0),
  size_label text,
  description text not null,
  ingredients text,
  usage_instructions text,
  images text[] not null default '{}',
  featured boolean default false,
  bestselling boolean default false,
  is_new boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

-- 4. Promotional Offers & Discount Codes
create table public.offers (
  id uuid default uuid_generate_v4() primary key,
  code text unique not null,
  description text,
  discount_percent integer not null check (discount_percent between 1 and 90),
  start_date date not null,
  expiry_date date not null,
  active boolean default true
);

-- 5. Cash on Delivery (COD) Orders Table
create table public.orders (
  id text primary key, -- e.g. 'GLW-8492'
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  instructions text,
  subtotal_pkr integer not null,
  discount_pkr integer default 0,
  promo_code text,
  delivery_fee_pkr integer not null,
  total_pkr integer not null,
  payment_method text not null default 'Cash on Delivery (COD)',
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Processing','Shipped','Delivered','Cancelled')),
  created_at timestamptz default now()
);

-- 6. Order Line Items
create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id text references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text not null,
  unit_price_pkr integer not null,
  quantity integer not null check (quantity > 0)
);

-- 7. ROW LEVEL SECURITY (RLS) POLICIES
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.offers enable row level security;

-- Public storefront can read active products & active offers
create policy "Public read active products" on public.products for select using (active = true);
create policy "Public read active offers" on public.offers for select using (active = true);

-- Customers can place new COD orders
create policy "Public insert COD orders" on public.orders for insert with check (payment_method = 'Cash on Delivery (COD)');
create policy "Public insert order items" on public.order_items for insert with check (true);

-- Only authenticated admins can update/delete products, offers, and orders
create policy "Admins full access products" on public.products for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins full access orders" on public.orders for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);`;

  const copySchema = () => {
    navigator.clipboard?.writeText(supabaseSchemaSQL);
    showToast('Supabase SQL Schema copied to clipboard!');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="bg-white p-6 rounded-3xl border border-[#EAD8D0] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#B86D83]">
              Production Architecture
            </span>
            <h2 className="font-serif-editorial text-2xl font-bold text-[#30252A]">
              Vercel + GitHub + Supabase Free-Tier Blueprint
            </h2>
          </div>
          <button
            onClick={copySchema}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#30252A] text-white text-xs font-semibold hover:bg-[#B86D83] transition"
          >
            <Copy className="w-4 h-4" />
            <span>Copy SQL Schema</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0]">
            <p className="font-bold text-[#30252A] mb-1">1. GitHub Repository</p>
            <p className="text-[#30252A]/75 break-all">{BRAND_CONFIG.github}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0]">
            <p className="font-bold text-[#30252A] mb-1">2. Vercel Hosting</p>
            <p className="text-[#30252A]/75">
              Import repo in Vercel → Add <code>NEXT_PUBLIC_SUPABASE_URL</code> &{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> → Deploy to <strong>{BRAND_CONFIG.domain}</strong>.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FFFAF7] border border-[#EAD8D0]">
            <p className="font-bold text-[#30252A] mb-1">3. Security & RLS</p>
            <p className="text-[#30252A]/75">
              Row-Level Security prevents unauthorized access to customer phone numbers/addresses while allowing public COD checkout.
            </p>
          </div>
        </div>

        <pre className="p-4 rounded-2xl bg-[#30252A] text-[#F8EDF0] text-xs overflow-x-auto leading-relaxed">
          <code>{supabaseSchemaSQL}</code>
        </pre>
      </div>
    </div>
  );
}

// ============================================================================
// 13. EDITORIAL STOREFRONT FOOTER
// ============================================================================

function Footer({ lang, setLang, onNavigateShop, onNavigateView }) {
  return (
    <footer className="bg-[#30252A] text-[#EAD8D0] border-t border-[#EAD8D0]/15 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <span className="font-serif-editorial text-3xl font-bold text-white">Glowora Beauty</span>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B86D83] font-semibold mt-1">
                {BRAND_CONFIG.tagline}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-[#EAD8D0]/75 leading-relaxed">
              Independent Pakistani online cosmetics & skincare destination offering verified authentic beauty products in PKR with nationwide Cash on Delivery.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={() => setLang(lang === 'EN' ? 'UR' : 'EN')}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition"
              >
                <Globe className="w-3.5 h-3.5 text-[#B86D83]" />
                <span>{lang === 'EN' ? 'Switch to Urdu Labels (اردو)' : 'Switch to English (EN)'}</span>
              </button>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">Categories</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#EAD8D0]/75">
              {CATEGORIES.map(cat => (
                <li key={cat.id}>
                  <button
                    onClick={() => onNavigateShop(cat.id)}
                    className="hover:text-[#B86D83] transition"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">Customer Care</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#EAD8D0]/75">
              <li>
                <button onClick={() => onNavigateView('track')} className="hover:text-[#B86D83] transition">
                  Track COD Order
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateShop('All')} className="hover:text-[#B86D83] transition">
                  Shop All Products
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateView('admin')} className="hover:text-[#B86D83] transition">
                  Store Admin Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Pakistan Location, Instagram & Delivery */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">Location & Social</h4>
            <div className="space-y-2.5 text-xs sm:text-sm text-[#EAD8D0]/75">
              <p className="flex items-start gap-2 text-white font-medium">
                <MapPin className="w-4 h-4 text-[#B86D83] shrink-0 mt-0.5" />
                <span>{BRAND_CONFIG.location}</span>
              </p>
              <a
                href={BRAND_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white hover:text-[#B86D83] font-semibold transition"
              >
                <Instagram className="w-4 h-4 text-[#B86D83] shrink-0" />
                <span>@{BRAND_CONFIG.instagramHandle}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75" />
              </a>
              <p className="text-xs text-[#EAD8D0]/65 pt-1 leading-relaxed">
                100% Pure & Authentic • Free Cash on Delivery above Rs. 3,500 (Rs. 250 standard) • Cash on Delivery Only.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EAD8D0]/55">
          <p>© {new Date().getFullYear()} Glowora Beauty • University Road, Peshawar, Pakistan.</p>
          <p>100% Pure Formulations • Free COD Eligible • PKR Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}