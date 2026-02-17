import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import Message from "../../components/Message";
import ProgressSteps from "../../components/ProgressSteps";
import Loader from "../../components/Loader";
import { v4 as uuidv4 } from "uuid";


import {
  useCreateOrderMutation,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
} from "../../redux/api/orderApiSlice";

import { clearCartItems } from "../../redux/features/cart/cartSlice";
import { formatINR } from "../../Utils/format";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const existing = document.getElementById("razorpay-sdk");
    if (existing) return resolve(true);

    const script = document.createElement("script");
    script.id = "razorpay-sdk";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PlaceOrder = () => {
  const idempotencyKey = uuidv4();

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const cartArray = Object.values(cart.cartItems);
  const itemsPrice = cartArray.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );
  
  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxPrice = itemsPrice * 0.15;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;
  


  const [createOrder, { isLoading: creatingOrder, error }] =
    useCreateOrderMutation();

  const [createRazorpayOrder, { isLoading: creatingRzp }] =
    useCreateRazorpayOrderMutation();

  const [verifyRazorpayPayment, { isLoading: verifyingRzp }] =
    useVerifyRazorpayPaymentMutation();

  useEffect(() => {
    if (!cart.shippingAddress.address) {
      navigate("/shipping");
    }
  }, [cart.shippingAddress.address, navigate]);

  const placeOrderHandler = async () => {
    if (busy) return;
    try {
      if (!cart.paymentMethod) {
        toast.error("Please select a payment method.");
        return;
      }

      // ✅ Step 1: create DB order first
      const createdOrder = await createOrder({
        orderItems: cartArray,
        shippingAddress: cart.shippingAddress,
        paymentMethod: cart.paymentMethod, // "razorpay" | "cod"
        idempotencyKey,
      }).unwrap();

      // ✅ COD flow
      if (cart.paymentMethod === "cod") {
        dispatch(clearCartItems());
        // toast.success("Order placed successfully (COD)");
        navigate(`/order/${createdOrder._id}`);
        return;
      }

      // ✅ Razorpay flow
      if (cart.paymentMethod === "razorpay") {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          toast.error("Razorpay SDK failed to load. Try again.");
          return;
        }

        // Step 2: ask backend to create razorpay order
        const rzp = await createRazorpayOrder(createdOrder._id).unwrap();

        const options = {
          key: rzp.keyId,
          amount: rzp.amount,
          currency: rzp.currency,
          name: "FlashCart",
          description: "Complete your payment",
          order_id: rzp.razorpayOrderId,

          handler: async function (response) {
            try {
              // Step 3: verify signature in backend
              await verifyRazorpayPayment({
                orderId: createdOrder._id,
                details: response,
              }).unwrap();

              dispatch(clearCartItems());
              toast.success("Payment successful!");
              navigate(`/order/${createdOrder._id}`);
            } catch (err) {
              toast.error(
                err?.data?.error ||
                  err?.data?.message ||
                  "Payment verification failed",
              );
            }
          },

          theme: {
            color: "#22d3ee",
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        return;
      }

      toast.error("Invalid payment method.");
    } catch (err) {
      toast.error(err?.data?.error || err?.data?.message || err.message);
    }
  };
  const SummaryRow = ({ label, value, bold }) => (
    <div className="flex justify-between text-sm mb-2">
      <span>{label}</span>
      <span className={bold ? "font-semibold" : ""}>
        ₹ {formatINR(value)}
      </span>
    </div>
  );

  const busy = creatingOrder || creatingRzp || verifyingRzp;

  return (
    <div className="min-h-screen pl-[76px]">
      <section className="mx-auto w-full max-w-7xl px-6 pt-8 pb-14">
        <ProgressSteps step1 step2 step3 />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT — ORDER ITEMS */}
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-soft">
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Review Items
            </h2>

            {cartArray.length === 0 ? (
              <Message>Your cart is empty</Message>
            ) : (
              <div className="space-y-4">
                {cartArray.map((item) => (
                  <div
                    key={item.product}
                    className="flex items-center justify-between gap-4 border-b border-white/5 pb-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-xl bg-white/3 p-2">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div>
                        <Link
                          to={`/product/${item.product}`}
                          className="font-semibold text-text-primary hover:text-cyan-300 transition-colors"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-text-muted mt-1">
                          Qty: {item.qty}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-text-muted">
                        ₹ {formatINR(item.price.toFixed(0))} × {item.qty}
                      </p>
                      <p className="text-base font-semibold text-text-primary">
                        ₹ {formatINR((item.price * item.qty).toFixed(0))}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT — SUMMARY */}
          <div className="rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-soft">
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Order Summary
            </h2>
            

            <SummaryRow label="Items" value={itemsPrice} />
            <SummaryRow label="Shipping" value={shippingPrice} />
            <SummaryRow label="Tax" value={taxPrice} />
            <SummaryRow label="Total" value={totalPrice} bold />


            <div className="mt-5 text-sm space-y-2 text-text-secondary">
              <p>
                <span className="text-text-muted">Shipping:</span>{" "}
                {cart.shippingAddress.address}, {cart.shippingAddress.city},{" "}
                {cart.shippingAddress.postalCode},{" "}
                {cart.shippingAddress.country}
              </p>

              <p>
                <span className="text-text-muted">Payment:</span>{" "}
                <span className="font-semibold text-text-primary">
                  {cart.paymentMethod === "razorpay"
                    ? "Razorpay (UPI)"
                    : "Cash on Delivery"}
                </span>
              </p>
            </div>

            {error && (
              <div className="mt-3">
                <Message variant="danger">
                  {error?.data?.error || error?.data?.message}
                </Message>
              </div>
            )}

            <button
              onClick={placeOrderHandler}
              disabled={cartArray.length === 0 || busy}
              className="btn-primary mt-5 w-full justify-center"
            >
              {cart.paymentMethod === "razorpay"
                ? "Pay with Razorpay"
                : "Place Order"}
            </button>

            {busy && (
              <div className="mt-4 flex justify-center">
                <Loader />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const SummaryRow = ({ label, value, bold }) => (
  <div className="flex justify-between text-sm mb-2">
    <span className="text-text-muted">{label}</span>
    <span
      className={bold ? "font-semibold text-text-primary" : "text-white/80"}
    >
      ₹ {Number(value).toFixed(0)}
    </span>
  </div>
);

export default PlaceOrder;
