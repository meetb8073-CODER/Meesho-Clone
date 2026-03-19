import { db, usersTable, categoriesTable, productsTable, reviewsTable } from "@workspace/db";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "meesho_salt_2024").digest("hex");
}

const sareeImages = [
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
  "https://images.unsplash.com/photo-1594938298603-c8148c4b45b8?w=600",
  "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600",
  "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600",
  "https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600",
];

const kurtiImages = [
  "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600",
  "https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=600",
  "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?w=600",
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600",
];

const lehengaImages = [
  "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600",
  "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600",
  "https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600",
];

const jewelryImages = [
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600",
  "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600",
];

const westernImages = [
  "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600",
  "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600",
  "https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=600",
  "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600",
];

const kidsImages = [
  "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=600",
  "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=600",
  "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600",
];

const homeImages = [
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600",
  "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600",
  "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=600",
];

const electronicsImages = [
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
  "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600",
  "https://images.unsplash.com/photo-1606229365485-93a3b8ee0385?w=600",
  "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600",
  "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600",
];

const beautyImages = [
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600",
  "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600",
  "https://images.unsplash.com/photo-1607748851687-ba9a10438621?w=600",
  "https://images.unsplash.com/photo-1631730486784-74757ea5c76d?w=600",
];

const mensImages = [
  "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=600",
  "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600",
  "https://images.unsplash.com/photo-1594938298603-c8148c4b45b8?w=600",
  "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany<T>(arr: T[], n: number): T[] {
  const result: T[] = [];
  for (let i = 0; i < n; i++) result.push(pick(arr));
  return result;
}

function slugify(name: string, id: number): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + id;
}

