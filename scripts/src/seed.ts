import { db, usersTable, categoriesTable, productsTable, reviewsTable } from "@workspace/db";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "meesho_salt_2024").digest("hex");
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

  if (!seller1 || !seller2 || cats.length === 0) {
    console.log("Skipping products - sellers or cats already exist");
    return;
  }

  const products = [
    {
      name: "Kanjivaram Silk Saree - Red Gold",
      description: "Pure Kanjivaram silk saree with intricate gold zari work. Perfect for weddings and festive occasions. Comes with matching blouse piece.",
      price: "2499", originalPrice: "4999",
      stock: 50, categoryId: cats[0].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600", "https://images.unsplash.com/photo-1594938298603-c8148c4b45b8?w=600"],
      status: "active", isFeatured: true, tags: ["saree", "silk", "wedding"],
      slug: "kanjivaram-silk-saree-red-gold",
    },
    {
      name: "Printed Cotton Kurti - Blue Floral",
      description: "Lightweight cotton kurti with beautiful floral print. Ideal for daily wear. Available in multiple sizes.",
      price: "449", originalPrice: "899",
      stock: 200, categoryId: cats[1].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600", "https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=600"],
      status: "active", isFeatured: true, tags: ["kurti", "cotton", "daily-wear"],
      slug: "printed-cotton-kurti-blue-floral",
    },
    {
      name: "Bridal Lehenga Choli - Pink Embroidered",
      description: "Stunning bridal lehenga with heavy embroidery and mirror work. Includes blouse and dupatta. Perfect for special occasions.",
      price: "3999", originalPrice: "7999",
      stock: 25, categoryId: cats[2].id, sellerId: seller2.id,
      images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600"],
      status: "active", isFeatured: true, tags: ["lehenga", "bridal", "wedding"],
      slug: "bridal-lehenga-choli-pink-embroidered",
    },
    {
      name: "Kundan Necklace Set - Gold Plated",
      description: "Traditional Kundan necklace set with earrings. Gold plated with colorful stones. Perfect for ethnic outfits.",
      price: "799", originalPrice: "1599",
      stock: 100, categoryId: cats[3].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600"],
      status: "active", isFeatured: true, tags: ["jewelry", "kundan", "necklace"],
      slug: "kundan-necklace-set-gold-plated",
    },
    {
      name: "Floral Maxi Dress - Summer Collection",
      description: "Beautiful floral maxi dress perfect for summers. Lightweight fabric, comfortable fit. Great for casual outings.",
      price: "699", originalPrice: "1299",
      stock: 150, categoryId: cats[4].id, sellerId: seller2.id,
      images: ["https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600"],
      status: "active", isFeatured: false, tags: ["dress", "western", "summer"],
      slug: "floral-maxi-dress-summer-collection",
    },
    {
      name: "Boys Cotton T-Shirt Set - 3 Pack",
      description: "Pack of 3 cotton t-shirts for boys. Comfortable and durable. Available for ages 2-12 years.",
      price: "399", originalPrice: "699",
      stock: 300, categoryId: cats[5].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=600"],
      status: "active", isFeatured: false, tags: ["kids", "tshirt", "cotton"],
      slug: "boys-cotton-tshirt-set-3-pack",
    },
    {
      name: "Decorative Wall Clock - Wooden",
      description: "Elegant wooden wall clock with silent movement. Perfect for living room or bedroom decor.",
      price: "599", originalPrice: "999",
      stock: 80, categoryId: cats[6].id, sellerId: seller2.id,
      images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600"],
      status: "active", isFeatured: false, tags: ["home", "clock", "decor"],
      slug: "decorative-wall-clock-wooden",
    },
    {
      name: "Wireless Bluetooth Earbuds",
      description: "High quality wireless earbuds with 24hr battery life. Noise cancellation and waterproof. Compatible with all devices.",
      price: "1299", originalPrice: "2499",
      stock: 120, categoryId: cats[7].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600"],
      status: "active", isFeatured: true, tags: ["electronics", "earbuds", "wireless"],
      slug: "wireless-bluetooth-earbuds",
    },
    {
      name: "Rose Face Serum - Anti-Aging",
      description: "Hydrating rose face serum with vitamin C and hyaluronic acid. Suitable for all skin types. 30ml bottle.",
      price: "349", originalPrice: "699",
      stock: 200, categoryId: cats[8].id, sellerId: seller2.id,
      images: ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600"],
      status: "active", isFeatured: false, tags: ["beauty", "skincare", "serum"],
      slug: "rose-face-serum-anti-aging",
    },
    {
      name: "Men's Formal Shirt - White Striped",
      description: "Premium cotton formal shirt with fine stripes. Regular fit, wrinkle-resistant. Perfect for office and formal occasions.",
      price: "549", originalPrice: "999",
      stock: 180, categoryId: cats[9].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=600"],
      status: "active", isFeatured: true, tags: ["men", "shirt", "formal"],
      slug: "mens-formal-shirt-white-striped",
    },
    {
      name: "Pure Banarasi Silk Saree - Purple",
      description: "Authentic Banarasi silk saree with pure gold and silver zari. Heavy border design. Comes with unstitched blouse.",
      price: "3499", originalPrice: "6999",
      stock: 30, categoryId: cats[0].id, sellerId: seller2.id,
      images: ["https://images.unsplash.com/photo-1594938298603-c8148c4b45b8?w=600"],
      status: "active", isFeatured: true, tags: ["saree", "banarasi", "silk"],
      slug: "pure-banarasi-silk-saree-purple",
    },
    {
      name: "Chanderi Silk Saree - Mint Green",
      description: "Lightweight Chanderi silk saree with delicate zari border. Perfect for summer weddings and parties.",
      price: "1299", originalPrice: "2499",
      stock: 60, categoryId: cats[0].id, sellerId: seller1.id,
      images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600"],
      status: "active", isFeatured: false, tags: ["saree", "chanderi", "summer"],
      slug: "chanderi-silk-saree-mint-green",
    },
  ];

  const insertedProducts = await db.insert(productsTable).values(products).onConflictDoNothing().returning();
  console.log(`Inserted ${insertedProducts.length} products`);

  if (insertedProducts.length > 0 && buyer) {
    const reviewData = [
      { productId: insertedProducts[0].id, userId: buyer.id, rating: 5, title: "Excellent Quality!", content: "Beautiful saree, exactly as shown. Fast delivery. Highly recommended!" },
      { productId: insertedProducts[0].id, userId: buyer.id, rating: 4, title: "Good Value", content: "Nice saree for the price. Color is vibrant and fabric is soft." },
      { productId: insertedProducts[1].id, userId: buyer.id, rating: 5, title: "Perfect Daily Wear", content: "Very comfortable kurti. The print is exactly as shown in pictures." },
      { productId: insertedProducts[3].id, userId: buyer.id, rating: 4, title: "Beautiful Jewelry", content: "Looks very elegant. Got lots of compliments!" },
      { productId: insertedProducts[7].id, userId: buyer.id, rating: 5, title: "Amazing Sound Quality", content: "Best earbuds in this price range. Battery life is impressive." },
    ];
    await db.insert(reviewsTable).values(reviewData).onConflictDoNothing();
    console.log("Reviews seeded");
  }

  console.log("\n✅ Database seeded successfully!");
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
