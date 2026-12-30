// ==========================================
//  ADMIN: edit this file for daily changes
// ==========================================

const SHOP = {
  name: "Iron Fuel Box",
  whatsapp: "918088759352",
  upiId: "adithyashe77y@okaxis"
};

const MAX_QTY = 5;   // max quantity per item
const COD_FEE = 20;  // cash on delivery fee in ₹

// percent: discount %
// minOrder: coupon works only when subtotal is MORE than this amount
// To ADD a coupon:    IFR3: { percent: 3, minOrder: 800 },
// To REMOVE a coupon: delete its line
const COUPONS = {
  IRON5: { percent: 5, minOrder: 0 },
  IFR2:  { percent: 2, minOrder: 500 }
};

// mrp: original price in ₹
// price: offer price in ₹ (discount % is calculated automatically)
// stock: units available. 0 = sold out
// image: file in the site folder, e.g. "c04.png" ("" for no image)
// To ADD a product: copy one block, give it a NEW id
// To REMOVE a product: delete its whole block
const PRODUCTS = [
  { id: 1, name: "WELLCORE CREATINE WATERMELON WAVE (122G)", category: "Creatine", image: "c01.png", mrp: 699, price: 529, stock: 80,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Watermelon Wave flavour", "122g pack (33 servings)"] },
  { id: 2, name: "WELLCORE CREATINE KIWI KICK (122G)", category: "Creatine", image: "c02.png", mrp: 699, price: 519, stock: 20,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Kiwi Kick flavour", "122g pack (33 servings)"] },
  { id: 3, name: "WELLCORE CREATINE FRUIT FUSION (122G)", category: "Creatine", image: "c03.png", mrp: 699, price: 518, stock: 20,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Fruit Fusion flavour", "122g pack (33 servings)"] },
  { id: 4, name: "NUTS'MOR PROTEIN OATS (YOGURT BERRY)", category: "OATS", image: "o01.png", mrp: 699, price: 549, stock: 20,
    desc: "100% whole-grain rolled oats with 23g whey protein for a tasty, high-fibre breakfast.",
    highlights: ["23g protein per serving (goodness of whey)", "Yogurt Berry flavour, rich in fibre", "No artificial sweeteners or preservatives"] },
  { id: 5, name: "NUTS'MOR PROTEIN OATS (PIÑA COLADA)", category: "OATS", image: "o02.png", mrp: 699, price: 547, stock: 35,
    desc: "100% whole-grain rolled oats with 23g whey protein for a tasty, high-fibre breakfast.",
    highlights: ["23g protein per serving (goodness of whey)", "Piña Colada flavour, rich in fibre", "No artificial sweeteners or preservatives"] }
];

// image: file in the site folder, 1200 x 500 px
// To REMOVE an ad: delete its line
const ADS = [
  { image: "ad1.png", alt: "Opening offer", link: "#shop" },
  { image: "ad2.png", alt: "Free UPI payment", link: "#shop" },
];
const AD_INTERVAL = 3000; // milliseconds between ads
