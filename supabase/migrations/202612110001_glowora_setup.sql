-- Glowora Beauty Supabase setup
-- Run this entire file once in Supabase Dashboard > SQL Editor.
-- COD only. Customer PII is never exposed by the public tracking function.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'customer')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_glowora on auth.users;
create trigger on_auth_user_created_glowora
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_glowora_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create table if not exists public.products (
  id text primary key,
  name text not null,
  actual_brand text not null default '',
  category text not null,
  price_pkr integer not null check (price_pkr >= 0),
  original_price_pkr integer,
  stock integer not null default 0 check (stock >= 0),
  size_label text,
  featured boolean not null default false,
  bestselling boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  images text[] not null default '{}',
  description text not null default '',
  ingredients text not null default '',
  usage_instructions text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.offers (
  id text primary key,
  code text unique not null,
  description text not null default '',
  discount_percent integer not null check (discount_percent between 1 and 80),
  start_date date not null,
  expiry_date date not null,
  active boolean not null default true
);

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  instructions text,
  subtotal_pkr integer not null,
  discount_pkr integer not null default 0,
  promo_code text,
  delivery_fee_pkr integer not null,
  total_pkr integer not null,
  payment_method text not null default 'Cash on Delivery (COD)' check (payment_method = 'Cash on Delivery (COD)'),
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Processing','Shipped','Delivered','Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  unit_price_pkr integer not null,
  quantity integer not null check (quantity > 0)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Glowora users read own profile" on public.profiles;
create policy "Glowora users read own profile" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_glowora_admin());

drop policy if exists "Glowora public reads active products" on public.products;
create policy "Glowora public reads active products" on public.products
for select to anon, authenticated using (active = true or public.is_glowora_admin());

drop policy if exists "Glowora admins manage products" on public.products;
create policy "Glowora admins manage products" on public.products
for all to authenticated using (public.is_glowora_admin()) with check (public.is_glowora_admin());

drop policy if exists "Glowora public reads current offers" on public.offers;
create policy "Glowora public reads current offers" on public.offers
for select to anon, authenticated
using (active = true and current_date between start_date and expiry_date);

drop policy if exists "Glowora admins manage offers" on public.offers;
create policy "Glowora admins manage offers" on public.offers
for all to authenticated using (public.is_glowora_admin()) with check (public.is_glowora_admin());

drop policy if exists "Glowora admins read orders" on public.orders;
create policy "Glowora admins read orders" on public.orders
for select to authenticated using (public.is_glowora_admin());

drop policy if exists "Glowora admins update orders" on public.orders;
create policy "Glowora admins update orders" on public.orders
for update to authenticated using (public.is_glowora_admin()) with check (public.is_glowora_admin());

drop policy if exists "Glowora admins read order items" on public.order_items;
create policy "Glowora admins read order items" on public.order_items
for select to authenticated using (public.is_glowora_admin());

-- Public users cannot insert, update, or read customer orders directly.
revoke all on public.orders from anon, authenticated;
grant select, update on public.orders to authenticated;
revoke all on public.order_items from anon, authenticated;
grant select on public.order_items to authenticated;
grant select on public.products, public.offers to anon, authenticated;
grant insert, update, delete on public.products, public.offers to authenticated;
grant select on public.profiles to authenticated;

create or replace function public.place_glowora_cod_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_instructions text,
  p_items jsonb,
  p_promo_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id text;
  v_subtotal integer := 0;
  v_discount integer := 0;
  v_delivery integer := 250;
  v_total integer;
  v_discount_percent integer := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_items jsonb := '[]'::jsonb;
