import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PremiumSelectModal = ({
  label = "Select",
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  const activeOption = useMemo(() => {
    return options.find((o) => o.value === value);
  }, [options, value]);

  // ESC close
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock scroll when open
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const openSelect = () => {
    if (disabled) return;
    setOpen(true);
  };

  return (
    <>
      {/* Label */}
      {label ? (
        <p className="mb-2 text-xs font-semibold text-text-muted">{label}</p>
      ) : null}

      {/* Button */}
      <button
        ref={btnRef}
        type="button"
        onClick={openSelect}
        disabled={disabled}
        className={`
          w-full
          flex items-center justify-between gap-3
          rounded-xl
          border border-white/10
          bg-bg-elevated
          px-4 py-3
          text-sm font-semibold
          text-white
          shadow-soft
          transition-all duration-200
          hover:border-white/20 hover:bg-white/5
          focus:outline-none focus:ring-2 focus:ring-cyan-400/40
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <span className="truncate">
          {activeOption?.label || (
            <span className="text-text-muted">{placeholder}</span>
          )}
        </span>

        <ChevronDown size={16} className="text-text-muted" />
      </button>

      {/* Dropdown Modal */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-9998 bg-black/50 backdrop-blur-md"
              />

              {/* Panel */}
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.98 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="
                  fixed left-1/2 top-1/2 z-9999
                  w-[92vw] max-w-lg
                  -translate-x-1/2 -translate-y-1/2
                  overflow-hidden
                  rounded-2xl
                  border border-white/10
                  bg-[#0b1220]/85
                  backdrop-blur-xl
                  shadow-[0_30px_90px_rgba(0,0,0,0.7)]
                "
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {label || "Select"}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      Choose one option
                    </p>
                  </div>

                  <button
                    onClick={() => setOpen(false)}
                    className="
                      flex h-9 w-9 items-center justify-center
                      rounded-xl
                      border border-white/10
                      bg-white/5
                      text-text-muted
                      transition-all
                      hover:bg-white/10 hover:text-white
                    "
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Options */}
                <div className="max-h-[360px] overflow-auto p-2">
                  {options.map((opt) => {
                    const isActive = opt.value === value;

                    return (
                      <button
                        key={opt.value}
                        onClick={() => {
                          onChange(opt.value);
                          setOpen(false);
                        }}
                        className={`
                          w-full
                          flex items-center justify-between
                          rounded-xl
                          px-4 py-3
                          text-sm font-semibold
                          transition-all
                          ${
                            isActive
                              ? "bg-cyan-400 text-slate-950 shadow-[0_10px_40px_rgba(34,211,238,0.18)]"
                              : "text-white/85 hover:bg-white/5 hover:text-white"
                          }
                        `}
                      >
                        <span>{opt.label}</span>
                        {isActive && <Check size={18} />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default PremiumSelectModal;
