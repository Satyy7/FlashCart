import { useState } from "react";
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useFetchCategoriesQuery,
} from "../../redux/api/categoryApiSlice";

import { toast } from "react-toastify";
import { motion } from "framer-motion";
import CategoryForm from "../../components/CategoryForm";
import Modal from "../../components/Modal";
import AdminMenu from "./AdminMenu";
import Loader from "../../components/Loader";
import Message from "../../components/Message";

const CategoryList = () => {
  const { data: categories, isLoading, isError } = useFetchCategoriesQuery();

  const [name, setName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [updatingName, setUpdatingName] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const handleCreateCategory = async (e) => {
    e.preventDefault();

    if (!name) {
      toast.error("Category name is required");
      return;
    }

    try {
      const result = await createCategory({ name }).unwrap();
      setName("");
      toast.success(`${result.name} created`);
    } catch (error) {
      toast.error("Creating category failed. Try again.");
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();

    if (!updatingName) {
      toast.error("Category name is required");
      return;
    }

    try {
      const result = await updateCategory({
        categoryId: selectedCategory._id,
        updatedCategory: { name: updatingName },
      }).unwrap();

      toast.success(`${result.name} updated`);
      setModalVisible(false);
      setSelectedCategory(null);
      setUpdatingName("");
    } catch (error) {
      toast.error("Updating category failed");
    }
  };

  const handleDeleteCategory = async () => {
    try {
      const result = await deleteCategory(selectedCategory._id).unwrap();

      toast.success(`${result.name} deleted`);
      setModalVisible(false);
      setSelectedCategory(null);
    } catch (error) {
      toast.error("Deleting category failed");
    }
  };

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">
            Manage Categories
          </h1>
          <p className="text-sm text-text-muted">
            Create, update, or remove product categories
          </p>
        </div>

        {/* Create form */}
        <div className="mb-8 max-w-md">
          <CategoryForm
            value={name}
            setValue={setName}
            handleSubmit={handleCreateCategory}
          />
        </div>

        {/* States */}
        {isLoading && (
          <div className="min-h-[30vh] flex items-center justify-center">
            <Loader />
          </div>
        )}

        {isError && (
          <Message variant="error">Failed to load categories</Message>
        )}

        {/* Category list */}
        <div className="flex flex-wrap gap-3">
          {categories?.map((category) => (
            <motion.button
              key={category._id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setSelectedCategory(category);
                setUpdatingName(category.name);
                setModalVisible(true);
              }}
              className="
                rounded-md border border-white/10
                bg-bg-elevated px-4 py-2
                text-sm text-text-primary
                shadow-soft
                transition-all duration-fast ease-premium
                hover:shadow-lift
              "
            >
              {category.name}
            </motion.button>
          ))}
        </div>

        {/* Update modal */}
        <Modal isOpen={modalVisible} onClose={() => setModalVisible(false)}>
          <CategoryForm
            value={updatingName}
            setValue={setUpdatingName}
            handleSubmit={handleUpdateCategory}
            buttonText="Update"
            handleDelete={handleDeleteCategory}
          />
        </Modal>
      </section>
    </>
  );
};

export default CategoryList;
