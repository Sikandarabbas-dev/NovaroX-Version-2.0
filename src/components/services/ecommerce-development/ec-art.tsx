import Image from "next/image";

// Products for the illustrative demo stores on this page. Each section shows its own kind of
// store (fashion, beauty, gourmet, homeware, electronics…), and no product photo appears in
// more than one section. Photos are real product photography from Unsplash (free to use under
// the Unsplash License) — sources and photographers are listed in docs/image-credits.md.

export type DemoProduct = {
  id: string;
  name: string;
  category: string;
  price: string;
  /** Product photo in /public, square crop. */
  image: string;
  /** Descriptive alt text, used where the photo is not already named by nearby text. */
  alt: string;
  /** Brand-ish colour used for swatches and small accents. */
  tone: string;
  badge?: string;
};

export const DEMO_STORE = "yourstore.com";

const P = "/images/ecommerce/products";
const IMG = "/images/ecommerce";

/** A demo storefront: its products, categories and banner. */
export type StoreConfig = {
  name: string;
  domain: string;
  promo: string;
  nav: string[];
  categories: readonly string[];
  bannerLabel: string;
  bannerTitle: string;
  bannerText: string;
  bannerCta: string;
  banner: { image: string; alt: string };
  bannerB: { image: string; alt: string };
  /** Page and banner background colours. */
  bg: string;
  bannerBg: string;
  products: DemoProduct[];
};

/** Hero: a fashion and accessories store. */
export const FASHION_STORE: StoreConfig = {
  name: "yourstore",
  domain: DEMO_STORE,
  promo: "Free delivery on orders over Rs 5,000",
  nav: ["New in", "Bags", "Accessories", "Clothing", "Sale"],
  categories: ["All", "Bags", "Accessories", "Clothing"],
  bannerLabel: "New season",
  bannerTitle: "Everyday pieces, made to last.",
  bannerText: "Leather goods, accessories and wardrobe staples.",
  bannerCta: "Shop the edit",
  banner: { image: `${IMG}/fashion/woman-street-style-white-outfit.webp`, alt: "Woman in a camel coat and white outfit on a city street" },
  bannerB: { image: `${IMG}/fashion/yellow-leather-handbag.webp`, alt: "Yellow leather top-handle handbag" },
  bg: "#fbf8f4",
  bannerBg: "#efe4d8",
  products: [
    { id: "handbag", name: "Leather Top-Handle Bag", category: "Bags", price: "Rs 14,500", image: `${IMG}/fashion/brown-leather-handbag.webp`, alt: "Brown leather top-handle handbag", tone: "#8a4b22", badge: "New" },
    { id: "sunglasses", name: "Wraparound Sunglasses", category: "Accessories", price: "Rs 3,900", image: `${IMG}/fashion/black-sunglasses.webp`, alt: "Black wraparound sunglasses on a white background", tone: "#1f2330" },
    { id: "watch", name: "Two-Tone Watch", category: "Accessories", price: "Rs 18,900", image: `${IMG}/fashion/two-tone-wrist-watch.webp`, alt: "Silver and gold analog wrist watch with a black dial", tone: "#b38b45", badge: "Bestseller" },
    { id: "wallet", name: "Bifold Leather Wallet", category: "Accessories", price: "Rs 2,800", image: `${IMG}/fashion/brown-leather-bifold-wallet.webp`, alt: "Tan leather bifold wallet", tone: "#c47a3a" },
    { id: "jacket", name: "Washed Denim Jacket", category: "Clothing", price: "Rs 7,400", image: `${IMG}/fashion/washed-denim-jacket-hanging.webp`, alt: "Light-wash denim jacket hanging on a white door", tone: "#5d7fa6" },
    { id: "backpack", name: "Leather Backpack", category: "Bags", price: "Rs 12,200", image: `${IMG}/fashion/brown-leather-backpack.webp`, alt: "Burgundy-brown leather backpack", tone: "#7a3b3b" },
  ],
};

