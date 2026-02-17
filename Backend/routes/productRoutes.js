import express from "express";
import formidable from "express-formidable";
const router = express.Router();

// controllers
import {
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
  getHomeCarouselProducts,
  getHomeSpecialProducts,
  getHomeTop4Products,
  autocompleteProducts,
  searchProducts,
  getRelatedProducts,
} from "../controllers/productController.js";
import { authenticate, authorizeAdmin } from "../middlewares/authMiddleware.js";
import checkId from "../middlewares/checkId.js";

router
  .route("/")
  .get(fetchProducts)
  .post(authenticate, authorizeAdmin, formidable(), addProduct);
router.get("/home/top4", getHomeTop4Products);
router.get("/home/carousel", getHomeCarouselProducts);
router.get("/home/special", getHomeSpecialProducts);

router.get("/autocomplete", autocompleteProducts);
router.get("/search", searchProducts);

  
router.route("/allproducts").get(fetchAllProducts);
router.route("/:id/reviews").post(authenticate, checkId, addProductReview);

router.get("/:id/related", getRelatedProducts);

router.get("/top", fetchTopProducts);
router.get("/new", fetchNewProducts);

router
  .route("/:id")
  .get(fetchProductById)
  .put(authenticate, authorizeAdmin, formidable(), updateProductDetails)
  .delete(authenticate, authorizeAdmin, removeProduct);



router.route("/filtered-products").post(filterProducts);

export default router;
