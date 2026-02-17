import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Monitor } from "lucide-react";

const DesktopNotice = () => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // show on page load
    setShow(true);

    // hide after 4 seconds
    const timer = setTimeout(() => {
      setShow(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="block sm:hidden w-full px-4 pt-3">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="
              flex items-center gap-2
              rounded-2xl
              border border-white/10
              bg-[#0b1220]/70
              px-4 py-3
              text-xs font-semibold
              text-white/80
              backdrop-blur-xl
              shadow-[0_20px_60px_rgba(0,0,0,0.55)]
            "
          >
            <Monitor size={16} className="text-cyan-300" />
            <span>
              For the best premium experience, please try using a desktop /
              large device.
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesktopNotice;
