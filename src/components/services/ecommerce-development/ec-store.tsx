"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Heart, Menu, Plus, Search, ShoppingBag, SlidersHorizontal, User } from "lucide-react";
import { DEMO_STORE, ProductArt, type DemoProduct, type StoreConfig } from "./ec-art";

export type StoreSize = "desktop" | "tablet" | "mobile";

/** Real layout widths each storefront variant is designed at (CSS px). */
export const STORE_WIDTH: Record<StoreSize, number> = { desktop: 1200, tablet: 768, mobile: 390 };

type StoreProps = {
  store: StoreConfig;
  size: StoreSize;
  cartCount: number;
  /** Product most recently added to the cart (shown as "Added"). */
  addedId?: string | null;
  category?: string;
  uid: string;
  /** Load product photos immediately (the hero storefront is above the fold). */
  eager?: boolean;
};

function CartIcon({ count, dark = false }: { count: number; dark?: boolean }) {
  return (
    <span className="relative inline-flex">
      <ShoppingBag size={20} className={dark ? "text-white" : "text-navy"} aria-hidden="true" />
      <span
        key={count}
        className="ec-bump absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-flame px-1 text-[10px] font-bold leading-none text-white"
      >
        {count}
      </span>
    </span>
  );
}

function BannerPhoto({ photo, eager, sizes, className }: { photo: { image: string; alt: string }; eager: boolean; sizes: string; className: string }) {
  return (
    <ProductArt
      product={{ id: "banner", name: "", category: "", price: "", tone: "", image: photo.image, alt: photo.alt }}
      eager={eager}
      sizes={sizes}
      className={className}
    />
  );
}

