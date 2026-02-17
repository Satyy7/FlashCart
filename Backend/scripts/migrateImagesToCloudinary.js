import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import Product from "../models/productModel.js";

const __dirname = path.resolve(); // this becomes backend when you run from backend folder
dotenv.config({ path: path.join(__dirname, ".env") });

// ✅ Your uploads folder is here (FlashCart/uploads)
// Since script runs from Backend/, we go one level up.
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

function cleanImagePath(img) {
  if (!img) return null;

  // Remove backslashes and normalize
  let p = img.replaceAll("\\", "/");

  // remove leading domain if any (optional)
  // p = p.replace("https://yourdomain.com", "");

  // remove leading slash
  if (p.startsWith("/")) p = p.slice(1);

  return p;
}

async function run() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI missing in .env");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Find products with old uploads path
    const products = await Product.find({
      image: { $regex: "uploads", $options: "i" },
    });

    console.log(`Found ${products.length} products with uploads images`);

    let success = 0;
    let failed = 0;

    for (const product of products) {
      try {
        const originalImage = product.image;

        const cleaned = cleanImagePath(originalImage);

        // Example cleaned:
        // uploads/image-xxx.png
        // uploads/image-xxx.webp
        // uploads/image-xxx.jpg

        if (!cleaned || !cleaned.startsWith("uploads/")) {
          console.log(
            `Skipping (not uploads): ${product._id} -> ${originalImage}`,
          );
          continue;
        }

        const fileName = cleaned.replace("uploads/", "");
        const localFilePath = path.join(UPLOADS_DIR, fileName);

        if (!fs.existsSync(localFilePath)) {
          console.log(
            `❌ File missing for product ${product._id}: ${localFilePath}`,
          );
          failed++;
          continue;
        }

        console.log(`Uploading: ${fileName} for product: ${product.name}`);

        const result = await cloudinary.uploader.upload(localFilePath, {
          folder: "flashcart/products",
        });

        product.image = result.secure_url;
        await product.save();

        console.log(
          `✅ Updated product ${product._id} image -> ${result.secure_url}`,
        );
        success++;
      } catch (err) {
        console.log(`❌ Failed product ${product._id}: ${err.message}`);
        failed++;
      }
    }

    console.log("====================================");
    console.log(`DONE. Success: ${success}, Failed: ${failed}`);
    console.log("====================================");

    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err.message);
    process.exit(1);
  }
}

run();
