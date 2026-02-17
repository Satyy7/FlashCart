import { Link } from "react-router-dom";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/features/cart/cartSlice";
import { toast } from "react-toastify";
import HeartIcon from "./HeartIcon";
import { formatINR } from "../../Utils/format";


const ProductCard = ({ p }) => {
  const dispatch = useDispatch();

  const addToCartHandler = (product, qty) => {
    dispatch(addToCart({ ...product, qty }));
    toast.success("Added to cart", { autoClose: 1500 });
  };

  return (
    <div
      className="
        group relative
        w-full max-w-[300px]
        overflow-hidden
        rounded-xl
        border border-white/10
        bg-bg-elevated
        shadow-soft
        transition-all duration-300 ease-premium
        hover:-translate-y-1
        hover:border-white/20
        hover:shadow-lift
      "
    >
      {/* Image */}
      <div className="relative">
        <Link to={`/product/${p._id}`}>
          <div
            className="
              bg-white/5
              p-3
            "
          >
            <img
              src={p.image}
              alt={p.name}
              className="
                h-[150px] w-full object-cover
                transition-transform duration-300
                group-hover:scale-[1.03]
              "
              loading="lazy"
            />
          </div>
        </Link>

        {/* Wishlist */}
        <div className="absolute right-2 top-2">
          <HeartIcon product={p} />
        </div>
      </div>

      {/* Content */}
      <div className="px-3 pb-3 pt-2">
        <Link to={`/product/${p._id}`}>
          <h3
            className="
              text-sm font-semibold
              text-text-primary
              line-clamp-1
              transition-colors
              group-hover:text-cyan-300
            "
          >
            {p.name}
          </h3>
        </Link>

        {/* Brand */}
        {p?.brand && (
          <p className="mt-0.5 text-[11px] text-text-muted line-clamp-1">
            {p.brand}
          </p>
        )}

        {/* Price + CTA */}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-base font-semibold text-text-primary">
            ₹ {formatINR(p.price)}
          </span>

          <button
            onClick={() => addToCartHandler(p, 1)}
            className="
              flex items-center justify-center
              rounded-lg
              border border-white/10
              bg-white/5
              px-3 py-2
              text-text-primary
              transition-all duration-200
              hover:border-cyan-400/40
              hover:bg-cyan-400
              hover:text-slate-950
              active:scale-95
            "
            aria-label="Add to cart"
          >
            <AiOutlineShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