begin
  if length(trim(coalesce(p_customer_name, ''))) < 3
    or length(regexp_replace(coalesce(p_phone, ''), '[[:space:]-]', '', 'g')) not between 11 and 13
    or length(trim(coalesce(p_city, ''))) < 2
    or length(trim(coalesce(p_address, ''))) < 10 then
    raise exception 'Please provide valid customer and delivery details.';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_quantity := greatest(0, coalesce((v_item->>'quantity')::integer, 0));
    if v_quantity < 1 then raise exception 'Invalid product quantity.'; end if;

    select * into v_product
    from public.products
    where id = v_item->>'id' and active = true
    for update;

    if not found then raise exception 'A product in your cart is unavailable.'; end if;
    if v_product.stock < v_quantity then
      raise exception 'Insufficient stock for %.', v_product.name;
    end if;

    v_subtotal := v_subtotal + (v_product.price_pkr * v_quantity);
    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'unit_price_pkr', v_product.price_pkr,
      'quantity', v_quantity
    ));
  end loop;

  if coalesce(trim(p_promo_code), '') <> '' then
    select discount_percent into v_discount_percent
    from public.offers
    where upper(code) = upper(trim(p_promo_code))
      and active = true
      and current_date between start_date and expiry_date;
    if not found then raise exception 'Promo code is invalid or expired.'; end if;
    v_discount := round(v_subtotal * v_discount_percent / 100.0);
  end if;

  if v_subtotal >= 3500 then v_delivery := 0; end if;
  v_total := greatest(0, v_subtotal - v_discount + v_delivery);
  v_order_id := 'GLW-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 12));

  insert into public.orders (
    id, customer_name, phone, city, address, instructions,
    subtotal_pkr, discount_pkr, promo_code, delivery_fee_pkr, total_pkr
  ) values (
    v_order_id, trim(p_customer_name), trim(p_phone), trim(p_city), trim(p_address),
    nullif(trim(coalesce(p_instructions, '')), ''),
    v_subtotal, v_discount, nullif(upper(trim(coalesce(p_promo_code, ''))), ''),
    v_delivery, v_total
  );

  insert into public.order_items (order_id, product_id, product_name, unit_price_pkr, quantity)
  select v_order_id,
    (item->>'product_id'),
    (item->>'product_name'),
    (item->>'unit_price_pkr')::integer,
    (item->>'quantity')::integer
  from jsonb_array_elements(v_items) item;

  update public.products p
  set stock = p.stock - (item->>'quantity')::integer,
      updated_at = now()
  from jsonb_array_elements(v_items) item
  where p.id = item->>'product_id';

  return jsonb_build_object(
    'id', v_order_id,
    'customer_name', trim(p_customer_name),
    'phone', trim(p_phone),
    'city', trim(p_city),
    'address', trim(p_address),
    'instructions', coalesce(p_instructions, ''),
    'subtotal_pkr', v_subtotal,
    'discount_pkr', v_discount,
    'promo_code', nullif(upper(trim(coalesce(p_promo_code, ''))), ''),
    'delivery_fee_pkr', v_delivery,
    'total_pkr', v_total,
    'payment_method', 'Cash on Delivery (COD)',
    'status', 'Pending',
    'created_at', now(),
    'items', v_items
  );
end;
$$;

create or replace function public.track_glowora_order(p_order_id text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', id,
    'status', status,
    'created_at', created_at,
    'city', city
  )
  from public.orders
  where upper(id) = upper(trim(p_order_id))
  limit 1;
$$;

revoke all on function public.place_glowora_cod_order(text,text,text,text,text,jsonb,text) from public;
grant execute on function public.place_glowora_cod_order(text,text,text,text,text,jsonb,text) to anon, authenticated;
revoke all on function public.track_glowora_order(text) from public;
grant execute on function public.track_glowora_order(text) to anon, authenticated;

