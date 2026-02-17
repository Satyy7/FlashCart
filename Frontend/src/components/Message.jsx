import { motion } from "framer-motion";

const Message = ({ variant = "info", children }) => {
  const variants = {
    success: {
      bg: "bg-green-500/10",
      text: "text-green-400",
      ring: "ring-green-500/30",
    },
    error: {
      bg: "bg-danger/10",
      text: "text-danger",
      ring: "ring-danger/30",
    },
    info: {
      bg: "bg-blue-500/10",
      text: "text-blue-400",
      ring: "ring-blue-500/30",
    },
  };

  const style = variants[variant] || variants.info;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`
        w-full rounded-md px-4 py-3
        ${style.bg} ${style.text}
        ring-1 ${style.ring}
        text-sm
      `}
    >
      {children}
    </motion.div>
  );
};

export default Message;
