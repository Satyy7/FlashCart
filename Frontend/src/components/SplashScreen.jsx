import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { FiWind } from "react-icons/fi";

const SplashScreen = ({ onFinish }) => {
  const ownerText = "Satya Vardhan’s";
  const premiumLine = "Luxury Delivered. Instantly.";

  const [cartReady, setCartReady] = useState(false);
  const [clicked, setClicked] = useState(false);

  // Owner reveal
  const [ownerCount, setOwnerCount] = useState(0);

  // Premium reveal: track visible indexes in a SET (no missing letters ever)
  const [visibleSet, setVisibleSet] = useState(() => new Set());

  // Cart ref + fly
  const cartRef = useRef(null);
  const [fly, setFly] = useState(null);

  // ----------------------------
  // Start animations
  // ----------------------------
  useEffect(() => {
    const startOwner = setTimeout(() => {
      const ownerInterval = setInterval(() => {
        setOwnerCount((c) => {
          if (c >= ownerText.length) {
            clearInterval(ownerInterval);
            return c;
          }
          return c + 1;
        });
      }, 65);
    }, 650);

    const enableCart = setTimeout(() => setCartReady(true), 2400);

    return () => {
      clearTimeout(startOwner);
      clearTimeout(enableCart);
    };
  }, []);

  // ----------------------------
  // Random luxury reveal (NO missing letters)
  // ----------------------------
  useEffect(() => {
    const start = setTimeout(() => {
      const indices = premiumLine
        .split("")
        .map((_, i) => i)
        .filter((i) => premiumLine[i] !== " ");

      // Shuffle
      const shuffled = [...indices].sort(() => Math.random() - 0.5);

      let step = 0;
      const interval = setInterval(() => {
        setVisibleSet((prev) => {
          const next = new Set(prev);

          // reveal one letter at a time
          if (step < shuffled.length) next.add(shuffled[step]);

          // once finished, ensure ALL are visible (safety)
          if (step >= shuffled.length - 1) {
            indices.forEach((i) => next.add(i));
            clearInterval(interval);
          }

          return next;
        });

        step++;
      }, 58);

      return () => clearInterval(interval);
    }, 1350);

    return () => clearTimeout(start);
  }, []);

  // ----------------------------
  // Text reveal
  // ----------------------------
  const ownerReveal = useMemo(
    () => ownerText.slice(0, ownerCount),
    [ownerText, ownerCount]
  );

  // ----------------------------
  // Click cart
  // ----------------------------
  const handleCartClick = () => {
    if (!cartReady || clicked) return;

    const rect = cartRef.current?.getBoundingClientRect();
    if (!rect) return;

    setClicked(true);

    setFly({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });

    setTimeout(() => {
      onFinish();
    }, 1250);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-9999 flex items-center justify-center"
        style={{
          background:
            "radial-gradient(circle at 20% 15%, rgba(34,211,238,0.14), transparent 45%), radial-gradient(circle at 80% 70%, rgba(59,130,246,0.10), transparent 50%), #070a0f",
        }}
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.4 } }}
      >
        <div className="w-full max-w-3xl px-6">
          {/* OWNER TEXT (LUXURY FONT FEEL) */}
          <motion.p
            className="
              text-center
              text-[11px] sm:text-[13px]
              font-medium
              tracking-[0.35em]
              uppercase
              text-white/55
            "
            style={{
              fontFamily:
                'ui-serif, "Playfair Display", "Didot", "Bodoni MT", serif',
            }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            {ownerReveal}
          </motion.p>

          {/* MAIN TITLE */}
          <motion.h1
            className="mt-4 text-center text-6xl sm:text-7xl font-extrabold tracking-tight"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-cyan-300 drop-shadow-[0_14px_65px_rgba(34,211,238,0.18)]">
              Flash
            </span>{" "}
            <span className="text-white">Cart</span>
          </motion.h1>

          {/* PREMIUM LINE BELOW */}
          <motion.p
            className="
              mt-5
              text-center
              text-sm sm:text-base
              font-semibold
              tracking-wide
            "
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {premiumLine.split("").map((ch, idx) => {
              const visible = ch === " " ? true : visibleSet.has(idx);

              return (
                <motion.span
                  key={idx}
                  className="inline-block"
                  animate={{
                    opacity: visible ? 1 : 0.08,
                    filter: visible ? "blur(0px)" : "blur(7px)",
                    y: visible ? 0 : 2,
                  }}
                  transition={{
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    marginRight: ch === " " ? "6px" : "0px",
                    color: visible
                      ? "rgba(255,255,255,0.78)"
                      : "rgba(255,255,255,0.14)",
                  }}
                >
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              );
            })}
          </motion.p>

          {/* CART ICON (ONLY CLICK TARGET) */}
          <div className="mt-14 flex flex-col items-center">
            <motion.div
              className={`
                relative
                flex items-center justify-center
                rounded-2xl
                border border-white/10
                bg-white/5
                px-10 py-6
                shadow-[0_22px_90px_rgba(0,0,0,0.45)]
                backdrop-blur-xl
                ${cartReady ? "" : "opacity-50"}
              `}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.45 }}
            >
              {/* WIND ICON EFFECT (ONLY ON CLICK) */}
              {clicked && (
                <motion.div
                  className="absolute left-[-44px] top-1/2 -translate-y-1/2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <motion.div
                    animate={{ x: [0, -10, -18], opacity: [1, 1, 0] }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    <FiWind size={28} className="text-cyan-300/85" />
                  </motion.div>
                </motion.div>
              )}

              {/* Cart button */}
              <motion.button
                ref={cartRef}
                onClick={handleCartClick}
                disabled={!cartReady}
                className={`
                  relative z-10
                  flex items-center justify-center
                  outline-none
                  ${cartReady ? "cursor-pointer" : "cursor-not-allowed"}
                `}
                aria-label="Enter FlashCart"
                whileTap={cartReady ? { scale: 0.92 } : {}}
              >
                {/* IMPORTANT: ON CLICK → BUTTON CONTENT BECOMES NULL */}
                {!clicked && (
                  <motion.span
                    animate={
                      cartReady
                        ? { opacity: [1, 0.62, 1], scale: [1, 1.06, 1] }
                        : {}
                    }
                    transition={
                      cartReady
                        ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
                        : {}
                    }
                  >
                    <AiOutlineShoppingCart size={38} className="text-white" />
                  </motion.span>
                )}
              </motion.button>
            </motion.div>

            <motion.p
              className="mt-4 text-xs font-semibold tracking-[0.22em] uppercase text-white/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: cartReady ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            >
              Tap to enter
            </motion.p>
          </div>
        </div>

        {/* Flying cart */}
        {fly && (
          <motion.div
            className="fixed z-99999"
            style={{
              left: fly.x,
              top: fly.y,
              transform: "translate(-50%, -50%)",
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              // out a bit
              x: [0, 42, 42, window.innerWidth * 0.86],
              y: [0, -10, -10, -70],
              scale: [1, 1.1, 1.1, 0.92],
              opacity: [1, 1, 1, 0],
            }}
            transition={{
              duration: 1.08,
              times: [0, 0.25, 0.38, 1], // pause between 0.25 and 0.38
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <AiOutlineShoppingCart size={46} className="text-cyan-300" />
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default SplashScreen;
