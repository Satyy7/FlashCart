import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminMenu from "./AdminMenu";
import {
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetProductByIdQuery,
  useUploadProductImageMutation,
} from "../../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../../redux/api/categoryApiSlice";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import PremiumSelectModal from "../../components/PremiumSelectModal";

const ProductUpdate = () => {
  const { _id } = useParams();
  const navigate = useNavigate();

  const { data: productData } = useGetProductByIdQuery(_id);
  const { data: categories = [] } = useFetchCategoriesQuery();

  const [uploadProductImage] = useUploadProductImageMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [brand, setBrand] = useState("");
  const [stock, setStock] = useState("");

  // ✅ Fix: always set default values properly (especially category)
  useEffect(() => {
    if (productData) {
      setName(productData.name || "");
      setDescription(productData.description || "");
      setPrice(productData.price || "");
      setQuantity(productData.quantity || "");
      setBrand(productData.brand || "");
      setImage(productData.image || "");
      setStock(productData.countInStock || "");

      // 🔥 IMPORTANT
      setCategory(productData.category?._id || "");
    }
  }, [productData]);

  // ✅ NEW: Get the category name nicely (for display)
  const currentCategoryName = useMemo(() => {
    if (!categories?.length) return "";
    const found = categories.find((c) => c._id === category);
    return found?.name || productData?.category?.name || "";
  }, [categories, category, productData]);

  const uploadFileHandler = async (e) => {
    const formData = new FormData();
    formData.append("image", e.target.files[0]);

    try {
      const res = await uploadProductImage(formData).unwrap();
      toast.success("Image uploaded");
      setImage(res.image);
    } catch (err) {
      toast.error("Image upload failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      const formData = new FormData();
  
      formData.append("image", image);
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category || productData?.category?._id);
      formData.append("quantity", quantity);
      formData.append("brand", brand);
      formData.append("countInStock", stock);
  
      await updateProduct({
        productId: _id,
        formData,
      }).unwrap();
  
      toast.success("Product updated successfully");
      navigate("/admin/allproductslist");
    } catch (err) {
      console.log("❌ Update error:", err);
      toast.error(err?.data?.message || "Product update failed");
    }
  };
  
   

  

  const handleDelete = async () => {
    const confirm = window.confirm(
      "Are you sure you want to delete this product?"
    );
    if (!confirm) return;

    try {
      const { data } = await deleteProduct(_id);
      toast.success(`"${data.name}" deleted`);
      navigate("/admin/allproductslist");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">
            Update / Delete Product
          </h1>
          <p className="text-sm text-text-muted">
            Modify product details or remove it from store
          </p>
        </div>

        {/* Image Preview */}
        {image && (
          <div className="mb-6 flex justify-center">
            <img
              src={image}
              alt="product"
              className="max-h-[240px] rounded-md object-cover shadow-soft"
            />
          </div>
        )}

        {/* Upload */}
        <div className="mb-3">
          <label
            className="
              flex cursor-pointer items-center justify-center
              rounded-md border border-white/10
              bg-bg-elevated px-4 py-10
              text-sm font-medium text-text-secondary
              shadow-soft transition-all
              hover:shadow-lift
            "
          >
            Upload New Image
            <input
              type="file"
              accept="image/*"
              onChange={uploadFileHandler}
              className="hidden"
            />
          </label>
        </div>

        {/* ✅ NEW: CURRENT CATEGORY DISPLAY */}
        <div className="mb-8 text-center">
          <p className="text-xs text-text-muted">
            Current Category:{" "}
            <span className="text-text-secondary font-semibold">
              {currentCategoryName || "—"}
            </span>
          </p>
        </div>

        {/* Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="max-w-4xl space-y-6"
        >
          {/* Row 1 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <input
              type="text"
              placeholder="Product name"
              className="rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="number"
              placeholder="Price (₹)"
              className="rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <input
              type="number"
              placeholder="Quantity"
              className="rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />

            <input
              type="text"
              placeholder="Brand"
              className="rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>

          {/* Description */}
          <textarea
            rows={4}
            placeholder="Product description"
            className="w-full rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Row 3 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <input
              type="number"
              placeholder="Count in stock"
              className="rounded-md border border-white/10 bg-bg-elevated px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />

            {/* ✅ FIXED CATEGORY */}
            <PremiumSelectModal
              label="Category"
              value={category || productData?.category?._id || ""}
              onChange={(val) => {
                if (!val) return;
                setCategory(val);
              }}
              options={[
                { value: "", label: "Select category" },
                ...categories.map((c) => ({
                  value: c._id,
                  label: c.name,
                })),
              ]}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button type="submit" className="btn-primary">
              Update Product
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="
                inline-flex items-center justify-center
                rounded-md bg-red-600 px-5 py-2.5
                text-sm font-semibold text-white
                transition-all hover:opacity-90
                bg-crimson-800
              "
            >
              Delete Product
            </button>
          </div>
        </motion.form>
      </section>
    </>
  );
};

export default ProductUpdate;