async function seed() {
  console.log("Seeding database...");

  const [admin] = await db.insert(usersTable).values({
    name: "Admin User",
    email: "admin@meesho.com",
    phone: "9876543210",
    passwordHash: hashPassword("admin123"),
    role: "admin",
    isActive: true,
  }).onConflictDoNothing().returning();

  const [seller1] = await db.insert(usersTable).values({
    name: "Priya Fashions",
    email: "seller1@meesho.com",
    phone: "9876543211",
    passwordHash: hashPassword("seller123"),
    role: "seller",
    isActive: true,
  }).onConflictDoNothing().returning();

  const [seller2] = await db.insert(usersTable).values({
    name: "Ravi Textiles",
    email: "seller2@meesho.com",
    phone: "9876543212",
    passwordHash: hashPassword("seller123"),
    role: "seller",
    isActive: true,
  }).onConflictDoNothing().returning();

  const [seller3] = await db.insert(usersTable).values({
    name: "Shree Collections",
    email: "seller3@meesho.com",
    phone: "9876543214",
    passwordHash: hashPassword("seller123"),
    role: "seller",
    isActive: true,
  }).onConflictDoNothing().returning();

  const [seller4] = await db.insert(usersTable).values({
    name: "Glamour Hub",
    email: "seller4@meesho.com",
    phone: "9876543215",
    passwordHash: hashPassword("seller123"),
    role: "seller",
    isActive: true,
  }).onConflictDoNothing().returning();

  const [buyer] = await db.insert(usersTable).values({
    name: "Anjali Kumar",
    email: "buyer@meesho.com",
    phone: "9876543213",
    passwordHash: hashPassword("buyer123"),
    role: "buyer",
    isActive: true,
  }).onConflictDoNothing().returning();

  console.log("Users seeded");

  const cats = await db.insert(categoriesTable).values([
    { name: "Sarees", slug: "sarees", description: "Beautiful sarees from across India", imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400" },
    { name: "Kurtis & Suits", slug: "kurtis-suits", description: "Trendy kurtis and salwar suits", imageUrl: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400" },
    { name: "Lehengas", slug: "lehengas", description: "Festive and bridal lehengas", imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400" },
    { name: "Jewelry", slug: "jewelry", description: "Imitation and fashion jewelry", imageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400" },
    { name: "Western Wear", slug: "western-wear", description: "Tops, dresses and denims", imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400" },
    { name: "Kids Clothing", slug: "kids-clothing", description: "Cute and comfortable kids wear", imageUrl: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400" },
    { name: "Home & Kitchen", slug: "home-kitchen", description: "Home decor and kitchen essentials", imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400" },
    { name: "Electronics", slug: "electronics", description: "Gadgets and accessories", imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400" },
    { name: "Beauty & Health", slug: "beauty-health", description: "Skincare, makeup and wellness", imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400" },
    { name: "Men's Clothing", slug: "mens-clothing", description: "Shirts, trousers and ethnic wear", imageUrl: "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=400" },
  ]).onConflictDoNothing().returning();

  console.log("Categories seeded");

  if (cats.length === 0) {
    console.log("Categories already exist, fetching...");
  }

  // Fetch existing categories
  const { categoriesTable: catT } = await import("@workspace/db");
  const allCats = await db.select().from(catT).orderBy(catT.id);
  
  const catBySlug: Record<string, number> = {};
  allCats.forEach(c => { catBySlug[c.slug] = c.id; });

  const sareesCatId = catBySlug["sarees"] ?? allCats[0]?.id ?? 1;
  const kurtisCatId = catBySlug["kurtis-suits"] ?? allCats[1]?.id ?? 2;
  const lehengaCatId = catBySlug["lehengas"] ?? allCats[2]?.id ?? 3;
  const jewelryCatId = catBySlug["jewelry"] ?? allCats[3]?.id ?? 4;
  const westernCatId = catBySlug["western-wear"] ?? allCats[4]?.id ?? 5;
  const kidsCatId = catBySlug["kids-clothing"] ?? allCats[5]?.id ?? 6;
  const homeCatId = catBySlug["home-kitchen"] ?? allCats[6]?.id ?? 7;
  const electronicsCatId = catBySlug["electronics"] ?? allCats[7]?.id ?? 8;
  const beautyCatId = catBySlug["beauty-health"] ?? allCats[8]?.id ?? 9;
  const mensCatId = catBySlug["mens-clothing"] ?? allCats[9]?.id ?? 10;

  // Get sellers
  const allUsers = await db.select().from(usersTable);
  const sellers = allUsers.filter(u => u.role === "seller" || u.role === "admin");
  const sellerIds = sellers.map(s => s.id);
  if (sellerIds.length === 0) sellerIds.push(1);

  const productData: any[] = [];
  let idx = 1000;

  // ===== SAREES (25 products) =====
  const sareeProducts = [
    { name: "Kanjivaram Silk Saree - Red Gold", price: 2499, original: 4999, featured: true, tags: ["silk", "wedding", "kanjivaram"] },
    { name: "Pure Banarasi Silk Saree - Purple", price: 3499, original: 6999, featured: true, tags: ["silk", "banarasi", "wedding"] },
    { name: "Chanderi Silk Saree - Mint Green", price: 1299, original: 2499, featured: false, tags: ["chanderi", "summer", "silk"] },
    { name: "Georgette Saree - Navy Blue Printed", price: 649, original: 1299, featured: false, tags: ["georgette", "printed", "casual"] },
    { name: "Cotton Handloom Saree - Yellow Checks", price: 799, original: 1499, featured: false, tags: ["cotton", "handloom", "daily"] },
    { name: "Chiffon Saree - Peach Floral", price: 549, original: 999, featured: false, tags: ["chiffon", "floral", "light"] },
    { name: "Patola Silk Saree - Double Ikat", price: 4999, original: 8999, featured: true, tags: ["patola", "silk", "premium"] },
    { name: "Mysore Silk Saree - Royal Blue", price: 1899, original: 3499, featured: false, tags: ["mysore", "silk", "blue"] },
    { name: "Tant Cotton Saree - White Red Border", price: 499, original: 899, featured: false, tags: ["tant", "cotton", "bengali"] },
    { name: "Kalamkari Silk Saree - Temple Print", price: 1599, original: 2999, featured: false, tags: ["kalamkari", "silk", "temple"] },
    { name: "Organza Saree - Pastel Pink", price: 1199, original: 2199, featured: false, tags: ["organza", "pastel", "party"] },
    { name: "Pochampally Ikat Saree - Geometric", price: 1099, original: 1999, featured: false, tags: ["pochampally", "ikat", "geometric"] },
    { name: "Printed Satin Saree - Floral Multicolor", price: 449, original: 799, featured: false, tags: ["satin", "printed", "casual"] },
    { name: "Raw Silk Saree - Bottle Green", price: 1799, original: 3299, featured: true, tags: ["raw silk", "green", "party"] },
    { name: "Linen Saree - Beige Stripes", price: 699, original: 1199, featured: false, tags: ["linen", "beige", "summer"] },
    { name: "Crepe Saree - Dark Maroon Embroidered", price: 999, original: 1799, featured: false, tags: ["crepe", "embroidered", "party"] },
    { name: "Tussar Silk Saree - Earth Tone", price: 2199, original: 3999, featured: false, tags: ["tussar", "silk", "natural"] },
    { name: "Kerala Kasavu Saree - White Gold", price: 1499, original: 2799, featured: true, tags: ["kasavu", "kerala", "traditional"] },
    { name: "Art Silk Saree - Pink Zari Work", price: 599, original: 1099, featured: false, tags: ["art silk", "zari", "festive"] },
    { name: "Phulia Cotton Saree - Blue Motif", price: 599, original: 999, featured: false, tags: ["cotton", "phulia", "casual"] },
    { name: "Uppada Silk Saree - Peacock Motif", price: 3299, original: 5999, featured: true, tags: ["uppada", "silk", "peacock"] },
    { name: "Dola Silk Saree - Wine Red", price: 1099, original: 1999, featured: false, tags: ["dola silk", "wine", "party"] },
    { name: "Nauvari Saree - Traditional Maharashtrian", price: 1299, original: 2399, featured: false, tags: ["nauvari", "maharashtrian", "traditional"] },
    { name: "Phulkari Saree - Embroidered Punjab Style", price: 899, original: 1599, featured: false, tags: ["phulkari", "punjab", "embroidered"] },
    { name: "Cotton Silk Saree - Lavender Zari", price: 749, original: 1399, featured: false, tags: ["cotton silk", "lavender", "zari"] },
  ];
  sareeProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - A beautiful saree crafted with premium materials. Perfect for festive and special occasions. Comes with matching blouse piece. Free shipping on orders above ₹499.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 80) + 20,
      categoryId: sareesCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(sareeImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["saree", ...p.tags],
    });
  });

  // ===== KURTIS (20 products) =====
  const kurtiProducts = [
    { name: "Printed Cotton Kurti - Blue Floral", price: 449, original: 899, featured: true },
    { name: "Rayon Kurti - Asymmetric Hem Pink", price: 549, original: 999, featured: false },
    { name: "Silk Blend Kurti - Embroidered Maroon", price: 899, original: 1699, featured: true },
    { name: "Anarkali Kurti - Floor Length Green", price: 799, original: 1499, featured: false },
    { name: "A-Line Kurti - Yellow Bandhani", price: 499, original: 899, featured: false },
    { name: "Salwar Kameez Set - Powder Blue", price: 1199, original: 2199, featured: true },
    { name: "Straight Kurti - Beige Block Print", price: 399, original: 699, featured: false },
    { name: "Palazzo Kurti Set - Orange Ethnic", price: 699, original: 1299, featured: false },
    { name: "Sharara Set - Zari Work Purple", price: 999, original: 1799, featured: false },
    { name: "Cambric Kurti - Lucknowi Chikankari", price: 649, original: 1199, featured: true },
    { name: "Georgette Kurti - Mirror Work Red", price: 749, original: 1399, featured: false },
    { name: "Cotton Printed Kurti Palazzo Set - Teal", price: 799, original: 1399, featured: false },
    { name: "Chanderi Kurti - Festive Gold", price: 1099, original: 1999, featured: false },
    { name: "Linen Kurti - Indigo Checks", price: 549, original: 999, featured: false },
    { name: "Woolen Kurti - Winter Navy Blue", price: 899, original: 1599, featured: false },
    { name: "Patiala Salwar Set - Hot Pink", price: 649, original: 1199, featured: false },
    { name: "Indo Western Kurti - Jacket Style Lavender", price: 1299, original: 2399, featured: true },
    { name: "Kurta Pant Set - Light Yellow Embroidered", price: 849, original: 1499, featured: false },
    { name: "Organza Kurti - White Floral", price: 799, original: 1399, featured: false },
    { name: "Rayon Kurti Long - Black Geometric Print", price: 499, original: 899, featured: false },
  ];
  kurtiProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Comfortable and stylish kurti/suit for everyday wear. Made with quality fabric. Available in multiple sizes (XS to 3XL). Machine washable.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 150) + 50,
      categoryId: kurtisCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(kurtiImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["kurti", "ethnic", "women"],
    });
  });

  // ===== LEHENGAS (15 products) =====
  const lehengaProducts = [
    { name: "Bridal Lehenga Choli - Pink Embroidered", price: 3999, original: 7999, featured: true },
    { name: "Designer Lehenga - Red Zari Work", price: 2999, original: 5999, featured: true },
    { name: "Party Wear Lehenga - Sky Blue Sequin", price: 1999, original: 3999, featured: false },
    { name: "Chaniya Choli - Navratri Garba Green", price: 999, original: 1999, featured: false },
    { name: "Semi Bridal Lehenga - Coral Pink Mirror", price: 2499, original: 4499, featured: true },
    { name: "Kids Lehenga - Yellow Festive", price: 699, original: 1299, featured: false },
    { name: "Net Lehenga - Purple Embellished", price: 1799, original: 3499, featured: false },
    { name: "Cotton Lehenga - Ethnic Print Multicolor", price: 799, original: 1499, featured: false },
    { name: "Velvet Lehenga - Royal Blue Gold Border", price: 3499, original: 6499, featured: true },
    { name: "Flared Lehenga - Orange Bandhani", price: 1199, original: 2199, featured: false },
    { name: "Crop Top Lehenga - White Gota Patti", price: 1599, original: 2999, featured: false },
    { name: "Lehnga Choli Set - Peach Stonework", price: 2199, original: 3999, featured: false },
    { name: "A-Line Lehenga - Mustard Woven", price: 1099, original: 1999, featured: false },
    { name: "Ready to Wear Lehenga - Teal Embroidered", price: 1399, original: 2599, featured: false },
    { name: "Wedding Lehenga - Heavy Blouse Maroon", price: 4999, original: 8999, featured: true },
  ];
  lehengaProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Stunning lehenga for special occasions. Includes blouse and dupatta. Heavy embroidery and premium fabric. Perfect for weddings and festive celebrations.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 40) + 10,
      categoryId: lehengaCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(lehengaImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["lehenga", "bridal", "festive"],
    });
  });

  // ===== JEWELRY (20 products) =====
  const jewelryProducts = [
    { name: "Kundan Necklace Set - Gold Plated", price: 799, original: 1599, featured: true },
    { name: "Oxidized Silver Jhumka Earrings", price: 299, original: 599, featured: false },
    { name: "Pearl Mala Necklace - White", price: 599, original: 1199, featured: false },
    { name: "Choker Set - Antique Gold Meenakari", price: 699, original: 1399, featured: true },
    { name: "Temple Jewelry Set - South Indian Style", price: 1299, original: 2499, featured: true },
    { name: "Maang Tikka - Bridal Stone Work", price: 449, original: 899, featured: false },
    { name: "Bangles Set - Glass Multicolor 24pc", price: 199, original: 399, featured: false },
    { name: "Payal Anklet - Silver Ghungroo", price: 349, original: 699, featured: false },
    { name: "Nose Ring - Gold Plated Diamond", price: 149, original: 299, featured: false },
    { name: "Layered Necklace - Boho Beads", price: 399, original: 799, featured: false },
    { name: "Polki Earrings - Mirror Work Danglers", price: 549, original: 999, featured: false },
    { name: "Oxidised Necklace - Peacock Design", price: 649, original: 1299, featured: true },
    { name: "Kemp Stone Haaram - Bridal Set", price: 1599, original: 2999, featured: true },
    { name: "Adjustable Ring - Stone Work Gold", price: 199, original: 399, featured: false },
    { name: "Mathapatti Bridal - Full Maang Tikka Set", price: 849, original: 1699, featured: false },
    { name: "Charm Bracelet - Gold Plated Hearts", price: 299, original: 599, featured: false },
    { name: "Chandbali Earrings - Kundan Blue", price: 499, original: 999, featured: false },
    { name: "Multilayer Bracelet Set - Boho Style", price: 249, original: 499, featured: false },
    { name: "Nath Nose Ring - Bridal Kundan Large", price: 749, original: 1499, featured: false },
    { name: "Statement Earrings - Tassel Multicolor", price: 349, original: 649, featured: false },
  ];
  jewelryProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Beautiful fashion jewelry. Hypoallergenic and skin-friendly. Perfect for daily wear and special occasions. Easy to maintain.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 200) + 50,
      categoryId: jewelryCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(jewelryImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["jewelry", "accessories", "fashion"],
    });
  });

  // ===== WESTERN WEAR (20 products) =====
  const westernProducts = [
    { name: "Floral Maxi Dress - Summer Collection", price: 699, original: 1299, featured: true },
    { name: "Denim Shorts - Light Wash Blue", price: 499, original: 999, featured: false },
    { name: "Crop Top - Off Shoulder White", price: 349, original: 699, featured: false },
    { name: "High Waist Jeans - Black Skinny", price: 999, original: 1899, featured: true },
    { name: "Bodycon Dress - Red Party Wear", price: 849, original: 1599, featured: false },
    { name: "Casual T-Shirt Dress - Striped", price: 449, original: 899, featured: false },
    { name: "Blazer - Women Grey Formal", price: 1299, original: 2499, featured: true },
    { name: "Jumpsuit - Floral Wide Leg", price: 999, original: 1799, featured: false },
    { name: "Midi Skirt - Flared Yellow Floral", price: 699, original: 1299, featured: false },
    { name: "Oversized Hoodie - Sage Green", price: 799, original: 1499, featured: false },
    { name: "Linen Trousers - Wide Leg Beige", price: 799, original: 1499, featured: false },
    { name: "Co-ord Set - Crop Top Pants Pink", price: 999, original: 1899, featured: true },
    { name: "Wrap Dress - Animal Print", price: 749, original: 1399, featured: false },
    { name: "Jogger Pants - Tie Dye Purple", price: 599, original: 1099, featured: false },
    { name: "Tank Top 3-Pack - Basic Colors", price: 499, original: 999, featured: false },
    { name: "Puff Sleeve Blouse - Sage Blue", price: 549, original: 1099, featured: false },
    { name: "Mini Skirt - Plaid Check Brown", price: 599, original: 1099, featured: false },
    { name: "Sweatshirt - Graphic Print Navy", price: 699, original: 1299, featured: false },
    { name: "Paperbag Pants - Mustard Yellow", price: 749, original: 1399, featured: false },
    { name: "Shrugs 3-4 Sleeve - Floral Mesh", price: 399, original: 799, featured: false },
  ];
  westernProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Trendy western wear for the modern woman. Comfortable fabric and stylish design. Available in multiple sizes. Perfect for casual and party occasions.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 120) + 30,
      categoryId: westernCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(westernImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["western", "casual", "trendy"],
    });
  });

  // ===== KIDS CLOTHING (15 products) =====
  const kidsProducts = [
    { name: "Boys Cotton T-Shirt Set - 3 Pack", price: 399, original: 699, featured: false },
    { name: "Girls Frock - Princess Pink Tutu", price: 499, original: 999, featured: true },
    { name: "Kids Ethnic Set - Kurta Pyjama Blue", price: 549, original: 999, featured: false },
    { name: "Baby Onesie Pack - Pastel 5 Piece", price: 599, original: 1099, featured: false },
    { name: "School Uniform Set - White Blue", price: 449, original: 799, featured: false },
    { name: "Dungaree - Denim Kids Unisex", price: 549, original: 999, featured: false },
    { name: "Kids Lehenga - Festive Orange", price: 699, original: 1299, featured: true },
    { name: "Cartoon Printed Pyjama Set", price: 299, original: 549, featured: false },
    { name: "Winter Jacket - Kids Puffer Red", price: 799, original: 1499, featured: true },
    { name: "Baby Shoes - First Walker Soft Sole", price: 349, original: 649, featured: false },
    { name: "Girls Skirt Top Set - Floral Lavender", price: 449, original: 849, featured: false },
    { name: "Boys Formal Shirt Pant - Birthday Wear", price: 699, original: 1299, featured: false },
    { name: "Sweatsuit Set - Kids Unisex Grey", price: 499, original: 899, featured: false },
    { name: "Rainbow Dress - Unicorn Print", price: 549, original: 999, featured: false },
    { name: "Kids Ethnic Ghagra - Navratri Special", price: 599, original: 1099, featured: false },
  ];
  kidsProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Adorable and comfortable kids clothing. Made with child-safe soft fabrics. Easy to wash. Available for ages 0-14 years.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 200) + 50,
      categoryId: kidsCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(kidsImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["kids", "children", "clothing"],
    });
  });

  // ===== HOME & KITCHEN (15 products) =====
  const homeProducts = [
    { name: "Decorative Wall Clock - Wooden", price: 599, original: 999, featured: false },
    { name: "Bedsheet Set - Cotton King Size Floral", price: 799, original: 1499, featured: true },
    { name: "Curtain Pair - Blackout Beige", price: 699, original: 1299, featured: false },
    { name: "Kitchen Organizer Set - 6 Piece", price: 499, original: 899, featured: false },
    { name: "Cushion Cover Set - 5 Piece Printed", price: 349, original: 699, featured: false },
    { name: "Storage Baskets - Seagrass 3 Set", price: 799, original: 1499, featured: true },
    { name: "Dinner Set - Melamine 24 Piece", price: 999, original: 1799, featured: false },
    { name: "Fridge Organizer - Stackable Clear", price: 399, original: 799, featured: false },
    { name: "Wall Art - 3D Butterfly Set of 12", price: 299, original: 599, featured: false },
    { name: "Candles Set - Aromatic Soy Wax 6 Pack", price: 449, original: 899, featured: false },
    { name: "Bamboo Cutting Board Set - 3 Piece", price: 549, original: 999, featured: false },
    { name: "Photo Frame Collage - 9 Frames", price: 599, original: 1099, featured: false },
    { name: "Plant Pots - Ceramic Pastel Set of 3", price: 699, original: 1299, featured: true },
    { name: "Table Runner - Cotton Block Print", price: 249, original: 499, featured: false },
    { name: "Bathroom Accessory Set - 5 Piece Rose Gold", price: 799, original: 1499, featured: false },
  ];
  homeProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Quality home decor and kitchen product. Durable and stylish. Easy to use and maintain. Perfect for gifting and home improvement.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 100) + 20,
      categoryId: homeCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(homeImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["home", "decor", "kitchen"],
    });
  });

  // ===== ELECTRONICS (20 products) =====
  const electronicsProducts = [
    { name: "Wireless Bluetooth Earbuds - 24hr Battery", price: 1299, original: 2499, featured: true },
    { name: "Smart Watch - Fitness Tracker Black", price: 1999, original: 3999, featured: true },
    { name: "Portable Bluetooth Speaker - Mini", price: 899, original: 1799, featured: false },
    { name: "USB-C Fast Charger - 65W GaN", price: 699, original: 1399, featured: false },
    { name: "Phone Stand Holder - Adjustable Desktop", price: 249, original: 499, featured: false },
    { name: "Selfie Ring Light - 10 inch LED", price: 799, original: 1599, featured: true },
    { name: "Laptop Sleeve - 15.6 inch Neoprene", price: 549, original: 999, featured: false },
    { name: "Wireless Mouse - Silent Click Ergonomic", price: 599, original: 1199, featured: false },
    { name: "Power Bank - 20000mAh Fast Charge", price: 1499, original: 2999, featured: true },
    { name: "Screen Protector - Tempered Glass 2 Pack", price: 149, original: 299, featured: false },
    { name: "Cable Organizer - Magnetic 10 Pack", price: 199, original: 399, featured: false },
    { name: "Webcam - 1080p HD with Mic", price: 1799, original: 3499, featured: false },
    { name: "Keyboard - Mechanical Blue Switch", price: 2499, original: 4999, featured: false },
    { name: "Mini Projector - Portable LED", price: 3999, original: 7999, featured: true },
    { name: "Earphones - Wired Type C Flat", price: 349, original: 699, featured: false },
    { name: "Smart Plug - WiFi 16A Voice Control", price: 699, original: 1399, featured: false },
    { name: "Tablet Stand - Foldable Aluminium", price: 499, original: 999, featured: false },
    { name: "Anti-Blue Light Glasses - Computer", price: 449, original: 899, featured: false },
    { name: "Action Camera Mount - Helmet Style", price: 299, original: 599, featured: false },
    { name: "HDMI Cable - 4K 2M Braided", price: 349, original: 699, featured: false },
  ];
  electronicsProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - High quality electronic accessory with warranty. Compatible with major brands. Fast delivery. Easy returns within 7 days.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 150) + 30,
      categoryId: electronicsCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(electronicsImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["electronics", "gadgets", "tech"],
    });
  });

  // ===== BEAUTY & HEALTH (15 products) =====
  const beautyProducts = [
    { name: "Rose Face Serum - Anti-Aging 30ml", price: 349, original: 699, featured: false },
    { name: "Vitamin C Face Wash - Brightening", price: 249, original: 499, featured: true },
    { name: "Sunscreen SPF 50+ - Matte Finish 75ml", price: 299, original: 599, featured: false },
    { name: "Kumkumadi Night Cream - Ayurvedic", price: 449, original: 899, featured: false },
    { name: "Lip Gloss Set - 6 Shades Nude", price: 299, original: 599, featured: false },
    { name: "Kajal + Eyeliner Combo - Waterproof", price: 199, original: 399, featured: false },
    { name: "Hair Oil - Onion Black Seed 250ml", price: 249, original: 499, featured: true },
    { name: "Foundation - Full Coverage Matte 30ml", price: 399, original: 799, featured: false },
    { name: "Sheet Masks Pack - 5 Variety", price: 299, original: 599, featured: false },
    { name: "Body Lotion - Shea Butter 400ml", price: 299, original: 599, featured: false },
    { name: "Blush Palette - 4 Shades Natural", price: 349, original: 699, featured: false },
    { name: "Intimate Wash - pH Balanced", price: 199, original: 399, featured: false },
    { name: "Hair Mask - Protein Deep Conditioning", price: 349, original: 699, featured: false },
    { name: "Beard Grooming Kit - 5 Piece", price: 499, original: 999, featured: false },
    { name: "Nail Polish Set - 12 Pastel Shades", price: 399, original: 799, featured: true },
  ];
  beautyProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Premium beauty and health product. Dermatologist tested. Free from harmful chemicals. Suitable for all skin types.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 200) + 50,
      categoryId: beautyCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(beautyImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["beauty", "skincare", "makeup"],
    });
  });

  // ===== MEN'S CLOTHING (20 products) =====
  const mensProducts = [
    { name: "Men's Formal Shirt - White Striped", price: 549, original: 999, featured: true },
    { name: "Men's Kurta - Cotton White Embroidered", price: 699, original: 1299, featured: true },
    { name: "Men's Chinos - Slim Fit Beige", price: 899, original: 1699, featured: false },
    { name: "Men's Sherwani Set - Wedding Gold", price: 3999, original: 7999, featured: true },
    { name: "Men's Polo T-Shirt - Pique Navy", price: 449, original: 899, featured: false },
    { name: "Men's Joggers - Track Pants Grey", price: 599, original: 1099, featured: false },
    { name: "Men's Blazer - Single Button Black", price: 1999, original: 3999, featured: true },
    { name: "Men's Dhoti Kurta Set - Traditional", price: 899, original: 1699, featured: false },
    { name: "Men's Casual Shirt - Linen Blue", price: 649, original: 1199, featured: false },
    { name: "Men's Jeans - Slim Fit Dark Wash", price: 999, original: 1899, featured: false },
    { name: "Men's Nehru Jacket - Bundi Style", price: 799, original: 1499, featured: false },
    { name: "Men's Sweatshirt - Graphic Print", price: 699, original: 1299, featured: false },
    { name: "Men's Ethnic Jacket - Embroidered", price: 1299, original: 2499, featured: true },
    { name: "Men's Shorts - Cargo Olive 4 Pocket", price: 599, original: 1099, featured: false },
    { name: "Men's Pyjama Set - Cotton Sleep Wear", price: 449, original: 849, featured: false },
    { name: "Men's Waistcoat - Formal Grey", price: 999, original: 1899, featured: false },
    { name: "Men's Pathani Suit - Cream Linen", price: 1199, original: 2199, featured: false },
    { name: "Men's Hoodie - Zip Up Black", price: 899, original: 1699, featured: false },
    { name: "Men's Bandhgala - Navy Blue Festive", price: 2499, original: 4499, featured: false },
    { name: "Men's Slim Fit Trousers - Dark Grey", price: 749, original: 1399, featured: false },
  ];
  mensProducts.forEach(p => {
    productData.push({
      name: p.name, slug: slugify(p.name, idx++),
      description: `${p.name} - Stylish men's clothing made with quality fabric. Comfortable fit for all-day wear. Suitable for casual, formal, and festive occasions.`,
      price: String(p.price), originalPrice: String(p.original),
      stock: Math.floor(Math.random() * 150) + 40,
      categoryId: mensCatId,
      sellerId: sellerIds[Math.floor(Math.random() * sellerIds.length)],
      images: pickMany(mensImages, 2),
      status: "active",
      isFeatured: p.featured,
      tags: ["men", "ethnic", "clothing"],
    });
  });

  console.log(`Inserting ${productData.length} products...`);

  // Insert in batches of 20 to avoid issues
  let inserted = 0;
  for (let i = 0; i < productData.length; i += 20) {
    const batch = productData.slice(i, i + 20);
    const result = await db.insert(productsTable).values(batch).onConflictDoNothing().returning();
    inserted += result.length;
    console.log(`Batch ${Math.floor(i / 20) + 1}: inserted ${result.length} products (total: ${inserted})`);
  }

  // Add reviews for some products
  const allUsers2 = await db.select().from(usersTable);
  const buyerUser = allUsers2.find(u => u.role === "buyer");
  const allProds = await db.select().from(productsTable);

  if (buyerUser && allProds.length > 0) {
    const reviewTemplates = [
      { rating: 5, title: "Excellent Quality!", content: "Amazing product, exactly as shown. Fast delivery!" },
      { rating: 4, title: "Good value for money", content: "Nice product for the price. Quite happy with it." },
      { rating: 5, title: "Highly Recommended", content: "Superb quality. Will definitely buy again!" },
      { rating: 4, title: "Good product", content: "Liked the quality and packaging. Would recommend." },
      { rating: 3, title: "Okay product", content: "Decent quality for the price. Could be better." },
      { rating: 5, title: "Perfect!", content: "Just what I was looking for. Great seller, fast shipping." },
    ];

    const reviewInserts = [];
    // Add reviews to ~40 random products
    const shuffled = [...allProds].sort(() => Math.random() - 0.5).slice(0, 40);
    for (const prod of shuffled) {
      const numReviews = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numReviews; i++) {
        const tmpl = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];
        reviewInserts.push({
          productId: prod.id,
          userId: buyerUser.id,
          rating: tmpl.rating,
          title: tmpl.title,
          content: tmpl.content,
          images: [],
          isVerifiedPurchase: Math.random() > 0.5,
        });
      }
    }

    if (reviewInserts.length > 0) {
      await db.insert(reviewsTable).values(reviewInserts).onConflictDoNothing();
      console.log(`Added ${reviewInserts.length} reviews`);
    }
  }

  console.log("\n✅ Database seeded successfully!");
  console.log(`Total products inserted: ${inserted}`);
  console.log("\nLogin credentials:");
  console.log("Admin: admin@meesho.com / admin123");
  console.log("Seller: seller1@meesho.com / seller123");
  console.log("Buyer: buyer@meesho.com / buyer123");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
