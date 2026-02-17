import { useSelector } from "react-redux";
import { selectFavoriteProduct } from "../../redux/features/favorites/favoriteSlice";
import Product from "./Product";

const Favorites = () => {
  const favorites = useSelector(selectFavoriteProduct) || [];

  return (
    <div className="min-h-screen pl-[76px]">
      <section className="mx-auto w-full max-w-7xl px-6 pt-8 pb-14">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              Favorites
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Your saved products will appear here for quick access.
            </p>
          </div>

          <div className="rounded-full border border-white/10 bg-white/3 px-4 py-2 text-sm font-semibold text-text-secondary">
            {favorites.length} items
          </div>
        </div>

        {/* Content */}
        {favorites.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/3 p-10 text-center">
            <h3 className="text-lg font-semibold text-text-primary">
              No favorites yet
            </h3>
            <p className="mt-2 text-sm text-text-muted">
              Tap the heart icon on any product to save it here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((product) => (
              <Product key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Favorites;
