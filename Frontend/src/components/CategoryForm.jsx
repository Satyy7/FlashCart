import { motion } from "framer-motion";

const CategoryForm = ({
  value,
  setValue,
  handleSubmit,
  buttonText = "Submit",
  handleDelete,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full rounded-lg bg-bg-elevated p-5 shadow-soft"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Input */}
        <div className="space-y-1">
          <label className="text-sm text-text-muted">Category name</label>
          <input
            type="text"
            className="
              w-full rounded-md border border-white/10
              bg-white px-4 py-3 text-black
              placeholder:text-gray-400
              focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30
              transition-all duration-normal ease-premium
            "
            placeholder="Enter category name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="
             inline-flex items-center justify-center
rounded-md bg-cyan-400 px-5 py-2.5
text-sm font-medium text-black
shadow-glow
transition-all duration-200 ease-out
hover:bg-cyan-500 hover:scale-[1.02] hover:shadow-lift
active:scale-[0.98]
focus:outline-none focus:ring-2 focus:ring-cyan-400/40

            "
          >
            {buttonText}
          </button>

          {handleDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="
                inline-flex items-center justify-center
                rounded-md bg-danger px-4 py-2.5
                text-sm font-medium text-white
                transition-all duration-normal ease-premium
                hover:opacity-90
                focus:outline-none focus:ring-2 focus:ring-danger/40
              "
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
};

export default CategoryForm;
