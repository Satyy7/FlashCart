import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";

const Signature = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="
        fixed bottom-4 right-4 z-50
        flex items-center gap-2
        rounded-full bg-bg-glass backdrop-blur-glass
        px-4 py-2
        text-xs text-text-muted
        shadow-soft
      "
    >
      {/* Animated Cart */}
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: [0, 6, 0] }}
        transition={{
          repeat: Infinity,
          duration: 6, // slow by default
          ease: "easeInOut",
        }}
        whileHover={{
          x: [0, 12, 0], // faster & wider on hover
          transition: {
            repeat: Infinity,
            duration: 1.8,
            ease: "easeInOut",
          },
        }}
        className="text-accent"
      >
        <ShoppingCart size={16} />
      </motion.div>

      {/* Text */}
      <span className="whitespace-nowrap">
        Satya Vardhan’s <span className="text-text-primary">FlashCart</span>
      </span>
    </motion.div>
  );
};

export default Signature;
