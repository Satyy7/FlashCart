import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaTrash } from "react-icons/fa";
import { addToCart, removeFromCart } from "../redux/features/cart/cartSlice";
import { formatINR } from "../Utils/format";
import PremiumSelectModal from "../components/PremiumSelectModal";

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems } = useSelector((state) => state.cart);

  // 🔥 Convert HashMap → Array for UI
  const cartArray = Object.values(cartItems);

  const itemsPrice = cartArray.reduce(
    (acc, item) => acc + Number(item.qty) * Number(item.price),
    0,
  );

  const totalQty = cartArray.reduce((acc, item) => acc + item.qty, 0);

  const updateQtyHandler = (item, qty) => {
    dispatch(addToCart({ ...item, qty }));
  };

  const removeHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    navigate("/login?redirect=/shipping");
  };

  if (cartArray.length === 0) {
    return (
      <section className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-semibold mb-4">Your cart is empty</h2>
        <Link to="/shop" className="text-cyan-500 font-medium hover:underline">
          Continue shopping →
        </Link>
      </section>
    );
  }

  return (
    <section className="px-4 py-8 xl:ml-16">
      <h1 className="text-2xl font-semibold mb-6">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CART ITEMS */}
        <div className="lg:col-span-2 space-y-6">
          {cartArray.map((item) => (
            <div
              key={item._id}
              className="flex gap-4 bg-[#1A1A1A] p-4 rounded-xl"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-24 h-24 object-cover rounded-lg"
              />

              <div className="flex-1">
                <Link
                  to={`/product/${item._id}`}
                  className="font-medium hover:underline"
                >
                  {item.name}
                </Link>

                <p className="text-sm text-gray-400 mt-1">{item.brand}</p>
                <p className="font-semibold mt-2">₹ {formatINR(item.price)}</p>

                <div className="mt-3 flex items-center gap-4">
                  <PremiumSelectModal
                    value={item.qty}
                    onChange={(val) => updateQtyHandler(item, Number(val))}
                    options={[
                      ...Array(Math.min(item.countInStock, 2)).keys()
                    ].map((x) => ({
                      label: `${x + 1}`,
                      value: x + 1,
                    }))}
                    
                    label="Qty"
                    direction="up"
                  />

                  <button
                    onClick={() => removeHandler(item._id)}
                    className="text-red-400 hover:text-red-500"
                    aria-label="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="bg-[#1A1A1A] p-6 rounded-xl h-fit sticky top-24">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

          <div className="flex justify-between text-sm mb-2">
            <span>Items ({totalQty})</span>
            <span>₹ {formatINR(itemsPrice.toFixed(2))}</span>
          </div>

          <button onClick={checkoutHandler} className="btn-primary">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </section>
  );
};

export default Cart;