/** "Every screen" section: a beauty and skincare store. */
export const BEAUTY_STORE: StoreConfig = {
  name: "glowlab",
  domain: "glowlab.example",
  promo: "Free samples with every order",
  nav: ["Skincare", "Makeup", "Haircare", "Fragrance"],
  categories: ["All", "Skincare", "Makeup", "Haircare", "Fragrance"],
  bannerLabel: "Skin edit",
  bannerTitle: "Simple routines, real results.",
  bannerText: "Serums, creams and everyday makeup.",
  bannerCta: "Build your routine",
  banner: { image: `${IMG}/beauty/skincare-products-with-leaves.webp`, alt: "Skincare product swatches with green leaves on a light background" },
  bannerB: { image: `${IMG}/beauty/face-cream-bottle-with-plant.webp`, alt: "Small cream bottle beside a plant and jade roller" },
  bg: "#fbf6f6",
  bannerBg: "#f3e3df",
  products: [
    { id: "serum", name: "Hydrating Serum", category: "Skincare", price: "Rs 3,450", image: `${IMG}/beauty/serum-bottle-black-dropper.webp`, alt: "Glass serum bottle with a black dropper", tone: "#d9d4cc", badge: "New" },
    { id: "lipstick", name: "Satin Lipstick", category: "Makeup", price: "Rs 1,850", image: `${IMG}/beauty/red-lipstick.webp`, alt: "Red lipstick on a red surface", tone: "#c3242d" },
    { id: "cream", name: "Barrier Repair Cream", category: "Skincare", price: "Rs 2,950", image: `${IMG}/beauty/white-face-cream-jar.webp`, alt: "Open jar of white face cream above a rock", tone: "#b9b6ae", badge: "Bestseller" },
    { id: "palette", name: "Warm Eyeshadow Palette", category: "Makeup", price: "Rs 4,200", image: `${IMG}/beauty/eyeshadow-palette-pink.webp`, alt: "Eyeshadow palette with warm shades on pink fabric", tone: "#e08a6c" },
    { id: "shampoo", name: "Moisturising Shampoo", category: "Haircare", price: "Rs 1,600", image: `${IMG}/beauty/shampoo-pump-bottle.webp`, alt: "Cream pump bottle of moisturising shampoo", tone: "#d9cdb8" },
    { id: "perfume", name: "Rose Eau de Parfum", category: "Fragrance", price: "Rs 6,800", image: `${IMG}/beauty/pink-glass-perfume-bottle.webp`, alt: "Pink faceted glass perfume bottle on pink fabric", tone: "#e9b7b0" },
  ],
};

/** One-off products for the solution cards, checkout and closing call to action. */
export const EXTRA_PRODUCTS = {
  necklace: { id: "necklace", name: "Oval Pendant Necklace", category: "Jewellery", price: "Rs 9,800", image: `${IMG}/solutions/gold-necklace-oval-pendant.webp`, alt: "Gold necklace with an oval pendant on textured sand", tone: "#c9a24a" },
  bottle: { id: "bottle", name: "Insulated Steel Bottle", category: "Outdoor", price: "Rs 3,200", image: `${IMG}/solutions/insulated-bottle-pink-green.webp`, alt: "Dark green insulated bottle on a pink and green background", tone: "#1f4a40" },
  headphones: { id: "headphones", name: "Wireless Headphones", category: "Audio", price: "Rs 24,500", image: `${IMG}/solutions/black-wireless-headphones.webp`, alt: "Black over-ear wireless headphones", tone: "#22252c" },
  honey: { id: "honey", name: "Raw Honey", category: "Pantry", price: "Rs 1,400", image: `${IMG}/solutions/honey-jar.webp`, alt: "Jar of golden honey", tone: "#d4901d" },
  oil: { id: "oil", name: "Olive Oil", category: "Pantry", price: "Rs 2,600", image: `${IMG}/solutions/olive-oil-cruet.webp`, alt: "Glass cruet of olive oil with olives", tone: "#8a8a2a" },
  chocolate: { id: "chocolate", name: "Dark Chocolate", category: "Pantry", price: "Rs 950", image: `${IMG}/solutions/dark-chocolate-bar.webp`, alt: "Broken dark chocolate bar", tone: "#5a3520" },
  coffee: { id: "coffee", name: "Single-Origin Coffee", category: "Drinks", price: "Rs 2,200", image: `${IMG}/solutions/coffee-paper-bag.webp`, alt: "Kraft paper coffee bag", tone: "#b48a5a" },
  matcha: { id: "matcha", name: "Matcha Latte", category: "Drinks", price: "Rs 1,900", image: `${IMG}/solutions/matcha-latte-tins.webp`, alt: "Two green matcha latte tins", tone: "#6f9a3c" },
  spices: { id: "spices", name: "Spice Set", category: "Pantry", price: "Rs 3,100", image: `${IMG}/solutions/spice-tins.webp`, alt: "Open tins of ground spices seen from above", tone: "#8a5a32" },
  armchair: { id: "armchair", name: "Lounge Armchair", category: "Furniture", price: "Rs 48,000", image: `${IMG}/solutions/blue-armchair-yellow-lamp.webp`, alt: "Pale blue armchair and a side table in a bright room", tone: "#9db8d6" },
  plant: { id: "plant", name: "Pilea in Ceramic Pot", category: "Plants", price: "Rs 2,400", image: `${IMG}/solutions/potted-plant-white-pot.webp`, alt: "Pilea plant in a white ceramic pot", tone: "#4f7a3a" },
  wingchair: { id: "wingchair", name: "Mustard Wing Chair", category: "Furniture", price: "Rs 56,000", image: `${IMG}/solutions/yellow-armchair-pillow.webp`, alt: "Mustard-yellow wing chair with a patterned cushion", tone: "#c99a1e" },
  smartwatch: { id: "smartwatch", name: "Fitness Smartwatch", category: "Wearables", price: "Rs 21,900", image: `${IMG}/checkout/smartwatch-black-face.webp`, alt: "Smartwatch with a white strap showing the time", tone: "#d9d9d9" },
  earbuds: { id: "earbuds", name: "Wireless Earbuds", category: "Audio", price: "Rs 8,900", image: `${IMG}/checkout/black-wireless-earbuds.webp`, alt: "Black wireless earbuds beside their charging case", tone: "#2a2a2a" },
  coffeeBag: { id: "coffee-bag", name: "House Blend Coffee", category: "Drinks", price: "Rs 2,100", image: `${IMG}/cta/coffee-bag-on-table.webp`, alt: "Illustrated coffee bag on a wooden table", tone: "#a77b4f" },
  aloe: { id: "aloe", name: "Aloe in White Pot", category: "Plants", price: "Rs 1,800", image: `${IMG}/cta/aloe-vera-white-pot.webp`, alt: "Aloe plant in a white pot", tone: "#6a8f5a" },
  pinkBag: { id: "pink-bag", name: "Quilted Mini Bag", category: "Bags", price: "Rs 8,600", image: `${IMG}/cta/pink-handbag.webp`, alt: "Dusty-pink quilted handbag on a marble counter", tone: "#d68f85" },
} satisfies Record<string, DemoProduct>;

