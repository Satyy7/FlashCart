import { useMemo } from "react";
import { motion } from "framer-motion";

const formatINR = (num) => {
  const n = Number(num) || 0;
  return n.toLocaleString("en-IN");
};

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const ApplePriceRangeSlider = ({
  min = 0,
  max = 100000,
  value = [0, 100000],
  onChange,
}) => {
  const [minVal, maxVal] = value;

  // safe values
  const finalMin = clamp(minVal, min, max - 1);
  const finalMax = clamp(maxVal, min + 1, max);

  // prevent crossing
  const safeMin = Math.min(finalMin, finalMax - 1);
  const safeMax = Math.max(finalMax, safeMin + 1);

  const minPercent = useMemo(
    () => ((safeMin - min) / (max - min)) * 100,
    [safeMin, min, max],
  );

  const maxPercent = useMemo(
    () => ((safeMax - min) / (max - min)) * 100,
    [safeMax, min, max],
  );

  return (
    <div className="w-full">
      {/* Top row */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[11px] text-white/35">Min</span>
          <span className="text-sm font-semibold text-white/85">
            ₹ {formatINR(safeMin)}
          </span>
        </div>

        <div className="text-white/20 text-sm font-semibold">—</div>

        <div className="flex flex-col items-end">
          <span className="text-[11px] text-white/35">Max</span>
          <span className="text-sm font-semibold text-white/85">
            ₹ {formatINR(safeMax)}
          </span>
        </div>
      </div>

      {/* Track */}
      <div className="relative h-12 w-full">
        {/* Base */}
        <div className="absolute top-1/2 h-[6px] w-full -translate-y-1/2 rounded-full bg-white/10" />

        {/* Active Range */}
        <motion.div
          className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-cyan-400"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
          animate={{
            boxShadow: "0 0 20px rgba(34,211,238,0.25)",
          }}
          transition={{ type: "spring", stiffness: 250, damping: 28 }}
        />

        {/* MIN SLIDER */}
        <input
          type="range"
          min={min}
          max={max}
          value={safeMin}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange([Math.min(v, safeMax - 1), safeMax]);
          }}
          className="range-min absolute inset-0 w-full appearance-none bg-transparent"
        />

        {/* MAX SLIDER */}
        <input
          type="range"
          min={min}
          max={max}
          value={safeMax}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange([safeMin, Math.max(v, safeMin + 1)]);
          }}
          className="range-max absolute inset-0 w-full appearance-none bg-transparent"
        />

        {/* Thumb styling */}
        <style>{`
          input[type="range"] {
            -webkit-appearance: none;
            appearance: none;
            height: 48px;
            pointer-events: none;
          }

          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            pointer-events: auto;
            height: 16px;
            width: 16px;
            border-radius: 999px;
            background: #0b1220;
            border: 2px solid rgba(34,211,238,0.95);
            box-shadow: 0 10px 25px rgba(34,211,238,0.22);
            cursor: pointer;
            margin-top: -6px;
          }

          input[type="range"]::-moz-range-thumb {
            pointer-events: auto;
            height: 16px;
            width: 16px;
            border-radius: 999px;
            background: #0b1220;
            border: 2px solid rgba(34,211,238,0.95);
            box-shadow: 0 10px 25px rgba(34,211,238,0.22);
            cursor: pointer;
          }

          input[type="range"]::-webkit-slider-runnable-track {
            height: 6px;
            background: transparent;
          }

          input[type="range"]::-moz-range-track {
            height: 6px;
            background: transparent;
          }
        `}</style>
      </div>

      {/* Markers */}
      <div className="mt-2 flex justify-between text-[11px] text-white/18">
        {[0, 25, 50, 75, 100].map((p) => {
          const price = Math.round(min + ((max - min) * p) / 100);
          return <span key={p}>₹ {formatINR(price)}</span>;
        })}
      </div>
    </div>
  );
};

export default ApplePriceRangeSlider;
