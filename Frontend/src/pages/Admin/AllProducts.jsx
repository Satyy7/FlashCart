import { Link } from "react-router-dom";
import moment from "moment";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useAllProductsQuery } from "../../redux/api/productApiSlice";
import AdminMenu from "./AdminMenu";
import Loader from "../../components/Loader";
import Message from "../../components/Message";

const AllProducts = () => {
  const { data: products = [], isLoading, isError } = useAllProductsQuery();

  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;

    return products.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      const category = (p.category?.name || p.category || "").toLowerCase();

      return name.includes(q) || desc.includes(q) || category.includes(q);
    });
  }, [products, search]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="px-6 py-6 xl:ml-16">
        <Message variant="error">Failed to load products.</Message>
      </div>
    );
  }

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-lg font-semibold text-text-primary">
            All Products
            <span className="ml-2 text-sm text-text-muted">
              ({filteredProducts.length})
            </span>
          </h1>

          {/* Search */}
          <div className="w-full sm:w-[320px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="
                w-full rounded-lg border border-white/10
                bg-bg-elevated px-4 py-2
                text-sm text-text-primary
                placeholder:text-text-muted
                outline-none transition
                focus:border-white/20
              "
            />
          </div>
        </div>

        {/* Product List */}
        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-bg-elevated p-6 text-center">
              <p className="text-sm text-text-muted">
                No products found for{" "}
                <span className="text-text-primary font-medium">
                  "{search}"
                </span>
              </p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="
                  flex flex-col gap-4 rounded-lg
                  bg-bg-elevated p-4 shadow-soft
                  sm:flex-row
                "
              >
                {/* Image */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-24 w-24 rounded-md object-cover"
                />

                {/* Content */}
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-base font-medium text-text-primary">
                        {product.name}
                      </h2>
                      <span className="text-xs text-text-muted">
                        {moment(product.createdAt).format("MMM DD, YYYY")}
                      </span>
                    </div>

                    <p className="text-sm text-text-secondary line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text-primary">
                      ₹ {product.price}
                    </span>

                    <Link
                      to={`/admin/product/update/${product._id}`}
                      className="btn-primary"
                    >
                      Update <span className="text-xs">→</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </>
  );
};

export default AllProducts;
