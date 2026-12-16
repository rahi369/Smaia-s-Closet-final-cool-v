export interface CatalogItem {
  id: number;
  slug: string;
  name: string;
  nameBn?: string;
  department: 'Women' | 'Men';
  collection: 'New Arrivals' | 'Best Sellers' | 'Signature';
  categoryLabel: string;
  price: number;
  salePrice?: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stockStatus: string;
  fabric: string;
  description: string;
  image: string;
  imageAlt: string;
}

export const EDITORIAL_MEDIA = {
  hero: '/assets/products/crimson-embroidered-kurti.jpg',
  women: '/assets/products/floral-three-piece-pink.jpg',
  men: '/assets/products/colorblock-pique-polo.jpg',
  story: '/assets/products/ivory-embroidered-kurti.jpg',
  promo: '/assets/products/striped-black-polo.jpg',
};

export const INITIAL_PRODUCTS: CatalogItem[] = [
  {
    id: 201,
    slug: 'crimson-embroidered-kurti-palazzo-set',
    name: 'Crimson Embroidered Kurti & Palazzo Set',
    nameBn: 'লাল সাদা সুতার এমব্রয়ডারি কুর্তি ও প্লাজো সেট',
    department: 'Women',
    collection: 'Best Sellers',
    categoryLabel: 'Womenswear · Kurti Two-Piece',
    price: 550,
    sizes: ['36', '38', '40', '42', '44'],
    colors: [
      { name: 'Crimson Red / White', hex: '#B91C3C' },
      { name: 'Ivory / Maroon', hex: '#F4F1EA' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Soft Breathable Cotton with White Floral Embroidery',
    description:
      'A-line pleated crimson cotton kurti detailed with delicate white floral embroidery on the neckline and sleeves, paired with wide-leg white cotton palazzo trousers.',
    image: '/assets/products/crimson-embroidered-kurti.jpg',
    imageAlt: 'Crimson embroidered kurti and white palazzo set',
  },
  {
    id: 202,
    slug: 'ivory-maroon-embroidered-kurti-salwar',
    name: 'Ivory Maroon-Embroidered Kurti & Salwar',
    nameBn: 'আইভরি ও মেরুন এমব্রয়ডারি কুর্তি ও সালোয়ার সেট',
    department: 'Women',
    collection: 'New Arrivals',
    categoryLabel: 'Womenswear · Kurti Two-Piece',
    price: 550,
    sizes: ['36', '38', '40', '42', '44'],
    colors: [
      { name: 'Ivory Cream / Maroon', hex: '#F3EFE6' },
      { name: 'Crimson Red / White', hex: '#B91C3C' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Fine Combed Cotton with Maroon Threadwork',
    description:
      'Ivory flared cotton kurti finished with intricate maroon floral sleeve & bodice embroidery, complete with a matching elasticated cream cotton salwar.',
    image: '/assets/products/ivory-embroidered-kurti.jpg',
    imageAlt: 'Ivory kurti with maroon embroidery and matching salwar',
  },
  {
    id: 203,
    slug: 'black-white-striped-cotton-polo',
    name: 'Black & White Striped Cotton Polo',
    nameBn: 'কালো ও সাদা স্ট্রাইপ প্রিমিয়াম কটন পোলো',
    department: 'Men',
    collection: 'Best Sellers',
    categoryLabel: 'Menswear · Special Offer Polo',
    price: 499,
    salePrice: 350,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian Black / White Stripe', hex: '#141414' },
    ],
    stockStatus: 'Special Offer — Limited Stock',
    fabric: 'Premium Cotton Fabric · Comfortable Fit',
    description:
      "SAMIA'S CLOSET special offer short-sleeve black and crisp white striped polo shirt crafted for everyday comfort and long-lasting wear.",
    image: '/assets/products/striped-black-polo.jpg',
    imageAlt: 'Black and white striped cotton polo shirt on wooden hanger',
  },
  {
    id: 204,
    slug: 'mustard-floral-three-piece-suit',
    name: 'Mustard Floral Block-Print Three-Piece',
    nameBn: 'সরিষা হলুদ ফ্লোরাল প্রিন্ট থ্রি-পিস',
    department: 'Women',
    collection: 'Signature',
    categoryLabel: 'Womenswear · Unstitched Three-Piece',
    price: 650,
    sizes: ['Free Size (Unstitched)'],
    colors: [
      { name: 'Mustard Gold / Floral', hex: '#C69214' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '100% Soft Cotton (Kameez, Orna & Solid Salwar)',
    description:
      'Rich mustard yellow unstitched cotton three-piece featuring vibrant heritage floral prints on kameez and dupatta with matching solid mustard salwar fabric.',
    image: '/assets/products/floral-three-piece-mustard.jpg',
    imageAlt: 'Mustard yellow floral cotton three-piece suit',
  },
  {
    id: 205,
    slug: 'colorblock-pique-polo-shirt',
    name: 'Colorblock Piqué Polo Shirt',
    nameBn: 'কালারব্লক পিকে কটন পোলো শার্ট',
    department: 'Men',
    collection: 'Best Sellers',
    categoryLabel: 'Menswear · Polos',
    price: 650,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Charcoal / White / Red Trim', hex: '#1E1E1E' },
      { name: 'Maroon / White / Navy', hex: '#6E1D2A' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Breathable Cotton Piqué Knit',
    description:
      'Structured colorblock cotton piqué polo featuring contrast center chest band, red-tipped collar & sleeve cuffs, and subtle chest crest embroidery.',
    image: '/assets/products/colorblock-pique-polo.jpg',
    imageAlt: 'Men wearing black and white colorblock piqué polo shirt',
  },
  {
    id: 206,
    slug: 'born-again-1988-raglan-tee',
    name: 'BORN AGAIN 1988 Raglan Jersey Tee',
    nameBn: 'বর্ন এগেইন ১৯৮৮ র‍্যাগল্যান ড্রপ-শোল্ডার টি-শার্ট',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Graphic Streetwear',
    price: 450,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Slate Steel Blue', hex: '#5C7088' },
      { name: 'Jet Black', hex: '#171717' },
      { name: 'Sky Blue', hex: '#43ACE0' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Heavyweight Cotton Sports Jersey',
    description:
      'Relaxed drop-shoulder raglan tee featuring contrast shoulder panels, bold varsity puff chest typography, and woven hem badge.',
    image: '/assets/products/born-again-raglan-tee.jpg',
    imageAlt: 'Slate blue 1988 Born Again raglan jersey t-shirt',
  },
  {
    id: 207,
    slug: 'fuchsia-sky-floral-three-piece',
    name: 'Fuchsia Pink & Sky Floral Three-Piece',
    nameBn: 'ম্যাজেন্টা গোলাপি ও আকাশী ফ্লোরাল থ্রি-পিস',
    department: 'Women',
    collection: 'New Arrivals',
    categoryLabel: 'Womenswear · Unstitched Three-Piece',
    price: 550,
    sizes: ['Free Size (Unstitched)'],
    colors: [
      { name: 'Fuchsia Pink / Sky Blue', hex: '#D81B60' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Breathable Printed Lawn Cotton',
    description:
      'Bright magenta pink and ivory unstitched cotton three-piece framed with sky-blue botanical motifs, matching printed cotton dupatta, and solid magenta trouser fabric.',
    image: '/assets/products/floral-three-piece-pink.jpg',
    imageAlt: 'Fuchsia pink and sky blue floral unstitched three-piece',
  },
  {
    id: 208,
    slug: 'maroon-paisley-cotton-three-piece',
    name: 'Maroon Paisley Geometric Three-Piece',
    nameBn: 'মেরুন পেইজলি ও জ্যামিতিক প্রিন্ট থ্রি-পিস',
    department: 'Women',
    collection: 'Signature',
    categoryLabel: 'Womenswear · Unstitched Three-Piece',
    price: 550,
    sizes: ['Free Size (Unstitched)'],
    colors: [
      { name: 'Deep Maroon / Cream', hex: '#7A1C32' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '100% Pure Cotton Lawn',
    description:
      'Deep maroon unstitched three-piece set decorated with intricate cream geometric medallion work, full printed cotton orna, and solid maroon salwar cloth.',
    image: '/assets/products/floral-three-piece-maroon.jpg',
    imageAlt: 'Maroon paisley geometric cotton three-piece suit',
  },
  {
    id: 209,
    slug: 'ribbed-zip-collar-knit-polo',
    name: 'Black & Ice-Blue Ribbed Zip-Collar Polo',
    nameBn: 'ব্ল্যাক ও আইস-ব্লু রিবড জিপ-কলার পোলো',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Knit Polos',
    price: 750,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian / Ice Blue', hex: '#151518' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Textured Ribbed Cotton Knit',
    description:
      'Modern textured black ribbed knit polo shirt accented with ice-blue contrast collar, silver half-zipper placket, and striped sleeve cuffs.',
    image: '/assets/products/ribbed-zip-knit-polo.jpg',
    imageAlt: 'Black and ice-blue ribbed zip-collar knit polo shirt',
  },
  {
    id: 210,
    slug: 'crimson-marble-fluid-full-sleeve-shirt',
    name: 'Crimson Marble Fluid Full-Sleeve Shirt',
    nameBn: 'ক্রিমসন মার্বেল অ্যাবস্ট্র্যাক্ট ফুল-স্লিভ শার্ট',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Casual Shirts',
    price: 750,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Crimson / Pearl Swirl', hex: '#C1155B' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Soft Cotton-Viscose Satin Finish',
    description:
      'Statement long-sleeve casual shirt patterned in crimson, pearl white, and charcoal liquid marble swirls with tailored collar and buttoned cuffs.',
    image: '/assets/products/crimson-marble-shirt.jpg',
    imageAlt: 'Crimson and pearl white marble print long-sleeve casual shirt',
  },
  {
    id: 211,
    slug: 'ocean-blue-marble-full-sleeve-shirt',
    name: 'Ocean Blue Marble Full-Sleeve Shirt',
    nameBn: 'ওশান ব্লু মার্বেল প্রিন্ট ফুল-স্লিভ শার্ট',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Casual Shirts',
    price: 750,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Turquoise Ocean / White', hex: '#0284C7' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Soft Cotton-Viscose Satin Finish',
    description:
      'Vibrant turquoise, cobalt blue, and alabaster fluid marble long-sleeve button-down casual shirt designed for crisp evening and weekend styling.',
    image: '/assets/products/ocean-marble-shirt.jpg',
    imageAlt: 'Ocean blue and white fluid marble print long-sleeve shirt',
  },
  {
    id: 212,
    slug: 'coral-white-striped-collar-polo',
    name: 'Coral & White Striped Collar Polo',
    nameBn: 'কোরাল রেড ও হোয়াইট স্ট্রাইপ কলার পোলো',
    department: 'Men',
    collection: 'Signature',
    categoryLabel: 'Menswear · Polos',
    price: 750,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Coral Red / White', hex: '#EF4444' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Combed Cotton Piqué Knit',
    description:
      'Clean horizontal coral-red and white striped cotton polo shirt finished with a crisp solid white structured collar and ribbed cuffs.',
    image: '/assets/products/coral-striped-polo.jpg',
    imageAlt: 'Coral red and white striped cotton polo with white collar',
  },
  {
    id: 213,
    slug: 'flamingo-pink-button-down-oxford-shirt',
    name: 'Flamingo Pink Classic Oxford Shirt',
    nameBn: 'ফ্ল্যামিঙ্গো পিংক ক্লাসিক অক্সফোর্ড ফুল-স্লিভ শার্ট',
    department: 'Men',
    collection: 'Signature',
    categoryLabel: 'Menswear · Formal & Smart Shirts',
    price: 780,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Flamingo Pink', hex: '#F472B6' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '100% Woven Cotton Oxford',
    description:
      'Tailored button-down long-sleeve Oxford shirt in crisp flamingo pink cotton, cut for smart casual and formal occasions.',
    image: '/assets/products/classic-oxford-shirt.jpg',
    imageAlt: 'Flamingo pink classic long-sleeve button-down Oxford shirt',
  },
  {
    id: 214,
    slug: 'stone-grey-pinstripe-oxford-shirt',
    name: 'Stone Grey Pinstripe Oxford Shirt',
    nameBn: 'স্টোন গ্রে পিনস্ট্রাইপ অক্সফোর্ড ফুল-স্লিভ শার্ট',
    department: 'Men',
    collection: 'Signature',
    categoryLabel: 'Menswear · Formal & Smart Shirts',
    price: 780,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Stone Grey / White Stripe', hex: '#9CA3AF' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '100% Woven Cotton Oxford',
    description:
      'Clean vertical stone-grey and white pinstripe long-sleeve Oxford shirt with button-down collar and structured double-button cuffs.',
    image: '/assets/products/grey-pinstripe-shirt.jpg',
    imageAlt: 'Stone grey vertical pinstripe button-down Oxford shirt',
  },
  {
    id: 215,
    slug: 'slate-navy-mint-floral-three-piece',
    name: 'Slate Navy & Mint Floral Three-Piece',
    nameBn: 'স্লেট নেভি ও মিন্ট ফ্লোরাল থ্রি-পিস',
    department: 'Women',
    collection: 'Signature',
    categoryLabel: 'Womenswear · Unstitched Three-Piece',
    price: 550,
    sizes: ['Free Size (Unstitched)'],
    colors: [
      { name: 'Slate Indigo / Mint', hex: '#3B526B' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '100% Soft Printed Cotton',
    description:
      'Elegant slate indigo cotton three-piece highlighted with mint-teal and cream botanical medallions, matching cotton dupatta, and solid navy trouser.',
    image: '/assets/products/slate-mint-three-piece.jpg',
    imageAlt: 'Slate indigo and mint floral unstitched three-piece suit',
  },
  {
    id: 216,
    slug: '46-motorsport-racing-raglan-tee',
    name: '46 Motorsport Racing Raglan Tee',
    nameBn: '৪৬ মোটরস্পোর্ট রেসিং র‍্যাগল্যান টি-শার্ট',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Graphic Streetwear',
    price: 450,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Optic White / Black', hex: '#F3F4F6' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: 'Combed Cotton Sports Jersey',
    description:
      'Optic white body with contrast black raglan sleeves and crisp Motorsport 46 chest graphic for effortless athletic streetwear.',
    image: '/assets/products/motorsport-raglan-tee.jpg',
    imageAlt: 'White and black raglan Motorsport 46 t-shirt',
  },
  {
    id: 217,
    slug: 'dusty-rose-oversized-washed-tee',
    name: 'Dusty Rose Oversized Washed Tee',
    nameBn: 'ডাস্টি রোজ ওভারসাইজড ওয়াশড ড্রপ-শোল্ডার টি-শার্ট',
    department: 'Men',
    collection: 'Best Sellers',
    categoryLabel: 'Menswear · Oversized Tees',
    price: 480,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Dusty Terracotta Rose', hex: '#B8726E' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '240gsm Acid-Washed Heavy Cotton',
    description:
      'Drop-shoulder relaxed dusty rose t-shirt with vintage-wash finish and crisp chest artwork, engineered for breathable warm-weather wear.',
    image: '/assets/products/dusty-rose-oversized-tee.jpg',
    imageAlt: 'Dusty rose washed oversized cotton t-shirt',
  },
  {
    id: 218,
    slug: 'unlimited-black-fleece-hoodie',
    name: 'UNlimiTED Heavy Fleece Pullover Hoodie',
    nameBn: 'আনলিমিটেড হেভি ফ্লিস পুলওভার হুডি',
    department: 'Men',
    collection: 'New Arrivals',
    categoryLabel: 'Menswear · Winter & Hoodies',
    price: 950,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Jet Black', hex: '#111111' },
    ],
    stockStatus: 'In stock — ready for dispatch',
    fabric: '360gsm Brushed Cotton Fleece',
    description:
      'Jet black winter pullover hoodie with bold front and back typographic prints, double-lined hood, and ribbed cuffs.',
    image: '/assets/products/black-streetwear-hoodie.jpg',
    imageAlt: 'Black pullover fleece streetwear hoodie',
  },
];

// Backward-compatible alias for components referencing DEMO_CATALOG
export const DEMO_CATALOG = INITIAL_PRODUCTS;

export const PLUGIN_INTEGRATIONS = [
  {
    capability: 'Core E-Commerce, Variable Products, Cart, Checkout & Account',
    integration: 'WooCommerce 8.0+ (HPOS Compatible)',
    status: 'Native Templates Included',
    details: 'archive-product.php, content-product.php, single-product.php, variable.php, cart.php, mini-cart.php, form-checkout.php, my-account.php, orders.php, view-order.php',
  },
  {
    capability: 'Wishlist & Saved Garments',
    integration: 'YITH WooCommerce Wishlist or TI WooCommerce Wishlist',
    status: 'Hooked in inc/plugin-integrations.php',
    details: 'Automatically renders header wishlist link and product card actions when plugin is active; hides cleanly if absent.',
  },
  {
    capability: 'Attribute Filtering & Layered Nav',
    integration: 'Filter Everything / WooCommerce Product Filters',
    status: 'Dedicated Sidebar (sc-shop-filters)',
    details: 'Registered widget zone in inc/setup.php and rendered alongside archive-product.php grid.',
  },
  {
    capability: 'Customer Product Click & Order Analytics',
    integration: 'SAMIA\'S CLOSET Core Plugin (wp_sc_product_clicks + REST API)',
    status: 'Built-in Real Tracking',
    details: 'Tracks customer product clicks, quick views, and add-to-cart actions directly into wp_sc_product_clicks for the Owner Admin Panel.',
  },
  {
    capability: 'Rewards, Loyalty Points, Weekly Offers & Vouchers',
    integration: 'WooCommerce Points & Rewards / WPLoyalty',
    status: 'Abstract Architecture in inc/rewards-architecture.php',
    details: 'Provides samias_closet_customer_rewards_summary, samias_closet_active_campaign_offer, and My Account endpoint registration without fake balances.',
  },
  {
    capability: 'SEO & Breadcrumbs',
    integration: 'Yoast SEO / Rank Math / WooCommerce Breadcrumbs',
    status: 'Auto-detected via samias_closet_render_breadcrumbs()',
    details: 'Single H1 per page, semantic landmarks, lazy loading below fold, fetchpriority="high" on hero.',
  },
];
