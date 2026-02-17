import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useCreateProductMutation,
  useUploadProductImageMutation,
} from "../../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../../redux/api/categoryApiSlice";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import AdminMenu from "./AdminMenu";
import PremiumSelectModal from "../../components/PremiumSelectModal";

const ProductList = () => {
  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [brand, setBrand] = useState("");
  const [stock, setStock] = useState(0);
  const [imageUrl, setImageUrl] = useState(null);

  const navigate = useNavigate();

  const [uploadProductImage] = useUploadProductImageMutation();
  const [createProduct] = useCreateProductMutation();
  const { data: categories=[] } = useFetchCategoriesQuery();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const productData = new FormData();
      productData.append("image", image);
      productData.append("name", name);
      productData.append("description", description);
      productData.append("price", price);
      productData.append("category", category);
      productData.append("quantity", quantity);
      productData.append("brand", brand);
      productData.append("countInStock", stock);

      const { data } = await createProduct(productData);

      if (data?.error) {
        toast.error("Product creation failed");
      } else {
        toast.success(`${data.name} created successfully`);
        navigate("/");
      }
    } catch (error) {
      toast.error("Product creation failed");
    }
  };

  const uploadFileHandler = async (e) => {
    const formData = new FormData();
    formData.append("image", e.target.files[0]);

    try {
      const res = await uploadProductImage(formData).unwrap();
      toast.success(res.message);
      setImage(res.image);
      setImageUrl(res.image);
    } catch (error) {
      toast.error(error?.data?.message || error.error);
    }
  };

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">
            Create Product
          </h1>
          <p className="text-sm text-text-muted">
            Add a new product to the store
          </p>
        </div>

        {/* Image Preview */}
        {imageUrl && (
          <div className="mb-6 flex justify-center">
            <img
              src={imageUrl}
              alt="product"
              className="max-h-[200px] rounded-md object-cover shadow-soft"
            />
          </div>
        )}

        {/* Upload */}
        <div className="mb-8">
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
            {image ? image.name : "Upload Product Image"}
            <input
              type="file"
              accept="image/*"
              onChange={uploadFileHandler}
              className="hidden"
            />
          </label>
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

<div className="w-full">
  <label className="mb-2 block text-xs font-semibold text-text-muted">
    Category
  </label>

  <PremiumSelectModal
    label={null} // IMPORTANT: don't show internal label
    value={category}
    onChange={setCategory}
    placeholder="Select category..."
    options={[
      { value: "", label: "Select category..." },
      ...categories.map((c) => ({ value: c._id, label: c.name })),
    ]}
  />
</div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="
              btn-primary 
            "
          >
            Create Product
          </button>
        </motion.form>
      </section>
    </>
  );
};

export default ProductList;
