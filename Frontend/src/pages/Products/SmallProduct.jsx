import { Link } from "react-router-dom";
import HeartIcon from "./HeartIcon";
import { formatINR } from "../../Utils/format";

const SmallProduct = ({ product }) => {
  return (
    <div
      className="
        group
        w-[190px] sm:w-[210px]
        overflow-hidden
        rounded-2xl
        border border-white/10
        bg-linear-to-b from-[#0f1115] to-[#0b0d10]
        shadow-[0_10px_40px_rgba(0,0,0,0.45)]
        transition-all duration-500 ease-out
        hover:-translate-y-1.5
        hover:border-white/20
        hover:shadow-[0_25px_70px_rgba(0,0,0,0.65)]
      "
    >
      {/* Image */}
      <div className="relative">
      <Link to={`/product/${product._id}`}>
      <div className="relative overflow-hidden rounded-t-2xl bg-black/30 h-[190px]">
  <img
    src={product.image}
    alt={product.name}
    className="
      w-full h-full object-cover object-center block
      transition-transform duration-500
      group-hover:scale-[1.06]
    "
    loading="lazy"
  />

  {/* Subtle gradient overlay */}
  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent opacity-70" />
</div>

</Link>


        {/* Heart */}
        <div className="absolute right-3 top-3">
          <HeartIcon product={product} />
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-4 pt-3">
        {/* Brand - subtle */}
        <p className="text-[10px] uppercase tracking-[0.25em] text-white/50 mb-1">
          {product.brand}
        </p>

        {/* Product Name */}
        <Link to={`/product/${product._id}`}>
          <h2
            className="
              text-sm font-medium
              text-white
              leading-snug
              line-clamp-2
              transition-colors duration-300
              group-hover:text-white/80
            "
          >
            {product.name}
          </h2>
        </Link>

        {/* Price & CTA */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">
            ₹ {formatINR(product.price)}
          </span>

          <Link
            to={`/product/${product._id}`}
            className="
              text-[11px] uppercase tracking-wider
              text-white/60
              transition-all duration-300
              group-hover:text-white
            "
          >
            Explore →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SmallProduct;