function ProductCard({
  product,
  size,
  added,
  uid,
  eager = false,
}: {
  product: DemoProduct;
  size: StoreSize;
  added: boolean;
  uid: string;
  eager?: boolean;
}) {
  const compact = size === "mobile";
  return (
    <div
      className={`rounded-2xl bg-white transition-shadow duration-500 ${
        added ? "shadow-[0_0_0_2px_#ff5e1a,0_18px_40px_-20px_rgba(255,94,26,0.55)]" : "shadow-[0_1px_0_rgba(16,27,53,0.06)]"
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl">
        <ProductArt product={product} uid={uid} eager={eager} className="block aspect-square w-full" />
        {product.badge ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-navy">
            {product.badge}
          </span>
        ) : null}
        <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-white/90">
          <Heart size={13} className="text-navy/70" aria-hidden="true" />
        </span>
      </div>
      <div className={compact ? "px-1 pb-2 pt-2" : "px-1.5 pb-3 pt-3"}>
        <p className={`${compact ? "text-[11.5px]" : "text-[13px]"} font-semibold leading-tight text-navy`}>{product.name}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className={`${compact ? "text-[12px]" : "text-[13.5px]"} font-bold text-navy`}>{product.price}</p>
          {compact ? (
            <span className={`grid h-7 w-7 place-items-center rounded-full ${added ? "bg-flame text-white" : "bg-navy text-white"}`}>
              {added ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors duration-300 ${
                added ? "bg-flame text-white" : "bg-navy text-white"
              }`}
            >
              {added ? <Check size={12} aria-hidden="true" /> : null}
              {added ? "Added" : "Add to cart"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * An illustrative storefront for a demo brand (`store`), laid out deliberately for each screen
 * size — desktop navigation and a four-column grid, a tablet layout with a menu button, and a
 * true mobile layout with stacked hero, scrolling chips, two-column grid and a cart bar.
 */
export function DemoStore({ store, size, cartCount, addedId = null, category = "All", uid, eager = false }: StoreProps) {
  const desktop = size === "desktop";
  const mobile = size === "mobile";
  const products = category === "All" ? store.products : store.products.filter((p) => p.category === category);
  const cols = desktop ? "grid-cols-4 gap-5" : mobile ? "grid-cols-2 gap-3" : "grid-cols-3 gap-4";
  const pad = desktop ? "px-10" : mobile ? "px-4" : "px-7";

  return (
    <div className="relative h-full w-full overflow-hidden font-sans text-navy" style={{ background: store.bg }}>
      <div className="bg-navy py-2 text-center text-[11px] font-medium text-white/80">
        {store.promo}
      </div>

      {/* Header */}
      <div className={`flex items-center justify-between gap-6 border-b border-navy/[0.07] ${pad} ${desktop ? "py-4" : "py-3"}`}>
        {!desktop ? <Menu size={20} aria-hidden="true" /> : null}
        <span className={`${desktop ? "" : "absolute left-1/2 -translate-x-1/2"} text-[18px] font-extrabold tracking-[-0.04em]`}>
          {store.name}
          <span className="text-flame">.</span>
        </span>
        {desktop ? (
          <nav className="flex gap-6 text-[13px] font-medium text-navy/75" aria-hidden="true">
            {store.nav.map((n, i) => (
              <span key={n} className={i === 0 ? "text-navy" : undefined}>
                {n}
              </span>
            ))}
          </nav>
        ) : null}
        <div className="flex items-center gap-4">
          {desktop ? (
            <span className="flex w-[220px] items-center gap-2 rounded-full border border-navy/10 bg-white px-3.5 py-2 text-[12px] text-navy/45">
              <Search size={14} aria-hidden="true" /> Search products
            </span>
          ) : null}
          {!mobile ? <User size={19} aria-hidden="true" /> : null}
          <CartIcon count={cartCount} />
        </div>
      </div>

      {!desktop ? (
        <div className={`${pad} pt-3`}>
          <span className="flex items-center gap-2 rounded-full border border-navy/10 bg-white px-3.5 py-2.5 text-[12px] text-navy/45">
            <Search size={14} aria-hidden="true" /> Search products
          </span>
        </div>
      ) : null}

      {/* Hero banner */}
      <div className={`${pad} ${mobile ? "pt-3" : "pt-5"}`}>
        <div
          style={{ background: store.bannerBg }}
          className={`overflow-hidden rounded-3xl ${
            mobile ? "flex flex-col" : "grid grid-cols-2 items-center"
          }`}
        >
          <div className={mobile ? "order-2 p-5" : desktop ? "p-10" : "p-7"}>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-flame">{store.bannerLabel}</p>
            <p className={`mt-2 font-extrabold leading-[1.02] tracking-[-0.035em] ${desktop ? "text-[40px]" : mobile ? "text-[24px]" : "text-[28px]"}`}>
              {store.bannerTitle}
            </p>
            {!mobile ? (
              <p className="mt-3 max-w-[320px] text-[13px] leading-relaxed text-navy/65">
                {store.bannerText}
              </p>
            ) : null}
            <span
              className={`mt-4 inline-flex items-center justify-center rounded-full bg-navy px-5 py-2.5 text-[12px] font-semibold text-white ${
                mobile ? "w-full" : ""
              }`}
            >
              {store.bannerCta}
            </span>
          </div>
          <div className={`relative ${mobile ? "order-1 h-[170px]" : desktop ? "h-[300px]" : "h-[230px]"}`}>
            <BannerPhoto photo={store.banner} eager={eager} sizes="(max-width: 768px) 60vw, 420px" className="absolute inset-0 h-full w-full" />
            <div className="absolute bottom-[10%] right-[6%] w-[38%] overflow-hidden rounded-2xl shadow-[0_20px_40px_-20px_rgba(16,27,53,0.45)]">
              <BannerPhoto photo={store.bannerB} eager={eager} sizes="200px" className="block aspect-square w-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Category chips + sort */}
      <div className={`flex items-center justify-between gap-3 ${pad} ${mobile ? "pt-4" : "pt-6"}`}>
        <div className="flex gap-2 overflow-hidden">
          {store.categories.map((c) => (
            <span
              key={c}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors duration-300 ${
                c === category ? "bg-navy text-white" : "border border-navy/12 bg-white text-navy/70"
              }`}
            >
              {c}
            </span>
          ))}
        </div>
        {!mobile ? (
          <span className="flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium text-navy/60">
            <span className="mr-2 text-navy/45">{products.length} {products.length === 1 ? "product" : "products"}</span>
            <SlidersHorizontal size={13} aria-hidden="true" /> Featured <ChevronDown size={13} aria-hidden="true" />
          </span>
        ) : null}
      </div>

      {/* Product grid */}
      <div className={`grid ${cols} ${pad} ${mobile ? "pt-3" : "pt-5"}`}>
        {products.slice(0, desktop ? 8 : 6).map((p) => (
          <ProductCard key={p.id} product={p} size={size} added={p.id === addedId} uid={`${uid}-${size}`} eager={eager} />
        ))}
      </div>

      {/* Mobile cart bar */}
      {mobile ? (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-navy px-4 py-3 text-white shadow-[0_16px_30px_-12px_rgba(16,27,53,0.6)]">
          <span className="text-[12px] font-semibold">
            {cartCount} {cartCount === 1 ? "item" : "items"} in cart
          </span>
          <span className="rounded-full bg-flame px-3.5 py-1.5 text-[11.5px] font-bold">View cart</span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Renders children at a fixed layout width and scales them to fit the available width,
 * so the storefront keeps its real desktop / tablet / mobile layout at any size.
 * The outer box is sized by `aspect`, so scaling never shifts surrounding layout.
 */
export function ScaledFrame({
  width,
  aspect,
  className = "",
  children,
}: {
  width: number;
  /** height / width of the visible window */
  aspect: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `1 / ${aspect}` }}>
      <div
        className="absolute left-0 top-0 origin-top-left transition-opacity duration-500"
        style={{
          width,
          height: width * aspect,
          transform: `scale(${scale ?? 0})`,
          opacity: scale === null ? 0 : 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export { DEMO_STORE };
