import { useMemo } from "react";
import Slider from "react-slick";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

import Message from "../../components/Message";
import { useGetTopProductsQuery } from "../../redux/api/productApiSlice";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { formatINR } from "../../Utils/format";

// ----------------------------------
// Premium Arrows
// ----------------------------------
const Arrow = ({ onClick, direction = "right" }) => {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      onClick={onClick}
      type="button"
      className="
        absolute top-7 z-40
        h-12 w-12
        rounded-2xl
        border border-white/12
        bg-black/25
        backdrop-blur-2xl
        flex items-center justify-center
        text-white/85
        shadow-none
        transition-all duration-200
        hover:bg-white/10 hover:border-white/25
        active:scale-[0.96]
      "
      style={direction === "left" ? { left: 18 } : { right: 18 }}
      aria-label={direction === "left" ? "Previous" : "Next"}
    >
      <Icon size={20} />
    </button>
  );
};

const ProductCarousel = ({ products: productsProp }) => {
  const { data: apiProducts, isLoading, error } = useGetTopProductsQuery();

  const products = useMemo(() => {
    if (
      productsProp &&
      Array.isArray(productsProp) &&
      productsProp.length > 0
    ) {
      return productsProp;
    }
    return apiProducts || [];
  }, [productsProp, apiProducts]);

  const settings = {
    dots: false,
    infinite: products.length > 1,
    speed: 760,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: products.length > 1,
    autoplay: products.length > 1,
    autoplaySpeed: 4200,
    pauseOnHover: true,

    // ✅ helps click inside slick
    draggable: true,
    swipeToSlide: true,
    touchThreshold: 12,
    focusOnSelect: false,

    nextArrow: <Arrow direction="right" />,
    prevArrow: <Arrow direction="left" />,
  };

  // if using API and still loading
  if (!productsProp && isLoading) return null;

  if (!productsProp && error) {
    return (
      <Message variant="danger">{error?.data?.message || error.error}</Message>
    );
  }

  if (!products.length) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/2 p-10 text-center">
        <p className="text-sm text-text-muted">
          No featured products found. Add products with curated brands.
        </p>
      </div>
    );
  }

  return (
    <section className="w-full">
      {/* 🔥 PREMIUM slick overrides */}
      <style>{`
        .slick-slider { overflow: visible; }
        .slick-list { border-radius: 24px; overflow: hidden; }
        .slick-track { display: flex; }
        .slick-slide { height: auto; }
        .slick-slide > div { height: 100%; }
      `}</style>

      <Slider {...settings}>
        {products.map((product) => (
          <div key={product._id} className="h-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.988 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="
                relative h-[420px] min-h-[420px]
                rounded-3xl overflow-hidden
                border border-white/10
                bg-black
                group
              "
            >
              {/* Image */}
              <img
                src={product.image}
                alt={product.name}
                className="
                  absolute inset-0
                  w-full h-full
                  object-cover object-center
                  scale-[1.04]
                  brightness-[1.08]
                  contrast-[1.10]
                  saturate-[1.18]
                  transition-transform duration-1400
                  group-hover:scale-[1.10]
                "
              />

              {/* ✅ Overlays must NOT block clicks */}
              <div className="pointer-events-none absolute inset-0 bg-black/10" />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/75 via-black/28 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(255,215,140,0.22),transparent_60%)]" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(34,211,238,0.12),transparent_60%)]" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.55)_100%)]" />

              {/* Content (must be above overlays) */}
              <div className="absolute inset-0 z-20 flex flex-col justify-center px-8 py-9 max-w-xl">
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="
                    text-3xl md:text-[36px]
                    font-semibold text-white
                    leading-tight
                    drop-shadow-[0_30px_120px_rgba(0,0,0,0.85)]
                    mb-4
                  "
                >
                  {product.name}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.06 }}
                  className="text-sm text-white/72 leading-relaxed line-clamp-2 mb-7"
                >
                  {product.description}
                </motion.p>

                {/* Price + rating */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.12 }}
                  className="flex items-center gap-6 mb-8"
                >
                  <span className="text-2xl font-semibold text-white">
                    ₹ {formatINR(product.price)}
                  </span>

                  <span className="text-sm text-white/60">
                    ⭐ {product.rating?.toFixed(1) || "0.0"} ·{" "}
                    {product.numReviews || 0} reviews
                  </span>
                </motion.div>

                {/* CTA */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.18 }}
                >
                  <Link
                    to={`/product/${product._id}`}
                    className="
                      inline-flex w-fit items-center justify-center
                      rounded-2xl
                      bg-cyan-400
                      px-9 py-3.5
                      text-sm font-semibold text-slate-950
                      shadow-none
                      transition-all duration-200
                      hover:bg-cyan-300
                      active:scale-[0.98]
                    "
                  >
                    Explore Product →
                  </Link>

                  <p className="mt-3 text-[11px] text-white/35">
                    Premium curated • Fast delivery • Smooth checkout
                  </p>
                </motion.div>
              </div>

              {/* Bottom Shine */}
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 bg-linear-to-t from-black/35 to-transparent" />

              {/* Border ring */}
              <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/10" />
            </motion.div>
          </div>
        ))}
      </Slider>
    </section>
  );
};

export default ProductCarousel;
