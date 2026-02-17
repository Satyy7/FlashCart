import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

import Message from "../../components/Message";
import Loader from "../../components/Loader";

import {
  useGetOrderDetailsQuery,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useConfirmCODOrderMutation,
  useUpdateOrderStatusMutation,
} from "../../redux/api/orderApiSlice";
import { formatINR } from "../../Utils/format";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const existing = document.getElementById("razorpay-script");
    if (existing) return resolve(true);

    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const statusStyles = (status) => {
  if (status === "Delivered")
    return "bg-green-500/15 text-green-300 border border-green-500/20";
  if (status === "Cancelled")
    return "bg-red-500/15 text-red-300 border border-red-500/20";
  if (status === "Out for Delivery")
    return "bg-purple-500/15 text-purple-300 border border-purple-500/20";
  if (status === "Shipped")
    return "bg-blue-500/15 text-blue-300 border border-blue-500/20";
  if (status === "Confirmed")
    return "bg-cyan-500/15 text-cyan-300 border border-cyan-500/20";
  return "bg-white/4 text-white/70 border border-white/10";
};

const Order = () => {
  const { id: orderId } = useParams();
  const { userInfo } = useSelector((state) => state.auth);

  const {
    data: order,
    refetch,
    isLoading,
    error,
  } = useGetOrderDetailsQuery(orderId);

  const [createRazorpayOrder, { isLoading: loadingRzpCreate }] =
    useCreateRazorpayOrderMutation();

  const [verifyRazorpayPayment, { isLoading: loadingRzpVerify }] =
    useVerifyRazorpayPaymentMutation();

  const [confirmCODOrder, { isLoading: confirmingCOD }] =
    useConfirmCODOrderMutation();

  const [updateOrderStatus, { isLoading: updatingStatus }] =
    useUpdateOrderStatusMutation();

  const [newStatus, setNewStatus] = useState("");

  const handleRazorpayPayment = async () => {
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Razorpay SDK failed to load. Check internet connection.");
        return;
      }

      // 1) Create razorpay order from backend
      const rzp = await createRazorpayOrder(orderId).unwrap();

      const options = {
        key: rzp.keyId,
        amount: rzp.amount,
        currency: rzp.currency,
        name: "FlashCart",
        description: "Complete your payment",
        order_id: rzp.razorpayOrderId,

        handler: async function (response) {
          try {
            // 2) Verify payment
            await verifyRazorpayPayment({
              orderId,
              details: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            }).unwrap();

            toast.success("Payment successful 🎉");
            refetch();
          } catch (err) {
            toast.error(err?.data?.error || err?.data?.message || err.message);
          }
        },

        theme: {
          color: "#22d3ee",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      toast.error(err?.data?.error || err?.data?.message || err.message);
    }
  };

  const handleCODConfirm = async () => {
    if (confirmingCOD || order.codConfirmedAt) return;
    try {
      await confirmCODOrder(orderId).unwrap();
      toast.success("COD confirmed. Your order will be processed.");
      refetch();
    } catch (err) {
      toast.error(err?.data?.error || err?.data?.message || err.message);
    }
  };

  const updateStatusHandler = async () => {
    try {
      if (!newStatus) return toast.error("Select a status");

      await updateOrderStatus({
        orderId,
        orderStatus: newStatus,
        note: "Updated by admin",
      }).unwrap();

      toast.success("Order status updated");
      setNewStatus("");
      refetch();
    } catch (err) {
      toast.error(err?.data?.error || err?.data?.message || err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return <Message variant="error">{error?.data?.message}</Message>;
  }

  const busy =
    loadingRzpCreate || loadingRzpVerify || confirmingCOD || updatingStatus;

  return (
    <div className="min-h-screen pl-[76px]">
      <section className="mx-auto w-full max-w-7xl px-6 pt-8 pb-14 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT — ITEMS */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-soft">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                Order Items
              </h2>
              <p className="text-xs text-text-muted mt-1">
                {order.orderItems.length} item(s)
              </p>
            </div>

            <span
              className={`
                inline-flex items-center justify-center
                rounded-full px-3 py-1 text-xs font-semibold
                ${statusStyles(order.orderStatus)}
              `}
            >
              {order.orderStatus}
            </span>
          </div>

          {order.orderItems.length === 0 ? (
            <Message>Order is empty</Message>
          ) : (
            <div className="space-y-4">
              {order.orderItems.map((item) => (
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
                      ₹ {formatINR(Number(item.price).toFixed(0))} × {item.qty}
                    </p>
                    <p className="text-base font-semibold text-text-primary">
                      ₹ {formatINR((Number(item.price) * item.qty).toFixed(0))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — SUMMARY */}
        <div className="rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-soft">
          <h2 className="text-lg font-semibold mb-4 text-text-primary">
            Order Summary
          </h2>

          <Info label="Order ID" value={order._id} mono />
          <Info label="User" value={order.user?.username || "N/A"} />
          <Info label="Email" value={order.user?.email || "N/A"} />
          <Info
            label="Address"
            value={`${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}`}
          />
          <Info
            label="Payment"
            value={
              order.paymentMethod === "razorpay"
                ? "Razorpay (UPI)"
                : "Cash on Delivery"
            }
          />

          <div className="mt-4 space-y-2 text-sm">
            <Row
              label="Items"
              value={`₹ ${formatINR(Number(order.itemsPrice).toFixed(0))}`}
            />
            <Row
              label="Shipping"
              value={`₹ ${formatINR(Number(order.shippingPrice).toFixed(0))}`}
            />
            <Row label="Tax" value={`₹ ${formatINR(Number(order.taxPrice).toFixed(0))}`} />
            <Row
              label="Total"
              value={`₹ ${formatINR(Number(order.totalPrice).toFixed(0))}`}
              bold
            />
          </div>

          {/* Payment status */}
          <div className="mt-5">
            {order.isPaid ? (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-200">
                Payment completed
              </div>
            ) : order.paymentMethod === "cod" ? (
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
                COD Selected — Pay on delivery
              </div>
            ) : (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                Payment pending
              </div>
            )}
          </div>

          {/* Tracking */}
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/3 p-4">
            <h3 className="text-sm font-semibold text-text-primary mb-3">
              Tracking
            </h3>

            <div className="space-y-3">
              {order.statusHistory
                ?.slice()
                .reverse()
                .map((h, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-1 h-2.5 w-2.5 rounded-full bg-cyan-400" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">
                        {h.status}
                      </p>
                      {h.note ? (
                        <p className="text-xs text-text-muted mt-0.5">
                          {h.note}
                        </p>
                      ) : null}
                      <p className="text-[11px] text-white/40 mt-1">
                        {new Date(h.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Razorpay Payment */}
          {!order.isPaid && order.paymentMethod === "razorpay" && (
            <div className="mt-5">
              <button
                onClick={handleRazorpayPayment}
                disabled={busy}
                className="btn-primary w-full justify-center"
              >
                {loadingRzpCreate || loadingRzpVerify
                  ? "Processing..."
                  : "Pay with Razorpay"}
              </button>
            </div>
          )}

          {/* COD confirm (optional) */}
          {!order.isPaid && order.paymentMethod === "cod" && (
            <div className="mt-5">
              <button
                onClick={handleCODConfirm}
                disabled={confirmingCOD || order.codConfirmedAt}
                className="
                  btn-primary mt-5 w-full justify-center
                "
              >
                {confirmingCOD ? "Confirming..." : "Confirm COD"}
              </button>
            </div>
          )}

          {/* ADMIN CONTROLS */}
          {userInfo?.isAdmin && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-text-primary">
                  Admin Controls
                </p>

                <span className="text-xs text-white/40">
                  Current:{" "}
                  <span className="text-white/80 font-semibold">
                    {order.orderStatus}
                  </span>
                </span>
              </div>

              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="
                  premium-select w-full
                "
              >
                <option value="">Change status...</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Shipped">Shipped</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <button
                onClick={updateStatusHandler}
                disabled={busy}
                className="btn-primary w-full justify-center"
              >
                {updatingStatus ? "Updating..." : "Update Status"}
              </button>
            </div>
          )}

          {/* Small loading indicator */}
          {busy && (
            <div className="mt-4 flex justify-center">
              <Loader />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const Info = ({ label, value, mono }) => (
  <p className="text-sm mb-1">
    <span className="text-text-muted">{label}:</span>{" "}
    <span className={`text-text-primary ${mono ? "font-mono text-xs" : ""}`}>
      {value}
    </span>
  </p>
);

const Row = ({ label, value, bold }) => (
  <div className="flex justify-between">
    <span className="text-text-muted">{label}</span>
    <span className={bold ? "font-semibold text-white" : "text-white/80"}>
      {value}
    </span>
  </div>
);

export default Order;
