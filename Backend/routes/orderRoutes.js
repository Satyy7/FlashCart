import express from "express";
const router = express.Router();

import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  confirmCODOrder,
  getAllOrders,
  getUserOrders,
  countTotalOrders,
  calculateTotalSales,
  calcualteTotalSalesByDate,
  findOrderById,
  markOrderAsDelivered,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { authenticate, authorizeAdmin } from "../middlewares/authMiddleware.js";
import slidingWindowRateLimiter from "../middlewares/rateLimiter.js";

router
  .route("/")
  .post(authenticate, slidingWindowRateLimiter,createOrder)
  .get(authenticate, authorizeAdmin, getAllOrders);

router.route("/mine").get(authenticate, getUserOrders);
router.route("/total-orders").get(countTotalOrders);
router.route("/total-sales").get(calculateTotalSales);
router.route("/total-sales-by-date").get(calcualteTotalSalesByDate);

router.route("/:id").get(authenticate, findOrderById);

// Razorpay
router.route("/:id/razorpay/create").post(authenticate, createRazorpayOrder);
router.route("/:id/razorpay/verify").post(authenticate, verifyRazorpayPayment);

// COD confirm (optional)
router.route("/:id/cod/confirm").put(authenticate, confirmCODOrder);

router
  .route("/:id/status")
  .put(authenticate, authorizeAdmin, updateOrderStatus);

router
  .route("/:id/deliver")
  .put(authenticate, authorizeAdmin, markOrderAsDelivered);

export default router;
