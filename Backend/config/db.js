import mongoose from "mongoose";
import dotenv from "dotenv";
import { loadProductsIntoTrie } from "../services/searchService.js";


dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: HURRAY!`);
    await loadProductsIntoTrie();

  } catch (error) {
    console.log(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
