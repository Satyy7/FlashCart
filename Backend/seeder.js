import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/productModel.js";
import Category from "./models/categoryModel.js";
import User from "./models/userModels.js";

dotenv.config({ path: "../.env" });

await mongoose.connect(process.env.MONGO_URI);

// ========================
// LUXURY CONFIGURATION
// ========================

const luxuryCategories = [
  "Men's Apparel",
  "Women's Apparel",
  "Luxury Footwear",
  "Designer Handbags",
  "Luxury Watches",
  "Fragrances",
  "Premium Accessories",
  "Fine Jewelry",
  "Luxury Skincare",
  "Athleisure Luxe",
];

const luxuryBrands = [
  "Aurelius Atelier",
  "Maison Velmora",
  "Rovique Milano",
  "Lunaris Genève",
  "Solvane Couture",
  "Celestique Paris",
  "Virello Signature",
  "Orvanni Collection",
  "Zentari Prestige",
  "Marvello Noir",
];

const adjectives = [
  "Midnight",
  "Imperial",
  "Royal",
  "Prestige",
  "Heritage",
  "Noir",
  "Velvet",
  "Eclipse",
  "Elite",
  "Signature",
];

const materials = [
  "Cashmere",
  "Silk",
  "Leather",
  "Velour",
  "Satin",
  "Suede",
  "Diamond",
  "Gold",
  "Platinum",
  "Chronograph",
];

const productTypes = {
  "Men's Apparel": ["Blazer", "Tuxedo", "Shirt", "Jacket", "Suit"],
  "Women's Apparel": [
    "Gown",
    "Dress",
    "Couture Set",
    "Silk Ensemble",
    "Evening Wrap",
  ],
  "Luxury Footwear": ["Loafers", "Sneakers", "Heels", "Boots", "Derby Shoes"],
  "Designer Handbags": [
    "Tote",
    "Clutch",
    "Crossbody",
    "Satchel",
    "Shoulder Bag",
  ],
  "Luxury Watches": [
    "Automatic Watch",
    "Moonphase",
    "Chronograph",
    "Skeleton Watch",
    "Timepiece",
  ],
  Fragrances: [
    "Eau De Parfum",
    "Noir Essence",
    "Signature Scent",
    "Velvet Oud",
    "Imperial Mist",
  ],
  "Premium Accessories": ["Belt", "Sunglasses", "Scarf", "Wallet", "Cufflinks"],
  "Fine Jewelry": [
    "Diamond Necklace",
    "Gold Bracelet",
    "Platinum Ring",
    "Emerald Pendant",
    "Luxury Earrings",
  ],
  "Luxury Skincare": [
    "Revitalizing Serum",
    "Luxury Cream",
    "Gold Facial Kit",
    "Platinum Mask",
    "Hydra Essence",
  ],
  "Athleisure Luxe": [
    "Performance Jacket",
    "Elite Joggers",
    "Luxury Hoodie",
    "Athletic Set",
    "Sport Blazer",
  ],
};

const reviewComments = [
  "Exceptional craftsmanship and luxurious finish.",
  "Premium quality — worth every rupee.",
  "Absolutely stunning detailing and fit.",
  "Elegant, refined, and top-tier material.",
  "A statement piece with flawless design.",
];

const priceRanges = {
  "Men's Apparel": [25000, 90000],
  "Women's Apparel": [30000, 120000],
  "Luxury Footwear": [35000, 150000],
  "Designer Handbags": [80000, 400000],
  "Luxury Watches": [150000, 800000],
  Fragrances: [18000, 55000],
  "Premium Accessories": [20000, 100000],
  "Fine Jewelry": [200000, 1500000],
  "Luxury Skincare": [15000, 60000],
  "Athleisure Luxe": [25000, 100000],
};

// ========================
// SEED FUNCTION
// ========================

const seedDatabase = async () => {
  try {
    console.log("🔥 Resetting FlashCart Luxe Database...");

    // DELETE OLD DATA
    await Product.deleteMany();
    await Category.deleteMany();

    console.log("🗑 Old products & categories removed.");

    // CREATE CATEGORIES
    const createdCategories = await Category.insertMany(
      luxuryCategories.map((name) => ({ name })),
    );

    console.log("👑 Luxury categories created.");

    // FIND ADMIN USER
    const admin = await User.findOne({ isAdmin: true });

    if (!admin) {
      throw new Error("❌ No admin user found. Create an admin user first.");
    }

    let products = [];

    for (const category of createdCategories) {
      const [minPrice, maxPrice] = priceRanges[category.name];

      for (let i = 0; i < 50; i++) {
        const brand =
          luxuryBrands[Math.floor(Math.random() * luxuryBrands.length)];

        const adjective =
          adjectives[Math.floor(Math.random() * adjectives.length)];

        const material =
          materials[Math.floor(Math.random() * materials.length)];

        const type =
          productTypes[category.name][
            Math.floor(Math.random() * productTypes[category.name].length)
          ];

        const productName = `${brand} ${adjective} ${material} ${type}`;

        const price = Math.floor(
          Math.random() * (maxPrice - minPrice) + minPrice,
        );

        const reviewCount = Math.floor(Math.random() * 2) + 3; // 3–4 reviews

        let reviews = [];

        for (let r = 0; r < reviewCount; r++) {
          const randomRating = Math.random() * (5 - 4.4) + 4.4;

          reviews.push({
            name: "Luxury Verified Buyer",
            rating: Number(randomRating.toFixed(1)),
            comment:
              reviewComments[Math.floor(Math.random() * reviewComments.length)],
            user: admin._id,
          });
        }

        const avgRating =
          reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length;

        products.push({
          name: productName,
          image: "/images/luxury-placeholder.jpg",
          brand,
          quantity: 100,
          category: category._id,
          description:
            "Crafted with precision and premium materials for individuals who demand refined luxury.",
          reviews,
          rating: Number(avgRating.toFixed(1)),
          numReviews: reviews.length,
          price,
          countInStock: Math.floor(Math.random() * 40) + 10,
        });
      }
    }

    await Product.insertMany(products);

    console.log("💎 500 Ultra-Luxury Products Seeded Successfully!");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDatabase();
