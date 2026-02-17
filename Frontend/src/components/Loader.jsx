import { motion } from "framer-motion";

const Loader = ({ size = 48 }) => {
  return (
    <div className="flex items-center justify-center">
      <motion.div
        style={{ width: size, height: size }}
        className="
          rounded-full
          border-2 border-white/10
          border-t-accent
        "
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 1,
          ease: "linear",
        }}
      />
    </div>
  );
};

export default Loader;
