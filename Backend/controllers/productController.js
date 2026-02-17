import asyncHandler from "../middlewares/asyncHandler.js";
import Product from "../models/productModel.js";
import Trie from "../utils/trie.js";
import { searchAutocomplete } from "../services/searchService.js";
import redisClient from "../config/redis.js";
import cloudinary from "../config/cloudinary.js";


// export const loadProductsIntoTrie = async () => {
//   const products = await Product.find({}, "name");

//   console.log("Products found:", products.length);

//   products.forEach((product) => {
//     console.log("Inserting:", product.name);

//     product.name
//       .toLowerCase()
//       .split(/\W+/)
//       .forEach((word) => {
//         console.log("  -> word:", word);
//         productTrie.insert(word, product.name);
//       });
//   });

//   console.log("Trie loaded with products");
// };

export const autocompleteProducts = async (req, res) => {
  const { q } = req.query;

  if (!q) return res.json([]);

  const suggestions = searchAutocomplete(q);

  res.json(suggestions.slice(0, 5));
};

export const searchProducts = async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: "Search query required" });
  }

  const products = await Product.find({
    $text: { $search: q },
  });

  res.json(products);
};

const addProduct = asyncHandler(async (req, res) => {
  try {
    const { name, description, price, category, quantity, brand } = req.fields;
    const photo = req.files?.photo;

    // Validation
    switch (true) {
      case !name:
        return res.json({ error: "Name is required" });
      case !brand:
        return res.json({ error: "Brand is required" });
      case !description:
        return res.json({ error: "Description is required" });
      case !price:
        return res.json({ error: "Price is required" });
      case !category:
        return res.json({ error: "Category is required" });
      case !quantity:
        return res.json({ error: "Quantity is required" });
      case !photo:
        return res.json({ error: "Photo is required" });
    }

    // ✅ Upload to Cloudinary
    const result = await cloudinary.uploader.upload(photo.path, {
      folder: "flashcart/products",
    });

    const product = new Product({
      ...req.fields,
      image: result.secure_url, // store Cloudinary URL
    });

    await product.save();

    // Cache invalidation
    await redisClient.del("products:all");
    await redisClient.del("products:top");
    await redisClient.del("home:carousel");

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});


const updateProductDetails = asyncHandler(async (req, res) => {
  try {
    const { name, description, price, category, quantity, brand } = req.fields;
    const photo = req.files?.photo;

    // Validation
    switch (true) {
      case !name:
        return res.json({ error: "Name is required" });
      case !brand:
        return res.json({ error: "Brand is required" });
      case !description:
        return res.json({ error: "Description is required" });
      case !price:
        return res.json({ error: "Price is required" });
      case !category:
        return res.json({ error: "Category is required" });
      case !quantity:
        return res.json({ error: "Quantity is required" });
    }

    // ✅ If new photo uploaded, upload to Cloudinary
    if (photo) {
      const result = await cloudinary.uploader.upload(photo.path, {
        folder: "flashcart/products",
      });

      req.fields.image = result.secure_url;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.fields },
      { new: true }
    );

    // Cache invalidation
    await redisClient.del(`product:${req.params.id}`);
    await redisClient.del("products:all");
    await redisClient.del("products:top");
    await redisClient.del("home:carousel");

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});


const removeProduct = asyncHandler(async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    res.json(product);
    await redisClient.del(`product:${req.params.id}`);
    await redisClient.del("products:all");
    await redisClient.del("products:top");
    await redisClient.del("home:carousel");
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

const fetchProducts = asyncHandler(async (req, res) => {
  try {
    const pageSize = 6;

    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: "i",
          },
        }
      : {};

    const count = await Product.countDocuments({ ...keyword });
    const products = await Product.find({ ...keyword }).limit(pageSize);

    res.json({
      products,
      page: 10,
      pages: Math.ceil(count / pageSize),
      hasMore: false,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

const fetchProductById = asyncHandler(async (req, res) => {
  try {
    const id = req.params.id;
    const cacheKey = `product:${id}`;

    // 🔥 1. Check Redis
    const cached = await redisClient.get(cacheKey);

    if (cached) {
      console.log("⚡ Product Cache HIT");
      return res.json(JSON.parse(cached));
    }

    console.log("💾 Product Cache MISS");

    const product = await Product.findById(id).populate("category");

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // 🔥 2. Store in Redis (TTL 120 seconds)
    await redisClient.setEx(cacheKey, 120, JSON.stringify(product));

    res.json(product);
  } catch (error) {
    console.error("Product Fetch Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const fetchAllProducts = asyncHandler(async (req, res) => {
  try {
    const cacheKey = "products:all";

    const cached = await redisClient.get(cacheKey);

    if (cached) {
      console.log("⚡ All Products Cache HIT");
      return res.json(JSON.parse(cached));
    }

    console.log("💾 All Products Cache MISS");

    const products = await Product.find({})
      .populate("category")
      .limit(500)
      .sort({ createAt: -1 });

    await redisClient.setEx(cacheKey, 120, JSON.stringify(products));

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

const addProductReview = asyncHandler(async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString(),
      );

      if (alreadyReviewed) {
        res.status(400);
        throw new Error("Product already reviewed");
      }

      const review = {
        name: req.user.username,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);

      product.numReviews = product.reviews.length;

      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      await redisClient.del(`product:${req.params.id}`);
      await redisClient.del("products:top");
      await redisClient.del("home:carousel");

      res.status(201).json({ message: "Review added" });
    } else {
      res.status(404);
      throw new Error("Product not found");
    }
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const fetchTopProducts = asyncHandler(async (req, res) => {
  try {
    const cacheKey = "products:top";

    const cached = await redisClient.get(cacheKey);
    if (cached) {
      console.log("⚡ Top Products Cache HIT");
      return res.json(JSON.parse(cached));
    }

    const products = await Product.find({}).sort({ rating: -1 }).limit(4);

    await redisClient.setEx(cacheKey, 120, JSON.stringify(products));

    res.json(products);
  } catch (error) {
    res.status(400).json(error.message);
  }
});

const fetchNewProducts = asyncHandler(async (req, res) => {
  try {
    const products = await Product.find().sort({ _id: -1 }).limit(5);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(400).json(error.message);
  }
});

const filterProducts = asyncHandler(async (req, res) => {
  try {
    const { checked = [], radio = [], search = "" } = req.body;

    let args = {};

    if (Array.isArray(checked) && checked.length > 0) {
      args.category = checked;
    }

    if (
      Array.isArray(radio) &&
      radio.length === 2 &&
      radio[0] !== undefined &&
      radio[1] !== undefined
    ) {
      args.price = { $gte: radio[0], $lte: radio[1] };
    }

    if (search.trim().length > 0) {
      args.$text = { $search: search };
    }

    const products = await Product.find(args);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// normalize helper
const normalize = (str = "") =>
  str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

const findByBrands = async (brands, limit = 12) => {
  const normalizedBrands = brands.map(normalize);

  const all = await Product.find({}).sort({ createdAt: -1 });

  const filtered = all.filter((p) =>
    normalizedBrands.includes(normalize(p.brand)),
  );

  return filtered.slice(0, limit);
};

// ----------------------------
// HOME TOP 4
// ----------------------------
export const getHomeTop4Products = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ rating: -1 }).limit(4);

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// HOME CAROUSEL
// ----------------------------
export const getHomeCarouselProducts = async (req, res) => {
  try {
    const cacheKey = "home:carousel";
    const lockKey = `lock:${cacheKey}`;

    // 1️⃣ Try cache first
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      console.log("⚡ CACHE HIT");
      return res.json(JSON.parse(cached));
    }

    console.log("💾 CACHE MISS");

    // 2️⃣ Try acquiring lock
    const lock = await redisClient.set(lockKey, "1", {
      NX: true,
      EX: 5, // lock expires automatically in 5 sec
    });

    if (!lock) {
      // Someone else is rebuilding cache
      console.log("⏳ Waiting for cache rebuild");

      // Small delay before retry
      await new Promise((resolve) => setTimeout(resolve, 100));

      const retryCache = await redisClient.get(cacheKey);
      if (retryCache) {
        return res.json(JSON.parse(retryCache));
      }

      // fallback to DB if still empty
    }

    // 3️⃣ Fetch from DB (only one request reaches here)
    const products = await Product.find({})
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    // 4️⃣ Store cache
    await redisClient.setEx(cacheKey, 120, JSON.stringify(products));

    // 5️⃣ Release lock
    await redisClient.del(lockKey);

    res.json(products);
  } catch (err) {
    console.error("Carousel Error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// HOME SPECIAL PRODUCTS
// ----------------------------
export const getHomeSpecialProducts = async (req, res) => {
  try {
    // frontend will send: ?excludeIds=id1,id2,id3,id4
    const excludeIds = req.query.excludeIds
      ? req.query.excludeIds.split(",")
      : [];

    const allProducts = await Product.find({
      _id: { $nin: excludeIds },
    })
      .populate("category")
      .lean();

    if (!allProducts.length) {
      return res.json([]);
    }

    // 1) Best per brand (highest rating)
    const bestPerBrand = {};

    for (const p of allProducts) {
      const brand = p.brand || "Unknown";

      if (!bestPerBrand[brand]) {
        bestPerBrand[brand] = p;
      } else {
        if ((p.rating || 0) > (bestPerBrand[brand].rating || 0)) {
          bestPerBrand[brand] = p;
        }
      }
    }

    let curated = Object.values(bestPerBrand);

    // 2) Sort by rating
    curated = curated.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    // 3) Fill remaining if less than 16
    if (curated.length < 16) {
      const curatedIds = new Set(curated.map((p) => String(p._id)));

      const remaining = allProducts.filter(
        (p) => !curatedIds.has(String(p._id)),
      );

      remaining.sort(() => 0.5 - Math.random());

      curated = [...curated, ...remaining].slice(0, 16);
    } else {
      curated = curated.slice(0, 16);
    }

    res.json(curated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getRelatedProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `related:${id}`;

    // 🔥 1. Check cache
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    // 2. Get current product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 3. Find related
    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      brand: { $ne: product.brand },
    })
      .sort({ rating: -1 })
      .limit(10);

    // 🔥 4. Cache it
    await redisClient.setEx(cacheKey, 120, JSON.stringify(related));

    res.json(related);
  } catch (error) {
    console.error("Related Error:", error);
    res.status(500).json({ message: error.message });
  }
};

export {
  addProduct,
  updateProductDetails,
  removeProduct,
  fetchProducts,
  fetchProductById,
  fetchAllProducts,
  addProductReview,
  fetchTopProducts,
  fetchNewProducts,
  filterProducts,
};
