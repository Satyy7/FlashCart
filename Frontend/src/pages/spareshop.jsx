import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, X, Sparkles, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useGetFilteredProductsQuery } from "../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../redux/api/categoryApiSlice";
import { setCategories, setChecked } from "../redux/features/shop/shopSlice";

import PremiumSelect from "../components/PremiumSelect";
import Loader from "../components/Loader";
import ProductCard from "./Products/ProductCard";
import ApplePriceRangeSlider from "../components/ApplePriceRangeSlider";

// -----------------------------
// Helpers
// -----------------------------
const normalize = (str) =>
  (str || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

const Shop = () => {
  const dispatch = useDispatch();
  const { checked } = useSelector((state) => state.shop);

  const { data: categories } = useFetchCategoriesQuery();
  const { data: products = [], isLoading } = useGetFilteredProductsQuery({
    checked,
  });

  const navigate = useNavigate();

  
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);


  // ----------------------------
  // Sort Options
  // ----------------------------
  const sortOptions = [
    { value: "latest", label: "Latest" },
    { value: "priceLow", label: "Price: Low → High" },
    { value: "priceHigh", label: "Price: High → Low" },
  ];

  // ----------------------------
  // UI States
  // ----------------------------
  const [sortBy, setSortBy] = useState("latest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // ✅ NEW: Search state
  const [search, setSearch] = useState("");

  // price range
  const [priceRange, setPriceRange] = useState([0, 200000]);

  // ----------------------------
  // Save categories into redux
  // ----------------------------
  useEffect(() => {
    if (categories) dispatch(setCategories(categories));
  }, [categories, dispatch]);

  // ----------------------------
  // Derive min/max from products
  // ----------------------------
  const derivedPriceBounds = useMemo(() => {
    if (!products.length) return { min: 0, max: 200000 };

    const prices = products.map((p) => Number(p.price) || 0);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [products]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (search.trim().length > 0) {
        try {
          const res = await fetch(
            `http://localhost:5000/api/products/autocomplete?q=${search}`
          );
          const data = await res.json();
          setSuggestions(data);
          setShowDropdown(true);
        } catch (err) {
          console.error("Autocomplete error:", err);
        }
      } else {
        setSuggestions([]);
        setShowDropdown(false);
      }
    }, 300);
  
    return () => clearTimeout(timer);
  }, [search]);
  

  // Reset price range when products change
  useEffect(() => {
    setPriceRange([derivedPriceBounds.min, derivedPriceBounds.max]);
  }, [derivedPriceBounds.min, derivedPriceBounds.max]);

  // ----------------------------
  // Toggle category
  // ----------------------------
  const toggleCategory = (id) => {
    const isChecked = checked.includes(id);

    dispatch(
      setChecked(isChecked ? checked.filter((c) => c !== id) : [...checked, id])
    );
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/shop?search=${search}`);
      setShowDropdown(false);
    }
  };
  
  const handleSuggestionClick = (item) => {
    setSearch(item);
    navigate(`/shop?search=${item}`);
    setShowDropdown(false);
  };
  

  // ----------------------------
  // Final filtered + sorted list
  // ----------------------------
  const finalProducts = useMemo(() => {
    let list = [...products];

    // Price filter
    list = list.filter((p) => {
      const price = Number(p.price) || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // ✅ Search filter
    const q = normalize(search);
    if (q.length > 0) {
      list = list.filter((p) => {
        const name = normalize(p.name);
        const brand = normalize(p.brand);
        const desc = normalize(p.description);
        return (
          name.includes(q) ||
          brand.includes(q) ||
          desc.includes(q)
        );
      });
    }

    // Sorting
    if (sortBy === "priceLow") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "priceHigh") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      // latest
      if (list[0]?.createdAt) {
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else {
        // fallback using Mongo _id
        list.sort((a, b) => (b._id || "").localeCompare(a._id || ""));
      }
    }

    return list;
  }, [products, priceRange, sortBy, search]);

  // ----------------------------
  // QUICK CHIPS (FAST FILTERS)
  // ----------------------------
  const quickChips = useMemo(() => {
    const normalizeLocal = (str) =>
      (str || "")
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[-–—_]/g, " ")
        .replace(/\s+/g, " ");

    const map = new Map();
    categories?.forEach((c) => map.set(normalizeLocal(c.name), c));

    const wanted = [
      "beauty & personal care",
      "Fashion - Men",
      "Fashion - Women",
      "footwear",
    ];

    const final = [];

    for (let w of wanted) {
      const found = map.get(normalizeLocal(w));
      if (found) final.push(found);
    }

    return final;
  }, [categories]);

  const clearAllFilters = () => {
    dispatch(setChecked([]));
    setPriceRange([derivedPriceBounds.min, derivedPriceBounds.max]);
    setSortBy("latest");
    setSearch(""); // ✅ also clear search
  };

  const [showSticky, setShowSticky] = useState(true);
  const [shrinkSticky, setShrinkSticky] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;

      if (y <= 90) setShowSticky(true);
      else setShowSticky(false);

      if (y > 20) setShrinkSticky(true);
      else setShrinkSticky(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-screen pl-[76px]">
      <div className="mx-auto w-full max-w-7xl px-6 pt-8 pb-14">
        {/* ===========================
            STICKY TOP BAR (iOS STYLE)
        ============================ */}
        <motion.div
          animate={{
            opacity: showSticky ? 1 : 0,
            y: showSticky ? 0 : -30,
            scale: showSticky ? (shrinkSticky ? 0.97 : 1) : 0.96,
            pointerEvents: showSticky ? "auto" : "none",
          }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="sticky top-3 z-30 mx-auto w-[94%] max-w-[740px] justify-center"
        >
          <div
            className={`
              rounded-3xl
              border border-white/10
              bg-[#071021]/55
              backdrop-blur-2xl
              shadow-[0_25px_90px_rgba(0,0,0,0.55)]
              transition-all duration-300
              ${shrinkSticky ? "px-4 py-3" : "px-5 py-4"}
            `}
          >
            {/* Top Row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Left */}
              <div className="text-center sm:text-left">
                <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
                  Shop
                </h1>
                {/* <p className="mt-1 text-xs sm:text-sm text-text-muted">
                  Grab your Quick Chips!
                </p> */}
              </div>

              {/* Right */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center sm:justify-end gap-3 w-full sm:w-auto">
                
                {/* Filters button */}
                <button
                  onClick={() => setFiltersOpen(true)}
                  className="
                    inline-flex items-center justify-center gap-2
                    rounded-xl
                    border border-white/10
                    bg-white/3
                    px-4 py-2
                    text-sm font-semibold text-white
                    transition-all duration-200
                    hover:bg-white/6
                    hover:border-white/20
                    active:scale-[0.98]
                  "
                >
                  <SlidersHorizontal size={16} />
                  Filters
                </button>

                {/* ✅ Search Bar (IN BETWEEN) */}
                <div className="relative w-full sm:w-[220px]">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search...  (Ex: Dress)"
                    className="
                      w-full
                      rounded-xl
                      border border-white/10
                      bg-white/3
                      pl-9 pr-9
                      py-2
                      text-sm
                      text-white
                      placeholder:text-white/35
                      outline-none
                      transition-all
                      focus:border-cyan-400/50
                      focus:bg-white/5
                    "
                  />
                  {showDropdown && suggestions.length > 0 && (
  <div className="absolute mt-1 w-full bg-[#1A1A1A] border border-white/10 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
    {suggestions.map((item, index) => (
      <div
        key={index}
        onClick={() => handleSuggestionClick(item)}
        className="px-4 py-2 text-sm text-white hover:bg-white/10 cursor-pointer transition"
      >
        {item}
      </div>
    ))}
  </div>
)}


                  {/* clear button */}
                  {search.trim().length > 0 && (
                    <button
                      onClick={() => setSearch("")}
                      className="
                        absolute right-2 top-1/2 -translate-y-1/2
                        h-7 w-7
                        rounded-lg
                        border border-white/10
                        bg-white/5
                        flex items-center justify-center
                        text-white/70
                        hover:bg-white/10 hover:text-white
                        transition-all
                      "
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Sort */}
                <PremiumSelect
                  label="Sort"
                  value={sortBy}
                  onChange={setSortBy}
                  options={sortOptions}
                />
              </div>
            </div>

            {/* QUICK CHIPS */}
            <div
              className={`mt-4 flex flex-col items-center gap-3 ${
                shrinkSticky ? "mt-3" : ""
              }`}
            >
              {/* <div
                className="
                  flex w-full gap-2 overflow-x-auto
                  sm:flex-wrap sm:justify-center
                  pb-1
                  scrollbar-hide
                  rounded-2xl
                  border border-white/10
                  bg-white/2
                  px-4 py-3
                  shadow-soft
                  backdrop-blur-xl
                "
              >
                {quickChips.map((c) => {
                  const active = checked.includes(c._id);

                  return (
                    <button
                      key={c._id}
                      onClick={() => toggleCategory(c._id)}
                      className={`
                        shrink-0
                        inline-flex items-center gap-2
                        rounded-full
                        px-4 py-2
                        text-sm font-semibold
                        border
                        transition-all duration-200
                        ${
                          active
                            ? "bg-cyan-400 text-slate-950 border-cyan-400 shadow-[0_10px_25px_rgba(34,211,238,0.25)]"
                            : "bg-white/3 text-text-secondary border-white/10 hover:bg-white/6 hover:text-white"
                        }
                      `}
                    >
                      {active && <Sparkles size={14} />}
                      {c.name}
                    </button>
                  );
                })}
              </div> */}

              {/* Clear All */}
              {(checked.length > 0 ||
                search.trim().length > 0 ||
                priceRange[0] !== derivedPriceBounds.min ||
                priceRange[1] !== derivedPriceBounds.max ||
                sortBy !== "latest") && (
                <button
                  onClick={clearAllFilters}
                  className="
                    rounded-full
                    px-5 py-2
                    text-sm font-semibold
                    border border-white/10
                    bg-white/2
                    text-text-muted
                    transition-all
                    hover:bg-white/6 hover:text-white
                  "
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ===========================
            PRODUCTS HEADER
        ============================ */}
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-text-primary">Products</h2>
          <p className="text-sm text-text-muted">
            Showing {finalProducts.length} items
          </p>
        </div>

        {/* ===========================
            PRODUCTS GRID
        ============================ */}
        <div className="mt-6">
          {finalProducts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/2 p-10 text-center">
              <h3 className="text-lg font-semibold text-text-primary">
                No products found
              </h3>
              <p className="mt-2 text-sm text-text-muted">
                Try removing filters, clearing search, or expanding price range.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {finalProducts.map((p) => (
                <ProductCard key={p._id} p={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===========================
          FILTER DRAWER (PREMIUM)
      ============================ */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />

            {/* Drawer */}
            <motion.aside
              initial={{ x: 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 60, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="
                fixed right-0 top-0 z-50 h-full w-full sm:w-[420px]
                border-l border-white/10
                bg-[#070b14]/80
                backdrop-blur-2xl
                shadow-[0_30px_120px_rgba(0,0,0,0.65)]
                p-6
                overflow-y-auto
              "
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Filters</h3>
                  <p className="text-sm text-text-muted mt-1">
                    Refine your search without scrolling.
                  </p>
                </div>

                <button
                  onClick={() => setFiltersOpen(false)}
                  className="
                    h-10 w-10
                    rounded-xl
                    border border-white/10
                    bg-white/3
                    flex items-center justify-center
                    text-white/80
                    transition-all
                    hover:bg-white/6 hover:text-white
                  "
                >
                  <X size={18} />
                </button>
              </div>

              {/* Categories */}
              <div className="mt-7">
                <h4 className="text-sm font-semibold text-text-primary mb-3">
                  Categories
                </h4>

                <div className="flex flex-wrap gap-2">
                  {categories?.map((c) => {
                    const active = checked.includes(c._id);

                    return (
                      <button
                        key={c._id}
                        onClick={() => toggleCategory(c._id)}
                        className={`
                          rounded-full
                          px-4 py-2
                          text-sm font-semibold
                          border transition-all
                          ${
                            active
                              ? "bg-cyan-400 text-slate-950 border-cyan-400"
                              : "bg-white/3 text-text-secondary border-white/10 hover:bg-white/6 hover:text-white"
                          }
                        `}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="mt-8 rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-soft">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-text-primary">
                    Price Range
                  </h2>

                  <button
                    onClick={() =>
                      setPriceRange([
                        derivedPriceBounds.min,
                        derivedPriceBounds.max,
                      ])
                    }
                    className="
                      rounded-xl border border-white/10
                      bg-white/3 px-4 py-2
                      text-xs font-semibold text-text-secondary
                      transition-all
                      hover:bg-white/6 hover:text-white
                    "
                  >
                    Reset
                  </button>
                </div>

                <ApplePriceRangeSlider
                  min={derivedPriceBounds.min}
                  max={derivedPriceBounds.max}
                  value={priceRange}
                  onChange={setPriceRange}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shop;

