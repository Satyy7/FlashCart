import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  useGetProductDetailsQuery,
  useCreateReviewMutation,
} from "../../redux/api/productApiSlice";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import { FaStar, FaStore } from "react-icons/fa";
import moment from "moment";
import HeartIcon from "./HeartIcon";
import Ratings from "./Ratings";
import ProductTabs from "./ProductTabs";
import { addToCart } from "../../redux/features/cart/cartSlice";
import PremiumSelectModal from "../../components/PremiumSelectModal";
import { formatINR } from "../../Utils/format";

const ProductDetails = () => {
  const { id: productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const MAX_LIMIT = 2;

const handleQtyChange = (value) => {
  let selectedQty = Number(value);

  if (selectedQty > MAX_LIMIT) {
    toast.warning("Purchase limit is 2 units per product.");
    selectedQty = MAX_LIMIT;
  }

  setQty(selectedQty);
};

  const {
    data: product,
    isLoading,
    refetch,
    error,
  } = useGetProductDetailsQuery(productId);

  const { userInfo } = useSelector((state) => state.auth);

  const [createReview, { isLoading: loadingReview }] =
    useCreateReviewMutation();

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      await createReview({ productId, rating, comment }).unwrap();
      toast.success("Review submitted");
      setRating(0);
      setComment("");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.message);
    }
  };

  const addToCartHandler = () => {
    dispatch(addToCart({ ...product, qty }));
    navigate("/cart");
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <Message variant="danger">
        {error?.data?.message || error.message}
      </Message>
    );
  }

  return (
    <section className="px-6 py-6 xl:ml-16">
      {/* TOP SECTION */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* IMAGE */}
        <div className="relative rounded-xl overflow-hidden bg-bg-elevated h-[420px] w-full flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain"
          />
          <HeartIcon product={product} />
        </div>

        {/* INFO */}
        <div className="flex flex-col">
          <span className="flex items-center gap-2 text-xs text-text-muted mb-2">
            <FaStore />
            {product.brand} · {moment(product.createdAt).fromNow()}
          </span>

          <div className="flex items-start gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold text-text-primary">
              {product.name} 
            </h1>

            {/* Category Tag */}
            
              <span
                className="
        mt-1
        inline-flex items-center
        rounded-full
        border border-white/10
        bg-white/5
        px-3 py-1
        text-[11px]
        font-medium
        tracking-wide
        text-text-muted
      "
              >
                {product.category.name}
              </span>
            
          </div>

          <p className="mt-3 text-sm text-text-muted leading-relaxed">
            {product.description}
          </p>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-3xl font-bold text-text-primary">
              ₹ {formatINR(product.price)}
            </span>

            <span className="flex items-center gap-1 text-sm text-text-muted">
              <FaStar className="text-accent" />
              {product.rating.toFixed(1)} ({product.numReviews})
            </span>
          </div>

          {/* STOCK + QTY */}
          {product.countInStock > 0 && (
            <div className="mt-5 flex items-center gap-4">
              <span className="text-sm text-text-muted">
                In stock: {product.countInStock}
              </span>

              <PremiumSelectModal
                label="Qty"
                value={String(qty)}
                onChange={(val) => handleQtyChange(Number(val))}
                options={[...Array(product.countInStock).keys()].map((x) => ({
                  value: String(x + 1),
                  label: `${x + 1}`,
                }))}
              />
            </div>
          )}

          {/* CTA BUTTONS */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              onClick={addToCartHandler}
              disabled={product.countInStock === 0}
              className="btn-primary w-full sm:w-50"
            >
              Add to Cart
            </button>

            {/* ✅ ADMIN ONLY: UPDATE PRODUCT */}
            {userInfo?.isAdmin && (
              <Link
                to={`/admin/product/update/${product._id}`}
                className="
                  w-full sm:w-50
                  rounded-xl
                  border border-white/10
                  bg-white/5
                  px-5 py-3
                  text-sm font-semibold text-white
                  transition-all
                  hover:bg-white/10
                  active:scale-[0.98]
                  inline-flex items-center justify-center
                  gap-2
                "
              >
                Update <span className="text-xs">→</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-12">
        <ProductTabs
          loadingProductReview={loadingReview}
          userInfo={userInfo}
          submitHandler={submitHandler}
          rating={rating}
          setRating={setRating}
          comment={comment}
          setComment={setComment}
          product={product}
        />
      </div>
    </section>
  );
};

export default ProductDetails;
