import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import Loader from "./Loader";
import Message from "./Message";

import SmallProduct from "../pages/Products/SmallProduct";
import ProductCarousel from "../pages/Products/ProductCarousel";

import imag from "../components/mai/mv.jpg";

import {
  useGetHomeTop4Query,
  useGetHomeCarouselQuery,
} from "../redux/api/productApiSlice";

const Header = () => {
  const {
    data: top4Products = [],
    isLoading: loadingTop4,
    error: errorTop4,
  } = useGetHomeTop4Query();

  const {
    data: carouselProducts = [],
    isLoading: loadingCarousel,
    error: errorCarousel,
  } = useGetHomeCarouselQuery();

  const isLoading = loadingTop4 || loadingCarousel;
  const error = errorTop4 || errorCarousel;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Message variant="danger">
          Something went wrong. Please try again.
        </Message>
      </div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative w-full px-6 lg:px-12 py-10"
    >
      {/* Background premium radial */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(34,211,238,0.12),transparent_55%)]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col xl:flex-row gap-10">
          {/* LEFT */}
          <div className="hidden xl:block w-full xl:w-[45%]">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-text-primary">
                Featured Picks
              </h2>
              <p className="text-sm text-text-muted mt-1">
                Highest rated luxury selections.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {top4Products.map((product, idx) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    ease: "easeOut",
                    delay: idx * 0.06,
                  }}
                >
                  <SmallProduct product={product} />
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div className="w-full xl:w-[55%]">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-text-primary">
                Premium Spotlight
              </h2>
              <p className="text-sm text-text-muted mt-1">
                A curated cinematic selection from our luxury catalog.
              </p>
            </div>

            {/* Carousel */}
            <div
              className="
                rounded-3xl
                border border-white/10
                bg-bg-elevated
                shadow-[0_25px_90px_rgba(0,0,0,0.55)]
                overflow-hidden
              "
            >
              <ProductCarousel products={carouselProducts} />
            </div>

            {/* Brand Partnership (ONLY below carousel) */}
            <div className="mt-6 hidden lg:block">
              <div
                className="
                  relative overflow-hidden
                  rounded-3xl
                  border border-white/10
                  bg-white/3
                  backdrop-blur-xl
                  shadow-none
                "
              >
                {/* Background image */}
                <div className="absolute inset-0">
                  <img
                    src={imag}
                    alt="Brand Partnership"
                    className="h-full w-full object-cover object-center opacity-60"
                  />

                  <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/45 to-transparent" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(34,211,238,0.10),transparent_55%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,215,140,0.12),transparent_60%)]" />
                </div>

                {/* Content */}
                <div className="relative p-7">
                  <p className="text-[11px] uppercase tracking-[0.35em] text-white/55">
                    New Partnership
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold text-white leading-tight">
                    Introducing{" "}
                    <span className="text-cyan-300">Maison Velmora</span>
                  </h3>

                  <p className="mt-2 text-sm text-white/70 max-w-lg leading-relaxed">
                    We’ve partnered with Maison Velmora to bring limited-edition
                    luxury accessories — crafted with heritage materials and
                    modern precision.
                  </p>

                  <div className="mt-5 flex items-center gap-4">
                    <Link
                      to="/shop"

                      className="
                        inline-flex items-center justify-center
                        rounded-2xl
                        bg-cyan-400
                        px-6 py-3
                        text-sm font-semibold text-slate-950
                        transition-colors duration-200
                        hover:bg-cyan-300
                        active:scale-[0.98]
                      "
                    >
                      Explore the Drop →
                    </Link>

                    <span className="text-xs text-white/45">
                      Limited • Premium curated • Verified authenticity
                    </span>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Header;
