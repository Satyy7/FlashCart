import { FaHeart, FaRegHeart } from "react-icons/fa";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  addToFavorites,
  removeFromFavorites,
  selectFavoriteProduct,
} from "../../redux/features/favorites/favoriteSlice";
import {
  addFavoriteToLocalStorage,
  removeFavoriteFromLocalStorage,
} from "../../Utils/localStorage";
import { toast } from "react-toastify";

const HeartIcon = ({ product }) => {
  const dispatch = useDispatch();
  const favorites = useSelector(selectFavoriteProduct) || [];

  const isFavorite = favorites.some((p) => p._id === product._id);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isFavorite) {
      dispatch(removeFromFavorites(product));
      removeFavoriteFromLocalStorage(product._id);

      // toast.info("Removed from favourites", {
      //   position: "top-right",
      //   autoClose: 1800,
      // });
    } else {
      dispatch(addToFavorites(product));
      addFavoriteToLocalStorage(product);

      // toast.success("Added to favourites", {
      //   position: "top-right",
      //   autoClose: 1800,
      // });
    }
  };

  return (
    <motion.button
      onClick={toggleFavorite}
      whileTap={{ scale: 0.85 }}
      animate={{ scale: isFavorite ? [1, 1.2, 1] : 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className="
        absolute top-3 right-3 z-30
        flex h-10 w-10 items-center justify-center
        rounded-full
        bg-black/45 backdrop-blur-md
        border border-white/30
        transition-all
        hover:bg-black/60
      "
      aria-label="Toggle favourite"
    >
      {isFavorite ? (
        <FaHeart
          className="
            text-red-500
            text-[18px]
            drop-shadow-[0_0_8px_rgba(239,68,68,0.9)]
          "
        />
      ) : (
        <FaRegHeart className="text-white text-[18px]" />
      )}
    </motion.button>
  );
};

export default HeartIcon;
