import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import Loader from "../components/Loader";
import Message from "../components/Message";
import Header from "../components/Header";
import ProductCard from "./Products/ProductCard";

import { useGetHomeSpecialQuery } from "../redux/api/productApiSlice";

const Home = () => {
  const { keyword } = useParams();
  const isSearchMode = Boolean(keyword);

  const {
    data: special = [],
    isLoading,
    error,
  } = useGetHomeSpecialQuery(undefined, { skip: isSearchMode });

  return (
    <>
      {!keyword && <Header />}
      {/* Brand Partnership Spotlight (LG+) */}



      <div className="min-h-screen pl-[76px]">
        <section className="mx-auto w-full max-w-7xl px-6 pt-6 pb-16">
          {isSearchMode ? (
            <div className="rounded-2xl border border-white/10 bg-bg-elevated p-10 shadow-soft text-center">
              <h2 className="text-xl font-semibold text-text-primary text-white-100">
                Search is active
              </h2>
              <p className="mt-2 text-sm text-text-muted text-white-100">
                Curated homepage is hidden while searching.
              </p>

              <div className="mt-6">
                <Link
                  to="/"
                  className="
                    inline-flex items-center justify-center
                    rounded-2xl border border-white/10
                    bg-white/3 px-6 py-3
                    text-sm font-semibold text-text-secondary
                    transition-all duration-200
                    hover:bg-white/6 hover:text-white hover:shadow-lift
                    active:scale-[0.98]
                  "
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : isLoading ? (
            <div className="flex justify-center py-24">
              <Loader />
            </div>
          ) : error ? (
            <Message variant="danger">
              {error?.data?.message || error.error}
            </Message>
          ) : (
            <>
              {/* SPECIAL COLLECTION */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mb-10"
              >
                <h2 className="text-2xl font-bold text-text-primary tracking-tight">
                  Special Collection
                </h2>
                <p className="mt-2 text-sm text-text-muted max-w-2xl">
                  Premium picks curated for a clean, luxury shopping experience.
                </p>
              </motion.div>

              {special.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/3 p-10 text-center">
                  <h3 className="text-lg font-semibold text-text-primary">
                    Nothing to show yet
                  </h3>
                  <p className="mt-2 text-sm text-text-muted">
                    Add products in your curated brand list and they’ll appear
                    here automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {special.map((p) => (
                    <motion.div
                      key={p._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    >
                      <ProductCard p={p} />
                    </motion.div>
                  ))}
                </div>
              )}

              {/* SHOP ALL CTA */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mt-14 flex flex-col items-center gap-3"
              >
                <Link
                  to="/shop"
                  className="
                    inline-flex items-center justify-center
                    rounded-2xl
                    bg-cyan-400 px-10 py-3
                    text-sm font-semibold text-slate-950
                    shadow-[0_18px_60px_rgba(34,211,238,0.25)]
                    transition-all duration-200
                    hover:bg-cyan-300 hover:shadow-[0_22px_80px_rgba(34,211,238,0.30)]
                    active:scale-[0.98]
                  "
                >
                  Shop All Products →
                </Link>

                <span className="text-[11px] text-white/35">
                 Premium brands • Luxury vibes
                </span>
              </motion.div>
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default Home;