-- Seed the starter catalog. Safe to re-run: existing product rows are preserved.
insert into public.products
(id,name,actual_brand,category,price_pkr,original_price_pkr,stock,size_label,featured,bestselling,is_new,active,images,description,ingredients,usage_instructions)
values
('prd-101','10% Niacinamide + Zinc Clarifying Serum','The Ordinary (Authorized Batch)','Skincare',2850,3400,24,'30 ml / 1 fl. oz',true,true,false,true,array['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80'],'A lightweight, water-based daily serum formulated with 10% Niacinamide (Vitamin B3) and 1% Zinc PCA to help balance visible sebum activity and refine the appearance of enlarged pores in humid Pakistani climates.','Aqua (Water), Niacinamide, Pentylene Glycol, Zinc PCA, Dimethyl Isosorbide, Tamarindus Indica Seed Gum, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin.','Apply 2–3 drops to the entire face morning and evening before heavier creams. Patch test before first use. Avoid direct contact with eyes.'),
('prd-102','Velvet Cloud Soft-Matte Lip & Cheek Tint — Dusty Rose','Glowora Atelier','Makeup',1650,2100,38,'8.5 g',true,true,true,true,array['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80'],'A whipped, weightless mousse tint designed to flatter South Asian warm and neutral undertones. Melts seamlessly onto lips and cheeks for a soft-focus rose flush without drying.','Dimethicone, Cyclopentasiloxane, Dimethicone Crosspolymer, Polyglyceryl-2 Triisostearate, Tocopheryl Acetate (Vitamin E), Simmondsia Chinensis (Jojoba) Seed Oil, CI 77491, CI 15850.','Dab a small amount onto the center of lips or apples of cheeks using the doe-foot applicator and blend outward with clean fingertips.'),
('prd-103','Ultra-Light Invisible Fluid Sunscreen SPF 50+ PA++++','La Roche-Posay (Imported)','Skincare',4450,5200,4,'50 ml',true,true,false,true,array['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=900&q=80'],'Non-greasy, zero-white-cast broad-spectrum fluid sunscreen engineered for high UV index summers. Sweat-resistant and suitable under daily makeup.','Aqua / Water, Alcohol Denat., Diisopropyl Sebacate, Silica, Isopropyl Myristate, Ethylhexyl Salicylate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Glycerin, Tocopherol.','Shake well before use. Apply generously as the final step of your morning skincare routine 15 minutes before sun exposure. Reapply every 2 hours.'),
('prd-104','Cold-Pressed Rosemary & Argan Scalp Strengthening Oil','Conatural Pakistan','Haircare',1980,2450,19,'100 ml',false,true,false,true,array['https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=80'],'A botanical blend of cold-pressed Moroccan Argan, Sweet Almond, and steam-distilled Rosemary leaf oil to condition dry scalps and add natural luster to dull hair strands.','Prunus Amygdalus Dulcis (Sweet Almond) Oil, Argania Spinosa (Argan) Kernel Oil, Rosmarinus Officinalis (Rosemary) Leaf Oil, Ricinus Communis (Castor) Seed Oil, Tocopherol.','Part hair into sections, apply 1–2 droppers directly to the scalp, and massage gently for 5 minutes. Leave on for at least 1 hour before shampooing.'),
('prd-105','Authentic Rose Quartz Facial Roller & Gua Sha Duo','Glowora Tools','Beauty Tools',2250,2900,12,'2-Piece Boxed Set',true,false,true,true,array['https://images.unsplash.com/photo-1590439471364-192aa70c0b53?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=900&q=80'],'Hand-polished natural pink quartz dual-ended facial roller and sculpted Gua Sha stone with noiseless silicone joints. Helps cool skin and enhance serum absorption.','100% Natural Brazilian Rose Quartz Stone, Zinc Alloy Frame, Silicone Noise-Reduction Inserts.','Apply facial oil or serum first. Glide gently upward and outward from the center of the face for 3–5 minutes. Clean with a damp soft cloth after each use.'),
('prd-106','Ceramide & Hyaluronic Barrier Repair Moisturizing Cream','CeraVe (Sourced Authentic)','Skincare',3650,4100,3,'50 ml / 1.7 oz',false,true,false,true,array['https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80'],'Fragrance-free daily facial moisturizing lotion formulated with three essential ceramides and hyaluronic acid to support the skin moisture barrier without clogging pores.','Aqua/Water, Glycerin, Caprylic/Capric Triglyceride, Niacinamide, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Dimethicone, Sodium Hyaluronate.','Apply liberally to face and neck in the morning and evening, or as needed on dry areas.'),
('prd-107','Silk Peptide Hydrating Body Milk — White Jasmine & Vanilla','Glowora Body','Personal Care',1850,2200,27,'250 ml',false,false,true,true,array['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80'],'Fast-absorbing body emulsion enriched with shea butter and oat extract that leaves skin velvety soft with a subtle, non-overpowering warm jasmine scent.','Aqua, Butyrospermum Parkii (Shea) Butter, Glycerin, Avena Sativa (Oat) Kernel Extract, Glyceryl Stearate, Panthenol (Pro-Vitamin B5), Parfum, Phenoxyethanol.','Massage onto clean, slightly damp skin after showering until fully absorbed.'),
('prd-108','22-Momme Pure Mulberry Silk Scrunchie Trio — Blush Edition','Glowora Atelier','Beauty Accessories',1290,1600,0,'Set of 3 (Standard)',false,false,true,true,array['https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=900&q=80'],'Crafted from smooth 22-momme mulberry silk in Dusty Rose, Champagne, and Cream to minimize hair friction, creasing, and breakage overnight.','100% 22-Momme Mulberry Silk Exterior, Durable Soft Elastic Core.','Hand wash gently in cool water with mild pH-neutral detergent and lay flat to air dry.'),
('prd-109','Luminous Dew Glass-Skin Liquid Highlighter — Champagne Pearl','Glowora Atelier','Makeup',2150,2600,15,'15 ml',true,false,true,true,array['https://images.unsplash.com/photo-1599733589046-10c005739ef9?auto=format&fit=crop&w=900&q=80'],'Micro-milled pearl fluid illuminator that delivers a lit-from-within sheen without chunky glitter particles. Mix with foundation or tap onto high points.','Aqua, Squalane, Mica, Glycerin, Synthetic Fluorphlogopite, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, CI 77891, CI 77491.','Tap 1 drop onto cheekbones, brow bone, and bridge of the nose using fingertips or a damp sponge.')
on conflict (id) do nothing;

insert into public.offers (id,code,description,discount_percent,start_date,expiry_date,active)
values
('promo-1','GLOW10','10% Off First Glowora Order',10,'2026-01-01','2026-12-31',true),
('promo-2','EIDGLOW15','15% Festive Beauty Edit',15,'2026-03-01','2026-12-31',true)
on conflict (id) do nothing;
