import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname === "/") return null;

  const handleBack = () => {
    // ✅ Always go back normally
    navigate(-1);
  };

  return (
    <motion.button
      onClick={handleBack}
      whileTap={{ scale: 0.9 }}
      whileHover={{ x: -2 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="
        fixed top-5 left-[72px] z-40
        flex items-center gap-2
        rounded-full
        bg-black/50 backdrop-blur-md
        px-4 py-2 ml-2
        text-sm text-white
        border border-white/20
        shadow-soft
        hover:bg-black/70
      "
      aria-label="Go back"
    >
      <ArrowLeft size={16} />
      Back
    </motion.button>
  );
};

export default BackButton;
