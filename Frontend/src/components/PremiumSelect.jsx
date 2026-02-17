import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

const PremiumSelect = ({ value, onChange, options = [], label = "Sort" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const activeOption = options.find((o) => o.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* BACKDROP BLUR */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-md"
        />
      )}

      <div className="relative z-50" ref={ref}>
        {/* Button */}
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="
            flex items-center gap-3
            rounded-xl
            border border-white/10
            bg-white/3
            px-4 py-2
            text-sm font-semibold text-white
            shadow-soft
            transition-all duration-200
            hover:bg-white/5
            hover:border-white/20
            active:scale-[0.99]
          "
        >
          <span className="text-text-muted font-medium">{label}</span>
          <span className="text-white">{activeOption?.label || "Select"}</span>

          <ChevronDown
            size={16}
            className={`ml-1 text-text-muted transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {open && (
          <div
            className="
              absolute right-0 z-50 mt-3 w-[240px]
              overflow-hidden
              rounded-2xl
              border border-white/10
              bg-[#0f172a]/80
              backdrop-blur-xl
              shadow-[0_20px_60px_rgba(0,0,0,0.55)]
            "
          >
            {options.map((opt) => {
              const active = opt.value === value;

              return (
                <button
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`
                    w-full text-left
                    px-4 py-3
                    text-sm font-semibold
                    transition-all
                    ${
                      active
                        ? "bg-cyan-400 text-slate-950"
                        : "text-white/80 hover:bg-white/6 hover:text-white"
                    }
                  `}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default PremiumSelect;
