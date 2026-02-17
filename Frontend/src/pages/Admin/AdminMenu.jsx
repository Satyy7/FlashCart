import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Menu } from "lucide-react";

const menuItems = [
  { label: "Dashboard", to: "/admin/dashboard" },
  { label: "Create Category", to: "/admin/categorylist" },
  { label: "Create Product", to: "/admin/productlist" },
  { label: "All Products", to: "/admin/allproductslist" },
  { label: "Manage Users", to: "/admin/userlist" },
  { label: "Manage Orders", to: "/admin/orderlist" },
];

const AdminMenu = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // ✅ Close on ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsMenuOpen((prev) => !prev)}
        className="
          fixed top-5 right-5 z-999
          flex h-11 w-11 items-center justify-center
          rounded-2xl
          border border-cyan-400/25
          bg-bg-elevated/90
          text-cyan-300
          shadow-soft
          transition-all duration-200 ease-out
          hover:border-cyan-400/50
          hover:bg-white/5
          active:scale-[0.96]
          focus:outline-none focus:ring-2 focus:ring-cyan-400/30
        "
        aria-label="Toggle admin menu"
      >
        {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="
                fixed inset-0 z-998
                bg-black/45 backdrop-blur-md
              "
            />

            {/* Panel */}
            <motion.aside
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="
                fixed right-5 top-[72px] z-999
                w-[320px]
                overflow-hidden
                rounded-3xl
                border border-white/10
                bg-bg-elevated/95
                p-4
                shadow-[0_30px_90px_rgba(0,0,0,0.55)]
              "
            >
              {/* Header */}
              <div className="mb-3">
                <p className="text-sm font-semibold text-text-primary">
                  Admin Panel
                </p>
                <p className="text-xs text-text-muted">
                  Manage products, orders and customers
                </p>
              </div>

              {/* Links */}
              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) =>
                      `
                        group block rounded-2xl px-4 py-3 text-sm
                        transition-all duration-200 ease-out
                        ${
                          isActive
                            ? "bg-cyan-400/12 text-cyan-200 border border-cyan-400/20"
                            : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                        }
                      `
                    }
                  >
                    <span className="flex items-center justify-between">
                      {item.label}
                      <span className="opacity-0 transition-all group-hover:opacity-100 text-cyan-300">
                        →
                      </span>
                    </span>
                  </NavLink>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AdminMenu;