/** Homeware products: the store admin and product page demos. */
export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "vase", name: "Terracotta Vase", category: "Ceramics", price: "Rs 4,800", image: `${P}/terracotta-vase.webp`, alt: "Ribbed terracotta-orange ceramic vase on a light table", tone: "#c8643c", badge: "New" },
  { id: "mug", name: "Glazed Stoneware Mug", category: "Ceramics", price: "Rs 1,650", image: `${P}/glazed-stoneware-mug.webp`, alt: "Handmade stoneware mug with a blue and green glaze in sunlight", tone: "#3f6fa3" },
  { id: "lamp", name: "Ceramic Table Lamp", category: "Lighting", price: "Rs 9,500", image: `${P}/ceramic-table-lamp.webp`, alt: "White ceramic table lamp with a fabric shade on a wooden table", tone: "#d9c7a8" },
  { id: "cushion", name: "Linen Cushion", category: "Textiles", price: "Rs 2,900", image: `${P}/linen-cushion.webp`, alt: "White and rust linen cushions stacked on a wooden stool", tone: "#b9a184" },
  { id: "candle", name: "Soy Candle Jar", category: "Candles", price: "Rs 1,950", image: `${P}/soy-candle-jar.webp`, alt: "Lit candle in an amber glass jar", tone: "#2f3b55", badge: "Bestseller" },
  { id: "bowl", name: "Speckled Serving Bowl", category: "Ceramics", price: "Rs 3,200", image: `${P}/speckled-serving-bowls.webp`, alt: "Stack of speckled white stoneware bowls", tone: "#7f9270" },
];


/** Product photo filling its box (size it with `className`). */
export function ProductArt({
  product,
  className = "",
  title,
  sizes = "(max-width: 640px) 45vw, 240px",
  detail = false,
  eager = false,
}: {
  product: DemoProduct;
  className?: string;
  /** Overrides the product's default alt text. */
  title?: string;
  /** Kept for call-site compatibility with the earlier SVG version. */
  uid?: string;
  sizes?: string;
  /** Show a close-up crop, like a detail shot in a product gallery. */
  detail?: boolean;
  /** Load immediately (above-the-fold uses). */
  eager?: boolean;
}) {
  return (
    <span className={`relative block overflow-hidden bg-[#f1ece4] ${className}`}>
      <Image
        src={product.image}
        alt={title ?? product.alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className={`object-cover ${detail ? "scale-[1.7] object-[50%_60%]" : ""}`}
      />
    </span>
  );
}
