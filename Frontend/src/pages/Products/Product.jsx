import { Link } from "react-router-dom";
import HeartIcon from "./HeartIcon";
import { formatINR } from "../../Utils/format";

const Product = ({ product }) => {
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
        <Link to={`/product/${product._id}`}>
          <div className="bg-white/3 p-3">
            <img
              src={product.image}
              alt={product.name}
              className="
                h-[150px] w-full object-cover
                transition-transform duration-300
                group-hover:scale-[1.03]
              "
              loading="lazy"
            />
          </div>
        </Link>

        {/* ❤️ FAVORITES */}
        <div
          className="absolute right-2 top-2"
          onClick={(e) => e.stopPropagation()}
        >
          <HeartIcon product={product} />
        </div>
      </div>

      {/* Content */}
      <div className="px-3 pb-3 pt-2">
        <Link to={`/product/${product._id}`}>
          <h2
            className="
              text-sm font-semibold
              text-text-primary
              line-clamp-1
              transition-colors
              group-hover:text-cyan-300
            "
          >
            {product.name}
          </h2>
        </Link>

        {/* Price + View */}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-base font-semibold text-text-primary">
            ₹ {formatINR(product.price)}
          </span>

          {/* Premium view link */}
          <Link
            to={`/product/${product._id}`}
            className="
              inline-flex items-center gap-1
              text-xs font-semibold
              text-cyan-300/90
              transition-all duration-200
              hover:text-cyan-200
              active:text-cyan-400
            "
          >
            View
            <span className="transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Product;
