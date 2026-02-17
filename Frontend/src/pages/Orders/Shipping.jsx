import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  saveShippingAddress,
  savePaymentMethod,
} from "../../redux/features/cart/cartSlice";
import ProgressSteps from "../../components/ProgressSteps";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import BackButton from "../../components/BackButton";
const Shipping = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cart = useSelector((state) => state.cart);
  const { shippingAddress } = cart;
  const { cartItems } = useSelector((state) => state.cart);

  useEffect(() => {
    if (!cartItems || cartItems.length === 0) {
      navigate("/", { replace: true });
    }
  }, [cartItems, navigate]);

  const [address, setAddress] = useState(shippingAddress.address || "");
  const [city, setCity] = useState(shippingAddress.city || "");
  const [postalCode, setPostalCode] = useState(
    shippingAddress.postalCode || "",
  );
  const [country, setCountry] = useState(shippingAddress.country || "");
  const [paymentMethod, setPaymentMethod] = useState(
    cart.paymentMethod || "razorpay",
  );

  const submitHandler = (e) => {
    e.preventDefault();

    dispatch(
      saveShippingAddress({
        address,
        city,
        postalCode,
        country,
      }),
    );
    dispatch(savePaymentMethod(paymentMethod));
    navigate("/placeorder");
  };

  return (
    <section className="px-6 py-6 xl:ml-16">
      <ProgressSteps step1 step2 />

      <div className="mt-6 max-w-xl mx-auto rounded-lg bg-bg-elevated p-6 shadow-soft">
        <h1 className="text-lg font-semibold mb-4">Shipping Details</h1>

        <form onSubmit={submitHandler} className="space-y-4">
          <Input
            label="Address"
            value={address}
            onChange={setAddress}
            placeholder="Street, house number"
          />
          <Input
            label="City"
            value={city}
            onChange={setCity}
            placeholder="City"
          />
          <Input
            label="Postal Code"
            value={postalCode}
            onChange={setPostalCode}
            placeholder="Postal code"
          />
          <Input
            label="Country"
            value={country}
            onChange={setCountry}
            placeholder="Country"
          />

          {/* PAYMENT METHOD (TEMP) */}
          <div className="pt-2">
            <p className="text-sm text-text-muted mb-3">Payment Method</p>

            <div className="space-y-3">
              {/* Razorpay */}
              <label
                className={`
        flex items-center gap-3
        rounded-xl border px-4 py-3
        cursor-pointer transition-all
        ${
          paymentMethod === "razorpay"
            ? "border-cyan-400 bg-cyan-400/10"
            : "border-white/10 bg-white/2 hover:bg-white/4"
        }
      `}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === "razorpay"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-cyan-400"
                />
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Razorpay (UPI / Cards)
                  </p>
                  <p className="text-xs text-text-muted">
                    Pay securely via UPI, Debit Card, Credit Card or Netbanking.
                  </p>
                </div>
              </label>

              {/* COD */}
              <label
                className={`
        flex items-center gap-3
        rounded-xl border px-4 py-3
        cursor-pointer transition-all
        ${
          paymentMethod === "cod"
            ? "border-cyan-400 bg-cyan-400/10"
            : "border-white/10 bg-white/2 hover:bg-white/4"
        }
      `}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="accent-cyan-400"
                />
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-text-muted">
                    Pay when the product is delivered to your doorstep.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="
              btn-primary w-fit
            "
          >
            Continue
          </button>
        </form>
      </div>
    </section>
  );
};

const Input = ({ label, value, onChange, placeholder }) => (
  <div>
    <label className="block text-sm text-text-secondary mb-1">{label}</label>
    <input
      type="text"
      value={value}
      required
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="
        w-full rounded-md border border-white/10
        bg-bg-primary px-4 py-3
        text-text-primary
        focus:outline-none focus:ring-2 focus:ring-accent/40
      "
    />
  </div>
);

export default Shipping;
