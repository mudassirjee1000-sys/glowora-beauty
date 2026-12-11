import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabasePublishableKey
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

export const isSupabaseConfigured = Boolean(supabase);

export const productFromRow = (row) => ({
  id: row.id,
  name: row.name,
  actualBrand: row.actual_brand,
  category: row.category,
  price: row.price_pkr,
  originalPrice: row.original_price_pkr,
  stock: row.stock,
  size: row.size_label || '',
  featured: Boolean(row.featured),
  bestselling: Boolean(row.bestselling),
  isNew: Boolean(row.is_new),
  active: Boolean(row.active),
  images: row.images || [],
  description: row.description || '',
  ingredients: row.ingredients || '',
  usage: row.usage_instructions || ''
});

export const productToRow = (product) => ({
  id: String(product.id),
  name: product.name,
  actual_brand: product.actualBrand || '',
  category: product.category,
  price_pkr: Number(product.price) || 0,
  original_price_pkr: Number(product.originalPrice) || null,
  stock: Number(product.stock) || 0,
  size_label: product.size || '',
  featured: Boolean(product.featured),
  bestselling: Boolean(product.bestselling),
  is_new: Boolean(product.isNew),
  active: Boolean(product.active),
  images: product.images || [],
  description: product.description || '',
  ingredients: product.ingredients || '',
  usage_instructions: product.usage || ''
});

export const orderFromRow = (row) => ({
  id: row.id,
  customerName: row.customer_name,
  phone: row.phone,
  city: row.city,
  address: row.address,
  instructions: row.instructions || '',
  subtotal: Number(row.subtotal_pkr),
  discountAmount: Number(row.discount_pkr || 0),
  promoCode: row.promo_code || '',
  deliveryFee: Number(row.delivery_fee_pkr),
  total: Number(row.total_pkr),
  paymentMethod: row.payment_method,
  status: row.status,
  createdAt: new Date(row.created_at).toLocaleString(),
  items: (row.order_items || []).map((item) => ({
    id: item.product_id,
    name: item.product_name,
    price: Number(item.unit_price_pkr),
    quantity: Number(item.quantity)
  }))
});
