import { useState } from "react";
import { Link } from "react-router-dom";
import Ratings from "./Ratings";
import { useGetTopProductsQuery } from "../../redux/api/productApiSlice";
import { useGetRelatedProductsQuery } from "../../redux/api/productApiSlice";
import SmallProduct from "./SmallProduct";
import Loader from "../../components/Loader";
import PremiumSelectModal from "../../components/PremiumSelectModal";

const TABS = [
  { id: 1, label: "Write Review" },
  { id: 2, label: "Reviews" },
  { id: 3, label: "Related" },
];

const ProductTabs = ({
  loadingProductReview,
  userInfo,
  submitHandler,
  rating,
  setRating,
  comment,
  setComment,
  product,
}) => {
  const [activeTab, setActiveTab] = useState(1);
  const { data: relatedProducts, isLoading } =
  useGetRelatedProductsQuery(product._id);;

  return (
    <div className="w-full">
      {/* TAB HEADERS */}
      <div className="flex gap-6 border-b border-gray-700 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-2 text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "text-cyan-400 border-b-2 border-cyan-400 shadow-[0_2px_0_rgba(34,211,238,0.6)]"
                : "text-slate-400 hover:text-cyan-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      {activeTab === 1 && (
        <div>
          {userInfo ? (
            <form onSubmit={submitHandler} className="space-y-4 max-w-xl">
              <div>
                <label className="block mb-2 text-sm">Rating</label>
                <PremiumSelectModal
                label="Rating"
                value={rating}
                onChange={(val) => setRating(val)}
                options={[
                  { label: "Select", value: "" },
                  { label: "Inferior", value: "1" },
                  { label: "Decent", value: "2" },
                  { label: "Good", value: "3" },
                  { label: "Excellent", value: "4" },
                  { label: "Exceptional", value: "5" },
                ]}
              />

              </div>

              <div>
                <label className="block mb-2 text-sm">Comment</label>
                <textarea
                  rows="4"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-2 rounded-md text-black"
                />
              </div>

              <button
                type="submit"
                disabled={loadingProductReview}
                className="btn-primary "
              >
                Submit Review
              </button>
            </form>
          ) : (
            <p className="text-gray-400">
              Please{" "}
              <Link to="/login" className="text-cyan-500 hover:underline">
                sign in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </div>
      )}

      {activeTab === 2 && (
        <div className="space-y-4 max-w-2xl">
          {product.reviews.length === 0 && (
            <p className="text-gray-400">No reviews yet.</p>
          )}

          {product.reviews.map((review) => (
            <div key={review._id} className="bg-[#1A1A1A] p-4 rounded-lg">
              <div className="flex justify-between text-sm text-gray-400">
                <span>{review.name}</span>
                <span>{review.createdAt.substring(0, 10)}</span>
              </div>

              <p className="my-3">{review.comment}</p>
              <Ratings value={review.rating} />
            </div>
          ))}
        </div>
      )}

      {activeTab === 3 && (
        <div className="flex flex-wrap gap-4">
          {isLoading ? (
            <Loader />
          ) : (
            relatedProducts?.map((p) => (
              <SmallProduct key={p._id} product={p} />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ProductTabs;
