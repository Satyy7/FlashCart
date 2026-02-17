import { useSelector } from "react-redux";

const FavoritesCount = () => {
  const favorites = useSelector((state) => state.favorites);
  const favoriteCount = favorites.length;

  if (favoriteCount === 0) return null;

  return (
    <span
      className="
        absolute -top-1 left-5
        min-w-[18px] h-[18px]
        flex items-center justify-center
        rounded-full
        bg-accent text-black
        text-xs font-semibold
        shadow-soft
      "
    >
      {favoriteCount}
    </span>
  );
};

export default FavoritesCount;
