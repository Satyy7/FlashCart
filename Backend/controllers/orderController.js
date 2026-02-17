import crypto from "crypto";
import Razorpay from "razorpay";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";

// -----------------------------
// Utility Function
// -----------------------------
function calcPrices(orderItems) {
  const itemsPrice = orderItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0,
  );

  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxRate = 0.15;
  const taxPrice = (itemsPrice * taxRate).toFixed(2);

  const totalPrice = (
    itemsPrice +
    shippingPrice +
    parseFloat(taxPrice)
  ).toFixed(2);

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice,
    totalPrice,
  };
}

// -----------------------------
// Razorpay instance
// -----------------------------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// -----------------------------
// CREATE ORDER (COD or Razorpay)
// -----------------------------
const createOrder = async (req, res) => {
  const session = await Product.startSession();
  session.startTransaction();

  try {
    const { orderItems, shippingAddress, paymentMethod,idempotencyKey  } = req.body;
    if (!idempotencyKey) {
      return res.status(400).json({
        error: "Missing idempotency key",
      });
    }
    

    if (!paymentMethod || !["razorpay", "cod"].includes(paymentMethod)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        error: "Invalid payment method. Use 'razorpay' or 'cod'.",
      });
    }

    if (!orderItems || orderItems.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: "No order items" });
    }

    const existingOrder = await Order.findOne({ idempotencyKey });

    if (existingOrder) {
    return res.status(200).json(existingOrder);
    }

    const validatedItems = [];

    for (const item of orderItems) {
      if (item.qty > 2) {
        return res.status(400).json({
          error: `Purchase limit exceeded. Max 2 units allowed per product.`,
        });
      }
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item._id,
          countInStock: { $gte: item.qty }, // Ensure enough stock
        },
        {
          $inc: { countInStock: -item.qty }, // Atomic decrement
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedProduct) {
        throw new Error(`Insufficient stock for product ${item._id}`);
      }

      validatedItems.push({
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: updatedProduct.price,
        qty: item.qty,
        product: updatedProduct._id,
      });
    }

    const { itemsPrice, taxPrice, shippingPrice, totalPrice } =
      calcPrices(validatedItems);

    const expiryTime = new Date(Date.now() + 60 * 1000); // 5 min

    const order = new Order({
      orderItems: validatedItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      isCOD: paymentMethod === "cod",
      orderStatus: "Pending",
      statusHistory: [
        {
          status: "Pending",
          note: "Order created",
          updatedAt: Date.now(),
        },
      ],
      expiresAt: paymentMethod === "razorpay" ? expiryTime : null,
    });

    const createdOrder = await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(createdOrder);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({ error: error.message });
  }
};

// -----------------------------
// CREATE RAZORPAY ORDER
// -----------------------------
const createRazorpayOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    if (order.paymentMethod !== "razorpay") {
      return res.status(400).json({
        error: "This order is not a Razorpay order.",
      });
    }

    if (order.isPaid) {
      return res.status(400).json({
        error: "Order already paid.",
      });
    }

    // Razorpay expects amount in paise
    const amountInPaise = Math.round(Number(order.totalPrice) * 100);

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `order_${order._id}`,
      notes: {
        orderId: order._id.toString(),
        userId: order.user.toString(),
      },
    });

    res.status(200).json({
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// -----------------------------
// VERIFY RAZORPAY PAYMENT
// -----------------------------
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        error: "Missing Razorpay payment fields.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    if (order.paymentMethod !== "razorpay") {
      return res.status(400).json({
        error: "This order is not a Razorpay order.",
      });
    }

    if (order.isPaid) {
      return res.status(400).json({ error: "Order already paid." });
    }

    // Signature check
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      return res.status(400).json({ error: "Invalid Razorpay signature." });
    }

    // Mark paid
    order.isPaid = true;
    order.paidAt = Date.now();

    order.paymentResult = {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      status: "captured",
    };

    const updatedOrder = await order.save();

    res.status(200).json({
      message: "Payment verified successfully",
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// -----------------------------
// COD CONFIRM (optional)
// -----------------------------
const confirmCODOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    if (order.paymentMethod !== "cod") {
      return res.status(400).json({ error: "This is not a COD order." });
    }
    if (order.codConfirmedAt) {
      return res.status(400).json({
        error: "COD already confirmed.",
      });
    }

    order.codConfirmedAt = Date.now();

    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// -----------------------------
// GETTERS + ADMIN
// -----------------------------
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate("user", "id username");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const countTotalOrders = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    res.json({ totalOrders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const calculateTotalSales = async (req, res) => {
  try {
    const orders = await Order.find();
    const totalSales = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    res.json({ totalSales });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const calcualteTotalSalesByDate = async (req, res) => {
  try {
    const salesByDate = await Order.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          totalSales: { $sum: { $toDouble: "$totalPrice" } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(salesByDate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const findOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "username email",
    );

    if (order) res.json(order);
    else res.status(404).json({ error: "Order not found" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Keep deliver logic same
const markOrderAsDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ error: "Order not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, note } = req.body;

    const allowed = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ error: "Invalid order status" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    order.orderStatus = orderStatus;

    // Auto set delivered
    if (orderStatus === "Delivered") {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    // Add to history
    order.statusHistory.push({
      status: orderStatus,
      note: note || "",
      updatedAt: Date.now(),
    });

    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export {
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
};
